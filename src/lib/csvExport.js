/**
 * Utilidades de parseo e importación/exportación CSV con BOM UTF-8 (compatible con Excel).
 * Soporta tanto listado simple (1 nombre de stand por línea) como formato CSV clásico (numero,nombre,rubro).
 */

const IGNORED_PLAIN_HEADERS = new Set([
  "nombre",
  "stand",
  "stands",
  "listado",
  "lista",
  "emprendimiento",
  "emprendimientos",
]);

export function parseStandsCsvText(csvText, nextStartNumber = 1) {
  const lines = String(csvText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows = [];
  let autoNum = Math.max(1, Number.parseInt(nextStartNumber, 10) || 1);
  const seenNames = new Set();

  for (const line of lines) {
    const hasDelimiter = /[;,]/.test(line);

    if (hasDelimiter) {
      const parts = line.split(/[;,]/).map((p) => p.trim());
      const num = Number.parseInt(parts[0], 10);
      if (Number.isNaN(num) || num < 1 || !parts[1]) continue;
      const cleanName = parts[1].replace(/\s+/g, " ").trim();
      if (cleanName.length < 2) continue;
      rows.push({
        number: num,
        name: cleanName,
        category: parts[2] || "General",
        contact_name: parts[3] || null,
      });
      autoNum = Math.max(autoNum, num + 1);
      seenNames.add(cleanName.toLowerCase());
      continue;
    }

    // Formato directo: 1 nombre de stand por línea (ej. listado de WhatsApp)
    const cleanName = line
      .replace(/^[-•*\d.)\s]+/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (cleanName.length < 2) continue;
    const key = cleanName.toLowerCase();
    if (IGNORED_PLAIN_HEADERS.has(key) || seenNames.has(key)) continue;

    seenNames.add(key);
    rows.push({
      number: autoNum++,
      name: cleanName,
      category: "General",
      contact_name: null,
    });
  }

  return rows;
}

function triggerCsvDownload(filename, csvContent) {
  if (typeof window === "undefined") return;
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadStandCredentialsCsv(creds) {
  if (!Array.isArray(creds) || creds.length === 0) return;
  const header = "Nombre_Stand,Usuario_Email,Password_Acceso,URL_Mostrador\n";
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://tokyo-street-3va.vercel.app";

  const body = creds
    .map(
      (c) =>
        `"${String(c.stand_name || "").replace(/"/g, '""')}",${c.email},${c.password},${origin}/stand`,
    )
    .join("\n");

  triggerCsvDownload("credenciales-stands-tokyo-street.csv", header + body);
}

export function downloadWinnersCsv(winnersList) {
  if (!Array.isArray(winnersList) || winnersList.length === 0) return;
  const header =
    "Posicion,Codigo_Ticket,Participante,DNI_Enmascarado,WhatsApp,Estado,Fecha_Obtencion,Fecha_Entrega\n";

  const body = winnersList
    .map((w) =>
      [
        w.position,
        w.ticket_code,
        `"${String(w.participant_name || "").replace(/"/g, '""')}"`,
        w.dni_masked || "",
        `"${w.whatsapp || ""}"`,
        w.status === "delivered" ? "ENTREGADO" : "PENDIENTE",
        w.created_at || "",
        w.delivered_at || "",
      ].join(","),
    )
    .join("\n");

  triggerCsvDownload("ganadores-pasaporte-tokyo-street.csv", header + body);
}
