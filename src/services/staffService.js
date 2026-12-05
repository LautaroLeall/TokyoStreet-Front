import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { validateStandPin } from "@/lib/validators";

const SUPABASE_MISSING_ERROR = {
  ok: false,
  error: "supabase_not_configured",
  message:
    "Base de datos Supabase no configurada. Verificá las variables de entorno.",
};

async function callStaffRpc(
  fnName,
  params = undefined,
  fallbackMsg = "Error en servidor.",
) {
  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;
  try {
    const { data, error } = params
      ? await supabase.rpc(fnName, params)
      : await supabase.rpc(fnName);
    if (error) throw error;
    return data || { ok: false, error: "empty_response" };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message: err.message || fallbackMsg,
    };
  }
}

// -----------------------------------------------------------------------------
// AUTENTICACIÓN STAFF (/stand y /org) — 100% SUPABASE AUTH
// -----------------------------------------------------------------------------

export async function loginStaff(email, password) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  const cleanPass = String(password || "").trim();

  if (!cleanEmail || !cleanPass) {
    return {
      ok: false,
      error: "missing_credentials",
      message:
        "Ingresá el correo asignado por la organización y la contraseña.",
    };
  }

  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPass,
    });
    if (error) throw error;
    return { ok: true, session: data.session, user: data.user };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "auth_error",
      message: err.message || "Credenciales incorrectas.",
    };
  }
}

export async function logoutStaff() {
  if (!isSupabaseConfigured || !supabase) return { ok: true };
  try {
    await supabase.auth.signOut({ scope: "local" });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function getStaffSession() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  const session = data?.session || null;
  // Ignorar sesiones anónimas del Pasaporte (/pasaporte) al abrir /org o /stand
  if (!session?.user || session.user.is_anonymous || !session.user.email) {
    return null;
  }
  return session;
}

// -----------------------------------------------------------------------------
// RPCs DEL FERIANTE (/stand)
// -----------------------------------------------------------------------------

export async function standGetSummary() {
  return callStaffRpc(
    "stand_get_summary",
    undefined,
    "Error al obtener resumen del puesto.",
  );
}

export async function standGenerateQr() {
  return callStaffRpc(
    "stand_generate_qr",
    undefined,
    "Error al generar código QR.",
  );
}

export async function standCheckToken(token) {
  const cleanToken = String(token || "").trim();
  return callStaffRpc(
    "stand_check_token",
    { p_token: cleanToken },
    "Error al verificar estado del QR.",
  );
}

export async function standCreditByCode(code) {
  const cleanCode = String(code || "").replace(/\D/g, "");
  const pinError = validateStandPin(cleanCode);
  if (pinError) return { ok: false, error: "invalid_code", message: pinError };

  const data = await callStaffRpc(
    "stand_credit_by_code",
    { p_code: cleanCode },
    "Error al acreditar compra por código.",
  );
  if (!data.ok) return data;

  const count =
    data.progress?.count ?? data.stamp_count ?? data.stamp_number ?? 1;
  const target = data.progress?.target ?? data.target ?? 15;
  return {
    ...data,
    progress: {
      count,
      target,
      is_complete: Boolean(data.completed ?? count >= target),
    },
  };
}

// -----------------------------------------------------------------------------
// RPCs DE LA ORGANIZACIÓN (/org)
// -----------------------------------------------------------------------------

export async function orgGetDashboard() {
  return callStaffRpc(
    "org_get_dashboard",
    undefined,
    "Error al consultar panel administrativo.",
  );
}

export async function orgListStands() {
  return callStaffRpc("org_list_stands", undefined, "Error al listar puestos.");
}

async function getFreshAccessToken() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data: sessData } = await supabase.auth.getSession();
  const session = sessData?.session || null;
  if (!session?.access_token) return null;

  const expiresAtSec = Number(session.expires_at || 0);
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    expiresAtSec > 0 &&
    expiresAtSec - nowSec < 60 &&
    typeof supabase.auth.refreshSession === "function"
  ) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    if (refreshed?.session?.access_token) {
      return refreshed.session.access_token;
    }
  }
  return session.access_token;
}

async function extractEdgeFunctionError(error, fallbackMsg) {
  try {
    if (error?.context && typeof error.context.json === "function") {
      const payload = await error.context.json();
      if (payload?.code === "UNAUTHORIZED_INVALID_JWT_FORMAT") {
        return "La Edge Function admin-create-stand-users tiene 'Verify JWT' activo en Supabase. Desactivalo en Dashboard -> Edge Functions -> admin-create-stand-users -> Details.";
      }
      if (payload?.message) return payload.message;
      if (payload?.error) return payload.error;
    }
  } catch {
    // Ignorar fallo al leer cuerpo de respuesta
  }
  return error?.message || fallbackMsg;
}

export function generateDefaultStandPassword(length = 6) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < length; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `TS3-${suffix}`;
}

