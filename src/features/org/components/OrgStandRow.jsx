import { Edit3 } from "lucide-react";
import { buildStandAccessEmail } from "@/lib/standAccessClipboard";

export function OrgStandRow({
  stand,
  updatingStandId,
  onEditStand,
  onToggleStand,
}) {
  const accessEmail = buildStandAccessEmail(stand.number, stand.access_email);

  return (
    <div className="flex items-center justify-between gap-2 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-full ${
            stand.status === "active"
              ? "bg-ok shadow-[0_0_6px_#22c55e]"
              : "bg-lilac-400/50"
          }`}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {stand.name}
          </p>
          <p className="truncate font-mono text-[11px] text-lilac-400">
            {accessEmail} · {stand.stamps_count || 0} sellos
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label={`Editar ${stand.name}`}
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
