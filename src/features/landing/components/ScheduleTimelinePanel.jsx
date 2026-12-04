import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarClock,
  Expand,
  Gift,
  Image as ImageIcon,
  Radio,
  Sparkles,
  Ticket,
} from "lucide-react";
import { EVENT_CONFIG } from "@/content/event.config";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { NeonButton } from "@/components/ui/NeonButton";

const FILTERS = [
  { id: "all", label: "Todos" },
  { id: "show", label: "Shows y Jurados" },
  { id: "concurso", label: "Concursos" },
  { id: "general", label: "Apertura y Cierre" },
];

function matchesFilter(block, filterId) {
  if (filterId === "all") return true;
  if (filterId === "general") {
    return block.category === "general" || block.category === "cierre";
  }
  return block.category === filterId;
}

/**
 * Panel del Cronograma Oficial (13:00 a 21:00 hs — 13 bloques)
 * - Filtros por categoría
 * - Detección en tiempo real "AHORA EN ESCENARIO" / "PRÓXIMO" el 13/12
 * - Visor Lightbox HD del flyer oficial del cronograma
 */
export function ScheduleTimelinePanel() {
  const { schedule, event, tickets } = EVENT_CONFIG;
  const prefersReduced = useReducedMotion();
  const [filterId, setFilterId] = useState("all");
  const [flyerOpen, setFlyerOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const blocks = useMemo(() => schedule.blocks || [], [schedule.blocks]);

  const counts = useMemo(
    () => ({
      all: blocks.length,
      show: blocks.filter((b) => matchesFilter(b, "show")).length,
      concurso: blocks.filter((b) => matchesFilter(b, "concurso")).length,
      general: blocks.filter((b) => matchesFilter(b, "general")).length,
    }),
    [blocks],
  );

  const visibleBlocks = useMemo(
    () => blocks.filter((b) => matchesFilter(b, filterId)),
    [blocks, filterId],
  );

  const eventStartMs = Date.parse(event.startIso);
  const eventEndMs = Date.parse(event.endIso);
  const isEventDayWindow =
    !Number.isNaN(eventStartMs) &&
    !Number.isNaN(eventEndMs) &&
    nowMs >= eventStartMs - 60 * 60 * 1000 &&
    nowMs <= eventEndMs + 30 * 60 * 1000;

  const nextUpcomingId = useMemo(() => {
    if (!isEventDayWindow) return null;
    const next = blocks.find((b) => {
      const start = Date.parse(b.startIso);
      return !Number.isNaN(start) && start > nowMs;
    });
    return next?.id || null;
  }, [blocks, isEventDayWindow, nowMs]);

  if (!blocks.length) {
    return (
      <div className="border-y border-cyan-300/20 py-12">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <CalendarClock
              className="mt-1 h-7 w-7 shrink-0 text-pink-400"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-display text-xl uppercase tracking-wide text-white sm:text-2xl">
                {schedule.emptyTitle}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-lilac-300">
                {schedule.emptyDescription}
              </p>
            </div>
          </div>
          <span className="whitespace-nowrap font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
            13:00 — 21:00 HS · ESCENARIO & FERIA
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra superior: filtros + acceso al Flyer HD Oficial */}
      <div className="flex flex-col gap-4 border-b border-cyan-300/20 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filtrar actividades del cronograma"
          className="flex flex-wrap gap-2"
        >
          {FILTERS.map((f) => {
            const active = filterId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterId(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? "border-pink-400 bg-pink-500/25 text-white shadow-glow-pink-sm"
                    : "border-white/15 bg-navy-950/70 text-lilac-300 hover:border-cyan-300/45 hover:text-white"
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-pink-400/30 text-pink-100"
                      : "bg-white/5 text-lilac-400"
                  }`}
                >
                  {counts[f.id]}
                </span>
              </button>
            );
          })}
        </div>

        {schedule.flyer ? (
          <div className="flex items-center gap-3 self-start lg:self-auto">
            <NeonButton
              type="button"
              variant="secondary"
              size="md"
              data-cursor-label="VER FLYER"
              onClick={() => setFlyerOpen(true)}
            >
              <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ver flyer oficial HD</span>
              <Expand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </NeonButton>
          </div>
        ) : null}
      </div>

      {/* Línea de tiempo oficial de los 13 bloques */}
      <ol className="divide-y divide-cyan-300/15 border-y border-cyan-300/25">
        {visibleBlocks.map((slot) => {
          const startMs = Date.parse(slot.startIso);
          const endMs = Date.parse(slot.endIso);
          const isLiveNow =
            isEventDayWindow &&
            !Number.isNaN(startMs) &&
            !Number.isNaN(endMs) &&
            nowMs >= startMs &&
            nowMs < endMs;
          const isNext = !isLiveNow && nextUpcomingId === slot.id;

          return (
            <motion.li
              key={slot.id}
              initial={prefersReduced ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{
                once: false,
                amount: 0.1,
                margin: "40px 0px -16px 0px",
              }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative flex flex-col gap-2.5 py-4 pl-4 transition sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-5 ${
                isLiveNow
                  ? "border-l-2 border-ok bg-ok/10 pr-3"
                  : slot.featured
                    ? "border-l-2 border-pink-400/80 bg-pink-500/5 pr-3 hover:bg-pink-500/10"
                    : "border-l-2 border-cyan-300/25 pr-3 hover:border-cyan-300/60 hover:bg-white/5"
              }`}
            >
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
                <div className="flex items-center gap-2.5 sm:w-32 sm:shrink-0">
                  <span
                    className={`whitespace-nowrap font-mono text-base font-bold sm:text-lg ${
                      isLiveNow
                        ? "text-ok"
                        : slot.featured
                          ? "text-pink-300"
                          : "text-cyan-300"
                    }`}
                  >
                    {slot.time}
                  </span>
                  {isLiveNow ? (
                    <span className="inline-flex items-center gap-1 rounded-pill border border-ok/60 bg-ok/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ok sm:hidden">
                      <Radio
                        className="h-3 w-3 animate-pulse"
                        aria-hidden="true"
                      />
                      <span>En vivo</span>
                    </span>
                  ) : null}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base uppercase tracking-wide text-white sm:text-lg">
                      {slot.title}
                    </h3>
                    {slot.featured ? (
                      <Sparkles
                        className="h-3.5 w-3.5 shrink-0 text-pink-400"
                        aria-hidden="true"
                      />
                    ) : null}
                    {isLiveNow ? (
                      <span className="hidden items-center gap-1 rounded-pill border border-ok/60 bg-ok/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ok sm:inline-flex">
                        <Radio
                          className="h-3 w-3 animate-pulse"
                          aria-hidden="true"
                        />
                        <span>Ahora en escenario</span>
                      </span>
                    ) : isNext ? (
                      <span className="inline-flex items-center rounded-pill border border-cyan-300/50 bg-cyan-400/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cyan-200">
                        Próximo
                      </span>
                    ) : null}
                  </div>
                  {slot.stageNote ? (
                    <p className="mt-1 text-xs leading-relaxed text-lilac-300 sm:text-sm">
                      {slot.stageNote}
                    </p>
                  ) : null}
                </div>
              </div>

              <span
                className={`self-start whitespace-nowrap rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest sm:self-center ${
                  slot.category === "show"
                    ? "border-pink-400/45 bg-pink-500/15 text-pink-300"
                    : slot.category === "concurso"
                      ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-200"
                      : "border-white/15 bg-navy-950/80 text-lilac-200"
                }`}
              >
                {slot.categoryLabel}
              </span>
            </motion.li>
          );
        })}
      </ol>

      {/* Banner inferior: sorteos durante todo el evento + resumen rápido de acceso */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-pink-400/35 bg-gradient-to-r from-pink-600/15 via-navy-900/90 to-cyan-400/10 p-5 md:grid-cols-12 md:items-center">
        <div className="flex items-start gap-3 md:col-span-7">
          <Gift
            className="mt-0.5 h-5 w-5 shrink-0 text-pink-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-display text-sm uppercase tracking-wider text-white sm:text-base">
              Sorteos y regalitos durante toda la jornada
            </p>
            <p className="mt-1 text-xs leading-relaxed text-lilac-200 sm:text-sm">
              {schedule.bonusNote}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 font-mono text-[11px] md:col-span-5 md:justify-end md:border-l md:border-t-0 md:pl-5 md:pt-0">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-pink-400/40 bg-navy-950/80 px-2.5 py-1 text-pink-200">
            <Ticket className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
            <span>Anticipada CREDIMAS {tickets.priceFormatted}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/40 bg-navy-950/80 px-2.5 py-1 text-cyan-200">
            <span>Puerta {tickets.door.priceFormatted}</span>
          </span>
          <span className="inline-flex items-center rounded-lg border border-ok/40 bg-ok/15 px-2.5 py-1 text-ok">
            Niños hasta 10 años y CUD gratis
          </span>
        </div>
      </div>

      {/* Lightbox HD del Flyer Oficial del Cronograma */}
      {schedule.flyer ? (
        <BottomSheetModal
          open={flyerOpen}
          onClose={() => setFlyerOpen(false)}
          title="Cronograma Oficial — Tokyo Street 3.ª Edición"
          subtitle={`${event.dateLabel} · ${event.hoursLabel} · ${event.venue.name}`}
          scrollable={false}
        >
          <div className="flex w-full items-center justify-center">
            <img
              src={schedule.flyer.src}
              width={schedule.flyer.width}
              height={schedule.flyer.height}
              alt={schedule.flyer.alt}
              className="mx-auto block max-h-[calc(88dvh-150px)] w-auto max-w-full rounded-md border border-cyan-300/30 object-contain"
            />
          </div>
        </BottomSheetModal>
      ) : null}
    </div>
  );
}
