import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import {
  normalizeArPhone,
  normalizeDigits,
  normalizeSpaces,
  validateArWhatsapp,
  validateDni,
  validateFullName,
} from "@/lib/validators";

const SUPABASE_MISSING_ERROR = {
  ok: false,
  error: "supabase_not_configured",
  message:
    "Base de datos Supabase no configurada. Verificá las variables de entorno.",
};

// -----------------------------------------------------------------------------
// DETECTOR DE NAVEGADOR EMBEBIDO (Instagram / WhatsApp / Facebook / TikTok)
// -----------------------------------------------------------------------------
export function detectInAppBrowser() {
  if (typeof navigator === "undefined") {
    return { isInApp: false, appName: null, isIOS: false, isAndroid: false };
  }
  const ua = navigator.userAgent || navigator.vendor || "";
  const isInstagram = /Instagram/i.test(ua);
  const isWhatsApp = /WhatsApp/i.test(ua);
  const isFacebook = /FBAN|FBAV|FB_IAB/i.test(ua);
  const isTikTok = /BytedanceWebview|TikTok/i.test(ua);
  const isIOS = /iPad|iPhone|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  const isInApp = isInstagram || isWhatsApp || isFacebook || isTikTok;
  let appName = null;
  if (isInstagram) appName = "Instagram";
  else if (isWhatsApp) appName = "WhatsApp";
  else if (isFacebook) appName = "Facebook";
  else if (isTikTok) appName = "TikTok";

  return { isInApp, appName, isIOS, isAndroid };
}

// -----------------------------------------------------------------------------
// NORMALIZADOR DE CONTRATO JSON (Supabase RPC)
// -----------------------------------------------------------------------------
function normalizePassportResponse(raw) {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "empty_response" };
  }

  if (raw.ok === false && raw.error === "not_registered") {
    return {
      ok: true,
      registered: false,
      participant: null,
      stamps: [],
      progress: {
        count: 0,
        target: raw.stamps_target ?? 15,
        is_complete: false,
        is_winner: false,
      },
      winner: null,
      game_status: raw.game_status ?? null,
      prize_cap: raw.prize_cap ?? null,
      winners_confirmed: raw.winners_confirmed ?? null,
      remaining_prizes: raw.remaining_prizes ?? null,
      cap_reached: Boolean(raw.cap_reached),
    };
  }

  if (raw.ok === false) return raw;

  const stamps = Array.isArray(raw.stamps) ? raw.stamps : [];
  const count =
    raw.progress?.count ??
    raw.stamp_count ??
    raw.stamp_number ??
    stamps.length ??
    0;
  const target = raw.progress?.target ?? raw.target ?? 15;
  const isComplete = Boolean(
    raw.progress?.is_complete ?? raw.completed ?? count >= target,
  );

  const rawTicket = raw.winner || raw.ticket || null;
  const winner = rawTicket
    ? {
        ticket_code: rawTicket.ticket_code || rawTicket.code || "",
        code: rawTicket.code || rawTicket.ticket_code || "",
        position: rawTicket.position || 1,
        status: rawTicket.status || "pending",
        created_at: rawTicket.created_at || null,
        delivered_at: rawTicket.delivered_at || null,
      }
    : null;

  const isWinner = Boolean(
    raw.progress?.is_winner ??
    raw.is_winner ??
    (raw.prize_status ? raw.prize_status === "won" : Boolean(winner)),
  );

  const prizeStatus =
    raw.prize_status || (isWinner ? "won" : isComplete ? "exhausted" : "none");

  const rawStand = raw.stamp || raw.stand || null;
  const stamp = rawStand
    ? {
        stand_id: rawStand.stand_id ?? rawStand.id ?? null,
        stand_number: rawStand.stand_number ?? rawStand.number ?? null,
        stand_name:
          rawStand.stand_name || rawStand.name || "Stand del Festival",
        stand_category: rawStand.stand_category || rawStand.category || null,
        stamped_at: rawStand.stamped_at || null,
        method: rawStand.method || "qr",
      }
    : null;

  return {
    ...raw,
    ok: true,
    registered:
      raw.registered ?? Boolean(raw.participant || raw.participant_id),
    participant: raw.participant || null,
    stamps,
    stamp,
    stand:
      raw.stand ||
      (stamp
        ? {
            id: stamp.stand_id,
            number: stamp.stand_number,
            name: stamp.stand_name,
          }
        : null),
    progress: { count, target, is_complete: isComplete, is_winner: isWinner },
    stamp_count: count,
    target,
    completed: isComplete,
    is_winner: isWinner,
    prize_status: prizeStatus,
    winner,
    ticket: winner,
  };
}

// -----------------------------------------------------------------------------
// FUNCIONES PÚBLICAS DEL SERVICIO DE PASAPORTE (100% SUPABASE REAL)
// -----------------------------------------------------------------------------

