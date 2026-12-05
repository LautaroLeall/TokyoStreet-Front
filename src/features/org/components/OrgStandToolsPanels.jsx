import { Copy, FileSpreadsheet, FileText } from "lucide-react";
import { buildStandAccessEmail } from "@/lib/standAccessClipboard";

export function OrgStandToolsPanels({
  standTool,
  setStandTool,
  standForm,
  setStandForm,
  savingStand,
  csvText,
  setCsvText,
  importingCsv,
  exportableCredentials = [],
  onSaveStand,
  onImportCsv,
  onDownloadCredentialsExcel,
  onDownloadCredentialsTxt,
  onCopyAllCredentials,
}) {
  if (standTool === "form") {
    return (
      <form
        onSubmit={onSaveStand}
        className="space-y-3 rounded-xl border border-white/15 bg-navy-900/80 p-4"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase text-cyan-300">
            {standForm.id ? "Editar Stand" : "Nuevo Stand"}
          </span>
          <button
            type="button"
            onClick={() => setStandTool(null)}
            className="font-mono text-xs text-lilac-400 hover:text-white"
          >
            Cerrar
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label className="block font-mono text-[10px] uppercase text-lilac-400">
              Nombre del Stand
            </label>
            <input
              type="text"
              required
              placeholder="Ej: MOOGALACTICO"
              value={standForm.name}
              onChange={(e) =>
                setStandForm((p) => ({ ...p, name: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-navy-950 px-2.5 font-mono text-xs text-white"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="block font-mono text-[10px] uppercase text-cyan-300">
              Clave /stand (opcional)
            </label>
            <input
              type="text"
              minLength={6}
              placeholder={
                standForm.id
                  ? standForm.currentPassword
                    ? `Actual: ${standForm.currentPassword} (vacío = mantener)`
                    : "Nueva clave (mín. 6 caracteres)"
                  : "Vacío = clave automática"
              }
              value={standForm.accessPassword || ""}
              onChange={(e) =>
                setStandForm((p) => ({
                  ...p,
                  accessPassword: e.target.value,
                }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-cyan-300/35 bg-navy-950 px-2.5 font-mono text-xs text-cyan-300 placeholder-lilac-400/60"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="truncate font-mono text-[11px] text-lilac-400">
            Correo automático:{" "}
            <strong className="text-cyan-300">
              {buildStandAccessEmail(standForm.number || 1)}
            </strong>{" "}
            · General · Participa
          </span>
          <button
            type="submit"
            disabled={savingStand}
            className="h-9 shrink-0 rounded-lg bg-pink-600 px-4 font-mono text-xs font-bold uppercase text-white hover:bg-pink-500"
          >
            {savingStand ? "..." : "Guardar"}
          </button>
        </div>
      </form>
    );
  }

  if (standTool === "csv") {
    return (
      <form
        onSubmit={onImportCsv}
        className="space-y-2.5 rounded-xl border border-white/15 bg-navy-900/80 p-4"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase text-cyan-300">
            Pegar lista de stands (1 nombre por línea)
          </span>
          <button
            type="button"
            onClick={() => setStandTool(null)}
            className="font-mono text-xs text-lilac-400 hover:text-white"
          >
            Cerrar
          </button>
        </div>
        <textarea
          rows={5}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder={"MOOGALACTICO\nHANAKAI\nSHIRO\nANGELINA"}
          className="w-full rounded-lg border border-white/15 bg-navy-950 p-2.5 font-mono text-xs text-white"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-lilac-400">
            Todos entran activos (General). Los nombres ya cargados se omiten
            sin duplicar.
          </span>
          <button
            type="submit"
            disabled={importingCsv || !csvText.trim()}
            className="h-9 rounded-lg bg-pink-600 px-4 font-mono text-xs font-bold uppercase text-white hover:bg-pink-500 disabled:opacity-40"
          >
            {importingCsv ? "..." : "Importar lista"}
          </button>
        </div>
      </form>
    );
  }

  if (standTool === "credentials") {
    const total = exportableCredentials.length;
    const missingPassCount = exportableCredentials.filter(
      (c) => !c.hasPassword,
    ).length;

    return (
      <div className="space-y-3 rounded-xl border border-pink-400/40 bg-navy-900/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-bold uppercase text-cyan-300">
              Exportar y copiar accesos ({total} stands activos)
            </span>
            {missingPassCount > 0 ? (
              <p className="mt-0.5 font-mono text-[11px] text-warn">
                {missingPassCount} stand(s) aún sin clave generada. Cerrá y
                volvé a abrir Exportar para reintentar automáticamente.
              </p>
            ) : (
              <p className="mt-0.5 font-mono text-[11px] text-lilac-300">
                Todos los stands activos tienen correo y clave listos para
                compartir.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setStandTool(null)}
            className="font-mono text-xs text-lilac-400 hover:text-white"
          >
            Cerrar
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={total === 0}
            onClick={onDownloadCredentialsExcel}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ok px-3.5 font-mono text-xs font-bold uppercase text-navy-950 transition hover:brightness-110 disabled:opacity-40"
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            disabled={total === 0}
            onClick={onDownloadCredentialsTxt}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-cyan-300/45 bg-cyan-300/15 px-3.5 font-mono text-xs font-bold uppercase text-cyan-200 transition hover:bg-cyan-300/25 disabled:opacity-40"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>TXT (.txt)</span>
          </button>

          <button
            type="button"
            disabled={total === 0}
            onClick={onCopyAllCredentials}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-pink-600 px-3.5 font-mono text-xs font-bold uppercase text-white transition hover:bg-pink-500 disabled:opacity-40"
          >
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Copiar todos</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
