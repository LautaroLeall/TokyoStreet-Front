import { useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Copy,
  KeyRound,
  MapPin,
  ShieldAlert,
  Stamp,
  Trophy,
  X,
} from "lucide-react";
import { HankoStamp } from "@/components/ui/HankoStamp";
import { NeonButton } from "@/components/ui/NeonButton";
import { Tilt3DCard } from "@/components/ui/Tilt3DCard";

export function PassportLiveBookTab({
  passportData,
  stampsCount,
  stampsTarget,
  realPercent,
  isRealWinner,
  gameStatus = "open",
  capReached = false,
  winnersConfirmed = 0,
  prizeCap = 50,
  onOpenCodeModal,
  onOpenWinnerModal,
}) {
  const [selectedStampSlot, setSelectedStampSlot] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const selectedStamp =
    selectedStampSlot && passportData?.stamps?.[selectedStampSlot - 1]
      ? passportData.stamps[selectedStampSlot - 1]
      : null;

  const isComplete = Boolean(
    passportData?.progress?.is_complete || stampsCount >= stampsTarget,
  );
  const winner = passportData?.winner || null;
  const isDelivered = winner?.status === "delivered";
  const ticketCode = winner?.ticket_code || winner?.code || "";
  const remainingPrizes = Math.max(0, prizeCap - winnersConfirmed);
  const isGameEnded = Boolean(capReached || gameStatus === "closed");
  const isGamePaused = !isGameEnded && gameStatus === "paused";

  // Solo permite generar PIN si todavía NO completó los 15 sellos Y el juego está abierto con cupo disponible
  const canCollectMoreStamps =
    !isComplete && !isRealWinner && !isGameEnded && !isGamePaused;

  const handleCopyTicket = () => {
    if (!ticketCode) return;
    navigator.clipboard?.writeText(ticketCode).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <Tilt3DCard
      variant={isRealWinner ? "pink" : "cyan"}
      intensity={4}
      glareColor="rgba(132, 240, 252, 0.15)"
      className="p-5 sm:p-7"
    >
      <div>
        {/* Cabecera minimalista de la libreta */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-300/20 pb-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2">
              {isRealWinner ? (
                <Trophy
                  className="h-4 w-4 shrink-0 text-warn"
                  aria-hidden="true"
                />
              ) : (
                <Stamp
                  className="h-4 w-4 shrink-0 text-pink-400"
                  aria-hidden="true"
                />
              )}
              <span className="truncate font-display text-base uppercase tracking-wider text-white sm:text-lg">
                {passportData?.participant?.full_name}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs text-cyan-300">
              DNI: {passportData?.participant?.dni_masked} · Pasaporte Oficial
            </p>
          </div>

          <div className="text-right">
            <span
              className={`whitespace-nowrap font-mono text-xs font-bold sm:text-sm ${
                isComplete ? "text-ok" : "text-cyan-300"
              }`}
            >
              {stampsCount} / {stampsTarget} sellos
            </span>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-pill bg-navy-950">
          <motion.div
            initial={false}
            animate={{ width: `${realPercent}%` }}
            transition={{ type: "spring", stiffness: 250, damping: 25 }}
            className={`h-full rounded-pill ${
              isComplete
                ? "bg-gradient-to-r from-ok via-cyan-300 to-warn"
                : "bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 shadow-glow-pink-sm"
            }`}
          />
        </div>

        {/* ESTADO 1: GANADOR VALIDADO Y PREMIO ENTREGADO */}
        {isRealWinner && isDelivered ? (
          <div className="mt-5 rounded-xl border-2 border-ok/70 bg-gradient-to-br from-ok/15 via-navy-950/90 to-cyan-400/10 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-ok/40 bg-ok/15 px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-ok">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ganador Oficial · Premio Entregado</span>
                </div>
                <h2 className="font-display text-xl uppercase tracking-wide text-white sm:text-2xl">
                  ¡Felicitaciones, tu premio ya fue validado!
                </h2>
                <p className="font-mono text-xs text-lilac-200">
                  Ticket <strong className="text-cyan-300">{ticketCode}</strong>{" "}
                  · Puesto #{winner?.position || 1}
                  {winner?.delivered_at
                    ? ` · Entregado ${new Date(winner.delivered_at).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })} hs`
                    : ""}
                </p>
              </div>
              <NeonButton
                type="button"
                variant="secondary"
                size="md"
                onClick={onOpenWinnerModal}
              >
                <Award
                  className="h-4 w-4 shrink-0 text-ok"
                  aria-hidden="true"
                />
                <span>Ver Comprobante</span>
              </NeonButton>
            </div>
          </div>
        ) : isRealWinner && !isDelivered ? (
          /* ESTADO 2: COMPLETO 15/15 CON TICKET PENDIENTE DE VALIDACIÓN EN MESA */
          <div
            className={`mt-5 rounded-xl border-2 p-5 ${
              isGameEnded
                ? "border-warn/60 bg-warn/10"
                : "border-ok/75 bg-gradient-to-br from-ok/15 via-navy-950/95 to-pink-600/15 shadow-glow-cyan-sm"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono text-[11px] font-bold uppercase ${
                  isGameEnded
                    ? "border border-warn/40 bg-warn/15 text-warn"
                    : "border border-ok/50 bg-ok/20 text-ok"
                }`}
              >
                <Trophy className="h-3.5 w-3.5 text-warn" aria-hidden="true" />
                <span>
                  {isGameEnded
                    ? "Pasaporte Completo · Cupo Agotado"
                    : `¡Posible Ganador · Puesto #${winner?.position || 1}!`}
                </span>
              </span>
              {!isGameEnded ? (
                <span className="font-mono text-[11px] font-bold text-cyan-300">
                  Quedan {remainingPrizes} de {prizeCap} premios
                </span>
              ) : null}
            </div>

            <h2 className="mt-2.5 font-display text-xl uppercase tracking-wide text-white sm:text-2xl">
              {isGameEnded
                ? "Completaste los 15 sellos, pero el cupo ya cerró"
                : "¡Completaste los 15 sellos!"}
            </h2>

            {isGameEnded ? (
              <p className="mt-1.5 text-xs leading-relaxed text-lilac-200">
                Todos los premios de esta edición ({winnersConfirmed}/{prizeCap}
                ) ya fueron validados y entregados en Mesa de Organización.
                ¡Gracias por recorrer Tokyo Street!
              </p>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cyan-300/30 bg-navy-950/90 px-4 py-3">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-lilac-400">
                      Tu Código Oficial para Mesa
                    </span>
                    <span className="select-all font-mono text-2xl font-black tracking-widest text-white">
                      {ticketCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyTicket}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-cyan-300/35 bg-navy-900 px-3 font-mono text-xs font-bold text-cyan-300 transition hover:border-cyan-300 hover:text-white"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copiedCode ? "¡Copiado!" : "Copiar"}</span>
                  </button>
                </div>

                <div className="mt-3 flex items-start gap-2 text-xs text-lilac-200">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-pink-400"
                    aria-hidden="true"
                  />
                  <p>
                    <strong className="text-white">Paso obligatorio:</strong>{" "}
                    Acercate <strong className="text-cyan-300">AHORA</strong> a
                    la{" "}
                    <strong className="text-white">Mesa de Organización</strong>{" "}
                    con este ticket y tu{" "}
                    <strong className="text-white">DNI físico</strong> para
                    validar tu premio antes de que se complete el cupo.
                  </p>
                </div>

                <div className="mt-4">
                  <NeonButton
                    type="button"
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={onOpenWinnerModal}
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0 text-warn"
                      aria-hidden="true"
                    />
                    <span>Abrir Ticket con QR para Mesa</span>
                  </NeonButton>
                </div>
              </>
            )}
          </div>
        ) : isComplete ? (
          /* ESTADO 3: COMPLETÓ 15/15 PERO SIN TICKET POR CUPO AGOTADO */
          <div className="mt-5 rounded-xl border border-warn/50 bg-warn/10 p-4 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-warn">
              <Trophy className="h-4 w-4 text-warn" aria-hidden="true" />
              <span>¡Completaste los {stampsTarget} sellos!</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-lilac-200">
              Completaste el recorrido oficial. El cupo de premios de esta
              edición ({winnersConfirmed}/{prizeCap}) ya se completó. ¡Gracias
              por recorrer Tokyo Street!
            </p>
          </div>
        ) : isGameEnded ? (
          /* ESTADO 4: NO LLEGÓ A 15 Y EL JUEGO YA TERMINÓ POR CUPO COMPLETO / CIERRE */
          <div className="mt-5 rounded-xl border border-warn/45 bg-navy-950/90 p-4 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-warn">
              <Trophy className="h-4 w-4 text-warn" aria-hidden="true" />
              <span>
                {capReached
                  ? `Circuito Finalizado · Cupo Completo (${winnersConfirmed}/${prizeCap})`
                  : "Circuito Finalizado por la Organización"}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-lilac-200">
              Ya se entregaron todos los premios de esta edición. Tu avance de{" "}
              <strong className="text-white">
                {stampsCount} / {stampsTarget} sellos
              </strong>{" "}
              queda guardado como recuerdo. ¡Gracias por participar!
            </p>
          </div>
        ) : isGamePaused ? (
          /* ESTADO 5: JUEGO PAUSADO TEMPORALMENTE */
          <div className="mt-5 rounded-xl border border-white/15 bg-navy-950/80 p-4 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-pink-400">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Circuito en Pausa Temporal</span>
            </div>
            <p className="mt-1 text-xs text-lilac-300">
              La acreditación de sellos está pausada momentáneamente por la
              Organización. Se reactivará sola apenas reabran el juego.
            </p>
          </div>
        ) : null}

        {/* Grilla de los 15 sellos Hanko */}
        <div className="mt-5 grid grid-cols-3 place-items-center gap-2 min-[360px]:gap-3 border-y border-white/10 py-5 sm:grid-cols-5 sm:gap-4 sm:py-6">
          {Array.from({ length: stampsTarget }, (_, idx) => {
            const slot = idx + 1;
            const stamp = passportData?.stamps?.[idx];
            const filled = Boolean(stamp);

            return (
              <HankoStamp
                key={slot}
                index={slot}
                filled={filled}
                selected={selectedStampSlot === slot}
                onSelect={(clickedSlot) =>
                  setSelectedStampSlot((prev) =>
                    prev === clickedSlot ? null : clickedSlot,
                  )
                }
                standNumber={stamp?.stand_number || stamp?.stand_id}
                standName={stamp?.stand_name || ""}
                timeLabel={
                  stamp?.stamped_at
                    ? new Date(stamp.stamped_at).toLocaleTimeString("es-AR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""
                }
              />
            );
          })}
        </div>

        {/* Detalle del sello seleccionado */}
        {selectedStamp ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-300/35 bg-navy-950/90 px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-600 font-display text-xs text-white">
                #{selectedStamp.stand_number || selectedStamp.stand_id}
              </span>
              <div>
                <p className="font-display text-sm uppercase text-white">
                  {selectedStamp.stand_name}
                </p>
                <p className="font-mono text-[11px] text-lilac-300">
                  Rubro: {selectedStamp.stand_category || "Feria Oficial"} ·
                  Método:{" "}
                  {selectedStamp.method === "code"
                    ? "Código PIN (6 dígitos)"
                    : "Escaneo QR"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              {selectedStamp.stamped_at ? (
                <span className="rounded-md border border-cyan-300/20 bg-navy-900 px-2.5 py-1 font-mono text-[11px] text-cyan-300">
                  {new Date(selectedStamp.stamped_at).toLocaleTimeString(
                    "es-AR",
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    },
                  )}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => setSelectedStampSlot(null)}
                aria-label="Cerrar detalle del sello"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-navy-900 text-lilac-300 transition hover:border-cyan-300 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : stampsCount > 0 ? (
          <p className="mt-2.5 text-center font-mono text-[11px] text-lilac-400">
            Tocá cualquier sello estampado para ver el stand, rubro y hora
            exacta.
          </p>
        ) : null}

        {/* Pie de acciones: SOLO muestra botón de PIN si aún puede seguir sumando sellos */}
        {canCollectMoreStamps ? (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-xs text-lilac-300">
              * Escaneá el QR del feriante con tu cámara o dictale tu PIN para
              sumar sellos.
            </p>

            <NeonButton
              type="button"
              variant="secondary"
              size="md"
              onClick={onOpenCodeModal}
            >
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Código PIN (Sin cámara)</span>
            </NeonButton>
          </div>
        ) : null}
      </div>
    </Tilt3DCard>
  );
}
