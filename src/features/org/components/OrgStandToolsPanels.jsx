import { Download } from "lucide-react";
import { STAND_CATEGORIES } from "@/lib/orgConstants";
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
  provisionedList,
  onSaveStand,
  onImportCsv,
  onDownloadCredentialsCsv,
}) {
  if (standTool === "form") {
    return (
      <form
        onSubmit={onSaveStand}
        className="space-y-3 rounded-xl border border-white/15 bg-navy-900/80 p-4"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase text-cyan-300">
            {standForm.id ? `Editar Stand #${standForm.number}` : "Nuevo Stand"}
          </span>
          <button
            type="button"
            onClick={() => setStandTool(null)}
            className="font-mono text-xs text-lilac-400 hover:text-white"
          >
            Cerrar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-lilac-400">
              Puesto
            </label>
            <input
              type="number"
              min={1}
              max={500}
              required
              value={standForm.number}
              onChange={(e) =>
                setStandForm((p) => ({
                  ...p,
                  number: e.target.value,
                }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-navy-950 px-2.5 font-mono text-xs text-white"
            />
          </div>

          <div className="col-span-2 sm:col-span-4">
            <label className="block font-mono text-[10px] uppercase text-lilac-400">
              Nombre
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Kitsune Store"
              value={standForm.name}
              onChange={(e) =>
                setStandForm((p) => ({ ...p, name: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-navy-950 px-2.5 font-mono text-xs text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-lilac-400">
              Rubro
            </label>
            <select
              value={standForm.category}
              onChange={(e) =>
                setStandForm((p) => ({ ...p, category: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-navy-950 px-2 font-mono text-xs text-white"
            >
              {STAND_CATEGORIES.filter((c) => c !== "Todos").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-lilac-400">
              Juego
            </label>
            <select
              value={standForm.status || "active"}
              onChange={(e) =>
                setStandForm((p) => ({ ...p, status: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-navy-950 px-2 font-mono text-xs text-white"
            >
              <option value="active">Participa</option>
              <option value="disabled">No juega</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-cyan-300">
              Clave /stand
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

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="truncate font-mono text-[11px] text-lilac-400">
            Correo:{" "}
            <strong className="text-cyan-300">
              {buildStandAccessEmail(standForm.number || 1)}
            </strong>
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
            Importar CSV (numero,nombre,rubro)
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
          rows={3}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder={"71,Kitsune Store,Manga\n72,Harajuku Prints,Ilustración"}
          className="w-full rounded-lg border border-white/15 bg-navy-950 p-2.5 font-mono text-xs text-white"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={importingCsv || !csvText.trim()}
            className="h-9 rounded-lg bg-pink-600 px-4 font-mono text-xs font-bold uppercase text-white hover:bg-pink-500 disabled:opacity-40"
          >
            {importingCsv ? "..." : "Importar"}
          </button>
        </div>
      </form>
    );
  }

  if (standTool === "credentials" && provisionedList.length > 0) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-pink-400/40 bg-navy-900/90 px-3.5 py-2.5">
        <span className="truncate font-mono text-xs text-white">
          {provisionedList.length} accesos listos
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onDownloadCredentialsCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ok px-3 font-mono text-xs font-bold uppercase text-navy-950"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Descargar CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setStandTool(null)}
            className="font-mono text-xs text-lilac-400"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  return null;
}
