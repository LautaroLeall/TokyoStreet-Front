import { SITE_SHARE_BASE_URL } from "@/lib/orgConstants";

export function buildStandAccessEmail(standNumber, existingEmail = "") {
  if (existingEmail) return existingEmail;
  const padded = String(standNumber || 1).padStart(2, "0");
  return `stand${padded}@tokyostreet.com.ar`;
}

export function formatStandAccessMessage({
  stand,
  sessionPassword = "",
  origin,
}) {
  const email = buildStandAccessEmail(stand?.number, stand?.access_email);
  const password = stand?.access_password || sessionPassword || "";
  const standLabel = stand?.name || "Stand";
  const resolvedOrigin =
    origin ||
    (typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : SITE_SHARE_BASE_URL);
  const standUrl = `${resolvedOrigin}/stand`;

  const lines = [
    "Acceso Oficial Panel de Stand — Tokyo Street",
    `• Stand: ${standLabel}`,
    `• Enlace: ${standUrl}`,
    `• Correo: ${email}`,
  ];
  if (password) {
    lines.push(`• Contraseña: ${password}`);
  }

  const message = lines.join("\n");
  const hasPassword = Boolean(password);
  const notice = {
    type: hasPassword ? "ok" : "warn",
    text: hasPassword
      ? `Copiado ${standLabel}: ${email} | Clave: ${password}`
      : `Correo copiado (${email}), pero este stand aún no tiene clave guardada. Tocá Editar o Accesos para asignarla.`,
  };

  return {
    email,
    password,
    standUrl,
    message,
    hasPassword,
    notice,
  };
}

export function copyStandAccessToClipboard({
  stand,
  sessionPassword = "",
  origin,
}) {
  const payload = formatStandAccessMessage({ stand, sessionPassword, origin });
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(payload.message).catch(() => {});
  }
  return payload;
}
