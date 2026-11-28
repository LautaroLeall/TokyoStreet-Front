import { Copy, Edit3 } from "lucide-react";
import { copyStandAccessToClipboard } from "@/lib/standAccessClipboard";

export function OrgStandRow({
  stand,
  sessionPassword = "",
  updatingStandId,
  onEditStand,
  onToggleStand,
  onCopyNotice,
}) {
  const handleCopyAccess = () => {
    const { notice } = copyStandAccessToClipboard({
      stand,
      sessionPassword,
    });
    onCopyNotice(notice);
  };

  return (
    <div className="flex items-center justify-between gap-2 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={`w-8 shrink-0 font-mono text-xs font-bold ${
            stand.status === "active" ? "text-pink-400" : "text-lilac-400"
          }`}
        >
          #{stand.number}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {stand.name}
          </p>
          <p className="truncate font-mono text-[11px] text-lilac-400">
            {stand.category || "General"} · {stand.stamps_count || 0} sellos
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          title="Copiar datos de acceso"
          onClick={handleCopyAccess}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-navy-900 px-2 font-mono text-[11px] text-cyan-300 transition hover:border-cyan-300"
        >
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Acceso</span>
        </button>

        <button
          type="button"
          aria-label={`Editar stand ${stand.number}`}
          onClick={() => onEditStand(stand)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-navy-900 text-lilac-300 transition hover:text-white"
        >
          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onToggleStand(stand.id, stand.status)}
          disabled={updatingStandId === stand.id}
          className={`h-8 whitespace-nowrap rounded-lg px-2.5 font-mono text-[11px] font-bold uppercase transition ${
            stand.status === "active"
              ? "border border-ok/35 bg-ok/15 text-ok"
              : "border border-white/10 bg-navy-900 text-lilac-400"
          }`}
        >
          {updatingStandId === stand.id
            ? "..."
            : stand.status === "active"
              ? "Activo"
              : "Off"}
        </button>
      </div>
    </div>
  );
}
