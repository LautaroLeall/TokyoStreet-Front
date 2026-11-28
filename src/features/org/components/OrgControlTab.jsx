import { GAME_STATUS_OPTIONS, PRIZE_CAP_PRESETS } from "@/lib/orgConstants";
import { OrgTrafficPanel } from "./OrgTrafficPanel";

export function OrgControlTab({
  dashboard,
  updatingSettings,
  prizeCapInput,
  setPrizeCapInput,
  settingsMsg,
  tokensList,
  onSetGameStatus,
  onSavePrizeCap,
  onRevokeToken,
}) {
  const confirmedCount = dashboard.tickets_delivered || 0;
  const prizeCap = dashboard.prize_cap || 100;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      {/* Estado del juego en 1 bloque limpio */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase text-lilac-300">
            Estado del Juego
          </span>
          <span className="font-mono text-xs text-lilac-400">
            Se cierra solo al llegar al límite
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {GAME_STATUS_OPTIONS.map((btn) => {
            const active = dashboard.game_status === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onSetGameStatus(btn.id)}
                disabled={active || updatingSettings}
                className={`h-10 whitespace-nowrap rounded-lg border font-mono text-xs font-bold uppercase transition ${
                  active
                    ? btn.activeClass
                    : "border-white/10 bg-navy-900 text-lilac-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cupo de ganadores en 1 sola línea limpia */}
      <div className="space-y-2.5 border-t border-white/10 pt-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="org-prize-cap-input"
            className="font-mono text-xs font-bold uppercase text-lilac-300"
          >
            Límite de Ganadores
          </label>
          <span className="font-mono text-xs text-cyan-300">
            Validados: {confirmedCount} / {prizeCap}
          </span>
        </div>

        <form onSubmit={(e) => onSavePrizeCap(e)} className="flex gap-2">
          <input
            id="org-prize-cap-input"
            type="number"
            min={Math.max(1, confirmedCount)}
            max={2000}
            value={prizeCapInput}
            onChange={(e) => setPrizeCapInput(e.target.value)}
            className="h-10 flex-1 rounded-lg border border-white/15 bg-navy-900 px-3 font-mono text-sm font-bold text-white focus:border-cyan-300 focus:outline-none"
          />
          <button
            type="submit"
            disabled={updatingSettings}
            className="h-10 shrink-0 whitespace-nowrap rounded-lg bg-cyan-300 px-4 font-mono text-xs font-bold uppercase text-navy-950 transition hover:brightness-110"
          >
            Guardar
          </button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar">
          {PRIZE_CAP_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={preset < confirmedCount || updatingSettings}
              onClick={(e) => onSavePrizeCap(e, preset)}
              className={`shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-bold transition ${
                Number(prizeCap) === preset
                  ? "bg-pink-600 text-white"
                  : "border border-white/10 bg-navy-900 text-lilac-300 hover:text-white disabled:opacity-30"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        {settingsMsg ? (
          <p
            className={`font-mono text-xs ${
              settingsMsg.type === "ok" ? "text-ok" : "text-warn"
            }`}
          >
            {settingsMsg.text}
          </p>
        ) : null}
      </div>

      {/* Resumen de pulso global en 1 línea */}
      <div className="flex items-center justify-between border-t border-white/10 pt-5 font-mono text-xs text-lilac-300">
        <span>
          Pasaportes:{" "}
          <strong className="text-white">{dashboard.participants || 0}</strong>
        </span>
        <span>
          Sellos:{" "}
          <strong className="text-white">{dashboard.stamps || 0}</strong>
        </span>
        <span>
          QRs emitidos:{" "}
          <strong className="text-white">
            {dashboard.tokens?.generated || 0}
          </strong>
        </span>
      </div>

      {/* Tráfico e Ingresos a la Web en Tiempo Real */}
      <OrgTrafficPanel analytics={dashboard.analytics} />

      {/* Últimos QRs en lista simple sin bordes pesados */}
      {tokensList.length > 0 ? (
        <div className="space-y-2 border-t border-white/10 pt-4">
          <span className="font-mono text-xs font-bold uppercase text-lilac-400">
            Últimos QRs
          </span>
          <div className="divide-y divide-white/10 font-mono text-xs">
            {tokensList.slice(0, 5).map((tok) => (
              <div
                key={tok.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <span className="truncate text-lilac-200">
                  <strong className="text-white">#{tok.stand_number}</strong>{" "}
                  {tok.stand_name}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`text-[11px] ${
                      tok.status === "active"
                        ? "text-ok"
                        : tok.status === "used"
                          ? "text-cyan-300"
                          : "text-lilac-400"
                    }`}
                  >
                    {tok.status === "active"
                      ? "Vigente"
                      : tok.status === "used"
                        ? "Usado"
                        : "Inactivo"}
                  </span>
                  {tok.status === "active" ? (
                    <button
                      type="button"
                      onClick={() => onRevokeToken(tok.id)}
                      className="text-[11px] text-danger underline"
                    >
                      Anular
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
