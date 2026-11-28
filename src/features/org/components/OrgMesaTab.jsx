import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2, Search, X } from "lucide-react";
import { NeonButton } from "@/components/ui/NeonButton";
import { StampConfirmationBurst } from "@/components/ui/StampConfirmationBurst";

export function OrgMesaTab({
  dashboard,
  pendingWinners = [],
  ticketInput,
  setTicketInput,
  verifyingTicket,
  verifiedTicket,
  setVerifiedTicket,
  ticketError,
  setTicketError,
  deliveringTicket,
  deliverySuccess,
  onTicketInputChange,
  onVerifyTicket,
  onLoadTicketInMesa,
  onConfirmDelivery,
}) {
  const prefersReduced = useReducedMotion();
  const confirmedCount = dashboard?.tickets_delivered || 0;
  const prizeCap = dashboard?.prize_cap || 100;
  const capReached = confirmedCount >= prizeCap;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      {/* Buscador directo en 1 sola línea */}
      <form onSubmit={onVerifyTicket} className="flex gap-2">
        <div className="relative flex-1">
          <input
            id="ticket-code-touch"
            type="text"
            placeholder="Código TS-XXXX-XXXX"
            value={ticketInput}
            onChange={(e) => onTicketInputChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-white/15 bg-navy-900 pl-3.5 pr-9 font-mono text-sm font-bold uppercase tracking-wider text-white placeholder-lilac-400 focus:border-cyan-300 focus:outline-none sm:text-base"
          />
          {ticketInput ? (
            <button
              type="button"
              onClick={() => {
                setTicketInput("");
                setVerifiedTicket(null);
                setTicketError("");
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-lilac-400 hover:text-white"
              aria-label="Limpiar"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={verifyingTicket || !ticketInput.trim()}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-pink-600 px-4 font-mono text-xs font-bold uppercase text-white transition hover:bg-pink-500 disabled:opacity-40"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Buscar</span>
        </button>
      </form>

      {/* Chips rápidos de tickets pendientes (1 sola línea horizontal desplazable) */}
      {pendingWinners.length > 0 ? (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="shrink-0 font-mono text-[11px] text-lilac-400">
            Por validar:
          </span>
          {pendingWinners.map((pw) => (
            <button
              key={pw.ticket_code}
              type="button"
              onClick={() => onLoadTicketInMesa(pw.ticket_code)}
              className="shrink-0 whitespace-nowrap rounded-full border border-cyan-300/30 bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-cyan-300 transition hover:border-cyan-300 hover:text-white"
            >
              {pw.ticket_code}
            </button>
          ))}
        </div>
      ) : null}

      {ticketError ? (
        <div className="flex items-center gap-2 rounded-lg border border-danger/50 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{ticketError}</span>
        </div>
      ) : null}

      {deliverySuccess ? (
        <StampConfirmationBurst
          badgeTitle="¡Premio Entregado!"
          subtitle={deliverySuccess}
          kanji="完"
        />
      ) : null}

      {/* Ficha limpia del ticket verificado */}
      {verifiedTicket ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="divide-y divide-white/10 rounded-xl border border-white/15 bg-navy-900/70 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase text-lilac-400">
                Ticket #{verifiedTicket.position}
              </span>
              <p className="font-mono text-lg font-black text-white sm:text-xl">
                {verifiedTicket.code}
              </p>
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                verifiedTicket.status === "delivered"
                  ? "bg-ok/20 text-ok"
                  : "bg-warn/20 text-warn"
              }`}
            >
              {verifiedTicket.status === "delivered"
                ? "Entregado"
                : "Pendiente"}
            </span>
          </div>

          <div className="space-y-2.5 py-3 text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-lilac-400">DNI físico:</span>
              <span className="font-mono text-xl font-black text-cyan-300">
                {verifiedTicket.dni_full}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-lilac-400">Titular:</span>
              <span className="truncate font-display text-sm uppercase text-white">
                {verifiedTicket.participant_name}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-lilac-400">WhatsApp:</span>
              <span className="font-mono text-white">
                {verifiedTicket.whatsapp || "—"}
              </span>
            </div>
          </div>

          {verifiedTicket.status !== "delivered" ? (
            <div className="pt-3">
              <NeonButton
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                disabled={capReached}
                onClick={() => onConfirmDelivery(verifiedTicket.code)}
                loading={deliveringTicket}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {capReached
                    ? "Cupo Completo"
                    : `Confirmar Entrega (${confirmedCount + 1}/${prizeCap})`}
                </span>
              </NeonButton>
            </div>
          ) : null}
        </motion.div>
      ) : null}
    </div>
  );
}
