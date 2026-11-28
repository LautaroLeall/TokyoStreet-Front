import { Download, RefreshCw, X } from "lucide-react";

export function OrgWinnersTab({
  dashboard,
  winnersList,
  loadingWinners,
  winnerSearch,
  setWinnerSearch,
  winnerStatusFilter,
  setWinnerStatusFilter,
  filteredWinners,
  onFetchWinners,
  onExportWinnersCsv,
  onLoadTicketInMesa,
}) {
  const confirmedCount = winnersList.filter(
    (w) => w.status === "delivered",
  ).length;
  const pendingCount = winnersList.filter((w) => w.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: "all", label: `Todos (${winnersList.length})` },
            { id: "delivered", label: `Validados (${confirmedCount})` },
            { id: "pending", label: `Por validar (${pendingCount})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setWinnerStatusFilter(f.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase transition ${
                winnerStatusFilter === f.id
                  ? "bg-pink-600 text-white"
                  : "border border-white/10 bg-navy-900 text-lilac-300 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {winnersList.length > 0 ? (
            <button
              type="button"
              onClick={onExportWinnersCsv}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-ok/40 bg-ok/15 px-2.5 font-mono text-[11px] font-bold uppercase text-ok"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onFetchWinners}
            disabled={loadingWinners}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-cyan-300"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingWinners ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="relative">
        <input
          type="text"
          value={winnerSearch}
          placeholder="Buscar por nombre, DNI o código TS-XXXX-XXXX..."
          onChange={(e) => setWinnerSearch(e.target.value)}
          className="h-10 w-full rounded-lg border border-white/15 bg-navy-900 pl-3.5 pr-9 font-mono text-xs text-white placeholder-lilac-400 focus:border-pink-400 focus:outline-none sm:text-sm"
        />
        {winnerSearch ? (
          <button
            type="button"
            aria-label="Limpiar"
            onClick={() => setWinnerSearch("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-lilac-400 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="divide-y divide-white/10 border-y border-white/10">
        {filteredWinners.length > 0 ? (
          filteredWinners.map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between gap-2 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="w-7 shrink-0 font-mono text-xs font-bold text-warn">
                  #{w.position}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {w.participant_name}
                  </p>
                  <p className="truncate font-mono text-[11px] text-lilac-400">
                    {w.ticket_code} · DNI {w.dni_masked}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {w.status === "delivered" ? (
                  <span className="whitespace-nowrap rounded-full bg-ok/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ok">
                    Validado
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onLoadTicketInMesa(w.ticket_code)}
                    className="h-8 whitespace-nowrap rounded-lg bg-pink-600 px-3 font-mono text-[11px] font-bold uppercase text-white transition hover:bg-pink-500"
                  >
                    Validar
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="py-8 text-center font-mono text-xs text-lilac-400">
            {winnersList.length === 0
              ? "Sin registros con 15 sellos aún."
              : "Sin coincidencias."}
          </p>
        )}
      </div>

      <p className="font-mono text-[11px] text-lilac-400">
        Cupo actual: {confirmedCount} / {dashboard.prize_cap || 100} ganadores
        validados.
      </p>
    </div>
  );
}