export async function orgUpsertStand({
  id = null,
  number,
  name,
  category = null,
  contactName = null,
  status = "active",
  accessPassword = null,
}) {
  const cleanName = String(name || "").trim();
  const cleanNum = Number.parseInt(number, 10);
  const rawPass = accessPassword ? String(accessPassword).trim() : "";
  // Al crear un stand nuevo sin clave escrita, genera automáticamente una clave real por defecto
  const finalPass = rawPass || (!id ? generateDefaultStandPassword(6) : null);

  const res = await callStaffRpc(
    "org_upsert_stand",
    {
      p_id: id,
      p_number: Number.isNaN(cleanNum) ? null : cleanNum,
      p_name: cleanName,
      p_category: category,
      p_contact_name: contactName,
      p_status: status,
    },
    "Error al guardar stand.",
  );

  let authProvisioned = false;
  let authError = null;
  let provisionedPassword = null;

  if (
    res.ok &&
    !Number.isNaN(cleanNum) &&
    finalPass &&
    isSupabaseConfigured &&
    supabase
  ) {
    try {
      const accessToken = await getFreshAccessToken();
      const invokeOpts = {
        body: {
          action: "provision_batch",
          stand_numbers: [cleanNum],
          custom_password: finalPass,
          only_active: false,
        },
        ...(accessToken
          ? { headers: { Authorization: `Bearer ${accessToken}` } }
          : {}),
      };

      const { data: fnData, error: fnError } = await supabase.functions.invoke(
        "admin-create-stand-users",
        invokeOpts,
      );

      if (!fnError && fnData?.ok && (fnData.count || 0) > 0) {
        authProvisioned = true;
        provisionedPassword = fnData.credentials?.[0]?.password || finalPass;
      } else {
        authError = fnError
          ? await extractEdgeFunctionError(
              fnError,
              "No se pudo sincronizar el usuario en Supabase Auth.",
            )
          : fnData?.message ||
            fnData?.error ||
            "No se pudo sincronizar el usuario en Supabase Auth.";
      }
    } catch (err) {
      authError =
        err?.message || "No se pudo conectar con la Edge Function de accesos.";
    }
  }

  return {
    ...res,
    auth_provisioned: authProvisioned,
    provisioned_password: provisionedPassword,
    auth_error: authError,
  };
}

export async function orgImportStands(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      ok: false,
      error: "empty_rows",
      message: "No hay filas válidas para importar.",
    };
  }

  return callStaffRpc(
    "org_import_stands",
    { p_rows: rows },
    "Error al importar catálogo de stands.",
  );
}

export async function orgProvisionStandUsers({
  action = "provision_batch",
  standNumbers = [],
  standId = null,
  onlyActive = true,
} = {}) {
  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  try {
    const accessToken = await getFreshAccessToken();
    const { data, error } = await supabase.functions.invoke(
      "admin-create-stand-users",
      {
        body: {
          action,
          stand_numbers: standNumbers,
          stand_id: standId,
          only_active: onlyActive,
        },
        ...(accessToken
          ? { headers: { Authorization: `Bearer ${accessToken}` } }
          : {}),
      },
    );
    if (error) {
      const detail = await extractEdgeFunctionError(
        error,
        "Error al generar credenciales de stands en el servidor.",
      );
      return {
        ok: false,
        error: error.code || "edge_function_error",
        message: detail,
      };
    }
    return data || { ok: false, error: "empty_response" };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "edge_function_error",
      message:
        err.message ||
        "Error al generar credenciales de stands en el servidor.",
    };
  }
}

export async function orgSetStandStatus(id, status) {
  return callStaffRpc(
    "org_set_stand_status",
    { p_id: id, p_status: status },
    "Error al cambiar estado del stand.",
  );
}

export async function orgListTokens({
  standId = null,
  status = null,
  limit = 50,
  offset = 0,
} = {}) {
  return callStaffRpc(
    "org_list_tokens",
    { p_limit: limit, p_offset: offset, p_status: status, p_stand_id: standId },
    "Error al listar tokens.",
  );
}

export async function orgRevokeToken(id) {
  return callStaffRpc(
    "org_revoke_token",
    { p_id: id },
    "Error al revocar token.",
  );
}

export async function orgListWinners({ limit = 200, offset = 0 } = {}) {
  return callStaffRpc(
    "org_list_winners",
    { p_limit: limit, p_offset: offset },
    "Error al listar ganadores.",
  );
}

export async function orgVerifyTicket(code) {
  const clean = String(code || "")
    .trim()
    .toUpperCase();
  return callStaffRpc(
    "org_verify_ticket",
    { p_code: clean },
    "Error al verificar ticket.",
  );
}

export async function orgMarkDelivered(code) {
  const clean = String(code || "")
    .trim()
    .toUpperCase();
  return callStaffRpc(
    "org_mark_delivered",
    { p_code: clean },
    "Error al confirmar entrega de premio.",
  );
}

export async function orgUpdateSettings({
  prizeCap = null,
  gameStatus = null,
  qrTtlSeconds = null,
  codeTtlSeconds = null,
  stampsTarget = null,
}) {
  return callStaffRpc(
    "org_update_settings",
    {
      p_prize_cap: prizeCap,
      p_game_status: gameStatus,
      p_qr_ttl_seconds: qrTtlSeconds,
      p_code_ttl_seconds: codeTtlSeconds,
      p_stamps_target: stampsTarget,
    },
    "Error al actualizar configuración.",
  );
}
