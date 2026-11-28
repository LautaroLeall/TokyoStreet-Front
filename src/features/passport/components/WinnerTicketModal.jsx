import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { NeonButton } from "@/components/ui/NeonButton";

export function WinnerTicketModal({
  open,
  onClose,
  winner,
  participant,
  capReached = false,
  gameStatus = "open",
}) {
  const [liveTime, setLiveTime] = useState(() =>
    new Date().toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  );

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => {
      setLiveTime(
        new Date().toLocaleTimeString("es-AR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    }, 1000);
    return () => clearInterval(id);
  }, [open]);

  if (!winner) return null;

  const isDelivered = winner.status === "delivered";
  const isCapClosedUnclaimed =
    !isDelivered && (capReached || gameStatus === "closed");
  const ticketCode = winner.ticket_code || winner.code || "TS-PENDING";
  const issuedDate = winner.created_at
    ? new Date(winner.created_at).toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;
  const deliveredDate = winner.delivered_at
    ? new Date(winner.delivered_at).toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  return (
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title={
        isDelivered
          ? "¡Ganador Oficial Validado!"
          : isCapClosedUnclaimed
            ? "Pasaporte Completo · Cupo Agotado"
            : "¡Ticket de 15 Sellos · Ir a Organización!"
      }
      subtitle={
        isDelivered
          ? "Tu premio ya fue validado y entregado oficialmente en Mesa de Organización. ¡Gracias por participar en Tokyo Street!"
          : isCapClosedUnclaimed
            ? "Completaste los 15 sellos, pero todos los premios del cupo de esta edición ya fueron entregados en Mesa de Organización."
            : "Acercate ahora a la Mesa de Organización con este código y tu DNI físico para validar tu ticket dentro del cupo de ganadores."
      }
      maxWidthClass="max-w-lg"
    >
      <div className="py-2">
        {/* Ticket Box con estética festival ticket / cyber holograma */}
        <div
          className={`ticket-notches relative overflow-hidden rounded-xl border-2 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 p-6 shadow-glow-cyan-md ${
            isCapClosedUnclaimed ? "border-warn/60" : "border-ok/70"
          }`}
        >
          {/* Header del Ticket */}
          <div className="flex items-start justify-between gap-4 border-b border-ok/30 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ok">
                <Trophy className="h-3.5 w-3.5 text-warn" aria-hidden="true" />
                <span>Tokyo Street — 3.ª Edición</span>
              </div>
              <h2 className="mt-1 inline-flex items-center gap-1.5 font-display text-lg uppercase tracking-wide text-white sm:text-xl">
                <span>Ticket Ganador · 15 Sellos</span>
              </h2>
            </div>

            <div className="shrink-0 text-right">
              <span className="font-mono text-xs font-semibold text-lilac-300">
                Puesto
              </span>
              <div className="font-display text-2xl font-black text-warn sm:text-3xl">
                #{winner.position || "1"}
              </div>
            </div>
          </div>

          {/* Cuerpo del Ticket: QR + Datos */}
          <div className="my-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="flex justify-center sm:col-span-5">
              <div className="flex flex-col items-center rounded-lg border-2 border-cyan-300/40 bg-white p-3 shadow-glow-cyan-sm">
                <QRCodeSVG
                  value={ticketCode}
                  size={120}
                  bgColor="#FFFFFF"
                  fgColor="#0C0030"
                  level="H"
                />
                <span className="mt-1.5 font-mono text-[10px] font-extrabold tracking-wider text-navy-950">
                  {isDelivered
                    ? "PREMIO ENTREGADO"
                    : isCapClosedUnclaimed
                      ? "CUPO COMPLETO"
                      : "VALIDAR EN ORGANIZACIÓN"}
                </span>
              </div>
            </div>

            <div className="space-y-3 sm:col-span-7">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Código Único Verificable
                </span>
                <div className="mt-0.5 select-all font-mono text-xl font-black tracking-widest text-white sm:text-2xl">
                  {ticketCode}
                </div>
              </div>

              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-lilac-400">
                  Titular Acreditado
                </span>
                <p className="font-display text-base font-semibold text-white">
                  {participant?.full_name || "Participante Oficial"}
                </p>
                <p className="font-mono text-xs text-lilac-300">
                  DNI: {participant?.dni_masked || "********"}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-lilac-400">
                    Estado del Canje
                  </span>
                  <div className="mt-0.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold uppercase">
                    {isDelivered ? (
                      <span className="inline-flex items-center gap-1.5 text-ok">
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Entregado
                      </span>
                    ) : isCapClosedUnclaimed ? (
                      <span className="inline-flex items-center gap-1.5 text-warn">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        Cupo Agotado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-warn">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Pendiente
                      </span>
                    )}
                  </div>
                </div>

                {/* Reloj anti-captura con segundos en tiempo real */}
                <div className="rounded-lg bg-navy-950/90 px-2.5 py-1 text-center">
                  <span className="flex font-mono text-[9px] uppercase tracking-wider text-lilac-400">
                    Hora en vivo
                  </span>
                  <span className="font-mono text-xs font-bold tabular-nums text-cyan-300">
                    {liveTime}
                  </span>
                </div>
              </div>

              {issuedDate ? (
                <p className="font-mono text-[11px] text-lilac-400">
                  Emitido: {issuedDate}
                </p>
              ) : null}
              {isDelivered && deliveredDate ? (
                <p className="font-mono text-[11px] text-ok">
                  Entregado: {deliveredDate}
                </p>
              ) : null}
            </div>
          </div>

          {/* Footer de Instrucciones en vivo según estado */}
          <div className="border-t border-cyan-300/20 pt-4 text-xs text-lilac-200">
            {isDelivered ? (
              <div className="flex items-start gap-2 text-ok">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  <strong>Premio validado y entregado en mano.</strong> Este
                  ticket quedó confirmado oficialmente en Mesa de Organización.
                </p>
              </div>
            ) : isCapClosedUnclaimed ? (
              <div className="flex items-start gap-2 text-warn">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  El cupo máximo de premios de esta edición ya fue validado en
                  Mesa de Organización. Conservá este comprobante como recuerdo
                  de haber completado los 15 sellos.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-pink-400"
                    aria-hidden="true"
                  />
                  <p>
                    <strong>Paso obligatorio para ser ganador:</strong> Acercate
                    de inmediato a la{" "}
                    <strong className="text-white">Mesa de Organización</strong>{" "}
                    para que carguen tu código{" "}
                    <strong className="text-cyan-300">{ticketCode}</strong>.
                  </p>
                </div>
                <div className="mt-2 flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <p>
                    <strong>Importante:</strong> Cuentan como ganadores
                    oficiales quienes validan su ticket con DNI físico en mano
                    dentro del cupo establecido por la organización.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-5">
          <NeonButton
            type="button"
            variant="primary"
            size="md"
            fullWidth
            onClick={onClose}
          >
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cerrar y conservar ticket</span>
          </NeonButton>
        </div>
      </div>
    </BottomSheetModal>
  );
}