export async function ensureAnonymousSession() {
  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  try {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();
    if (sessionError) throw sessionError;

    if (sessionData?.session?.user) {
      return {
        ok: true,
        session: sessionData.session,
        user: sessionData.session.user,
      };
    }

    const { data: signData, error: signError } =
      await supabase.auth.signInAnonymously();
    if (signError) throw signError;

    return { ok: true, session: signData.session, user: signData.user };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "auth_error",
      message: err.message || "No se pudo iniciar la sesión anónima.",
    };
  }
}

export async function getMyPassport() {
  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  const authRes = await ensureAnonymousSession();
  if (!authRes.ok) return authRes;

  try {
    const { data, error } = await supabase.rpc("get_my_passport");
    if (error) throw error;
    return normalizePassportResponse(
      data || { ok: false, error: "empty_response" },
    );
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message: err.message || "Error al consultar el pasaporte digital.",
    };
  }
}

export async function registerParticipant({
  fullName,
  dni,
  whatsapp,
  marketingOptIn = false,
  privacyVersion = "v1",
}) {
  const cleanName = normalizeSpaces(fullName);
  const cleanDni = normalizeDigits(dni);
  const cleanWa = normalizeArPhone(whatsapp);

  const nameErr = validateFullName(cleanName, { requireLastName: true });
  if (nameErr) return { ok: false, error: "invalid_name", message: nameErr };

  const dniErr = validateDni(cleanDni);
  if (dniErr) return { ok: false, error: "invalid_dni", message: dniErr };

  const waErr = validateArWhatsapp(whatsapp);
  if (waErr) return { ok: false, error: "invalid_whatsapp", message: waErr };

  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  const authRes = await ensureAnonymousSession();
  if (!authRes.ok) return authRes;

  try {
    const { data, error } = await supabase.rpc("register_participant", {
      p_full_name: cleanName,
      p_dni: cleanDni,
      p_whatsapp: cleanWa,
      p_accepted_version: privacyVersion,
      p_marketing_opt_in: Boolean(marketingOptIn),
    });

    if (error) throw error;
    if (data && data.ok) return await getMyPassport();
    return data || { ok: false, error: "empty_response" };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message: err.message || "Error al registrar el pasaporte.",
    };
  }
}

export async function recoverSession({ dni, whatsapp }) {
  const cleanDni = normalizeDigits(dni);
  const cleanWa = normalizeArPhone(whatsapp);

  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  const authRes = await ensureAnonymousSession();
  if (!authRes.ok) return authRes;

  try {
    const { data, error } = await supabase.rpc("recover_session", {
      p_dni: cleanDni,
      p_whatsapp: cleanWa,
    });

    if (error) throw error;
    if (data && data.ok) return await getMyPassport();
    return data || { ok: false, error: "empty_response" };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message: err.message || "Error al recuperar el pasaporte.",
    };
  }
}

export async function generateNumericCode() {
  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  const authRes = await ensureAnonymousSession();
  if (!authRes.ok) return authRes;

  try {
    const { data, error } = await supabase.rpc("participant_generate_code");
    if (error) throw error;
    if (data && data.ok === false && !data.message) {
      if (data.error === "passport_already_complete") {
        return {
          ...data,
          message:
            "Ya completaste todos tus sellos. No necesitás generar más códigos PIN.",
        };
      }
      if (data.error === "prize_cap_reached") {
        return {
          ...data,
          message:
            "El cupo de ganadores de esta edición ya se completó y el juego finalizó.",
        };
      }
      if (data.error === "game_not_open") {
        return {
          ...data,
          message:
            "El circuito está pausado o cerrado por la Organización en este momento.",
        };
      }
    }
    return data || { ok: false, error: "empty_response" };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message: err.message || "No se pudo generar el código numérico.",
    };
  }
}

export async function redeemQrToken(token) {
  const cleanToken = String(token || "").trim();

  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  const authRes = await ensureAnonymousSession();
  if (!authRes.ok) return authRes;

  try {
    const { data, error } = await supabase.rpc("redeem_qr", {
      p_token: cleanToken,
    });
    if (error) throw error;
    return normalizePassportResponse(
      data || { ok: false, error: "empty_response" },
    );
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message: err.message || "Error al canjear el código QR.",
    };
  }
}

export async function getPublicStatus() {
  if (!isSupabaseConfigured || !supabase) return SUPABASE_MISSING_ERROR;

  try {
    const { data, error } = await supabase.rpc("get_public_status");
    if (error) throw error;
    return data || { ok: false, error: "empty_response" };
  } catch (err) {
    return {
      ok: false,
      error: err.code || "rpc_error",
      message:
        err.message || "Error al obtener el estado público del festival.",
    };
  }
}
