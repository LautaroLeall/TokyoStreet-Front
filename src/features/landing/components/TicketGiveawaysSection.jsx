import { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  Gift,
  Instagram,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/content/event.config";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { NeonButton } from "@/components/ui/NeonButton";
import { RevealBlock, StaggerItem } from "@/components/ui/RevealMotion";

const TWO_DAYS_MS = 48 * 60 * 60 * 1000;

function getGiveawayStatus(closesIso, nowMs) {
  const closeMs = Date.parse(closesIso);
  if (Number.isNaN(closeMs)) {
    return { state: "active", label: "Activo" };
  }
  const diff = closeMs - nowMs;
  if (diff <= 0) {
    return { state: "ended", label: "Sorteo finalizado" };
  }
  if (diff <= TWO_DAYS_MS) {
    return { state: "urgent", label: "Últimos días" };
  }
  return { state: "active", label: "Activo ahora" };
}

/**
 * Bloque de Sorteos Oficiales de Entradas en Instagram (#sorteos)
 * - 3 sorteos ordenados por fecha de cierre con vigencia automática
 * - Visor interactivo multi-slide (portada + cómo participar en @beruluv)
 * - Lightbox HD accesible vía BottomSheetModal
 */
export function TicketGiveawaysSection() {
  const { giveaways } = EVENT_CONFIG;
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [cardSlides, setCardSlides] = useState({});
  const [modalState, setModalState] = useState(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (giveaways?.closed || !giveaways?.items?.length) return null;

  const activeModalItem = modalState
    ? giveaways.items.find((g) => g.id === modalState.id) || null
    : null;
  const activeModalSlideIdx = modalState?.slideIdx || 0;
  const activeModalImage =
    activeModalItem?.images?.[activeModalSlideIdx] ||
    activeModalItem?.images?.[0] ||
    null;

  const setItemSlide = (itemId, idx) => {
    setCardSlides((prev) => ({ ...prev, [itemId]: idx }));
  };

  const openFlyerModal = (item) => {
    const currentIdx = cardSlides[item.id] || 0;
    setModalState({ id: item.id, slideIdx: currentIdx });
  };

  const stepModalSlide = (delta) => {
    if (!activeModalItem || activeModalItem.images.length <= 1) return;
    setModalState((prev) => {
      if (!prev) return null;
      const len = activeModalItem.images.length;
      return { ...prev, slideIdx: (prev.slideIdx + delta + len) % len };
    });
  };

  return (
    <div
      id="sorteos"
      className="mt-12 scroll-mt-20 border-t border-cyan-300/20 pt-10"
    >
      {/* Encabezado del bloque de sorteos */}
      <RevealBlock className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
            <Gift
              className="h-4 w-4 shrink-0 text-pink-400"
              aria-hidden="true"
            />
            <span>{giveaways.eyebrow}</span>
          </div>
          <h3 className="mt-2 font-display text-2xl uppercase tracking-wide text-white sm:text-3xl">
            {giveaways.title}
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm text-lilac-200">
            {giveaways.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-pink-400/45 bg-pink-600/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-pink-200 sm:self-auto">
          <Sparkles
            className="h-4 w-4 shrink-0 text-pink-400"
            aria-hidden="true"
          />
          <span>{giveaways.totalTickets} entradas · 3 cuentas</span>
        </div>
      </RevealBlock>

      {/* Grilla de los 3 sorteos */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {giveaways.items.map((item, idx) => {
          const status = getGiveawayStatus(item.closesIso, nowMs);
          const isEnded = status.state === "ended";
          const isUrgent = status.state === "urgent";
          const slideIdx = cardSlides[item.id] || 0;
          const currentImg = item.images[slideIdx] || item.images[0];
          const hasMultiSlides = item.images.length > 1;
          const isPink = item.accent === "pink";

          return (
            <StaggerItem key={item.id} delay={idx * 0.06} className="h-full">
              <article
                className={`flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-navy-950/85 transition ${
                  isEnded
                    ? "border-white/10 opacity-70"
                    : isPink
                      ? "border-pink-400/45 hover:border-pink-400/80"
                      : "border-cyan-300/35 hover:border-cyan-300/75"
                }`}
              >
                <div>
                  {/* Cabecera con flyer clicable y controles multi-slide */}
                  <div className="relative overflow-hidden border-b border-white/10 bg-navy-900">
                    <button
                      type="button"
                      onClick={() => openFlyerModal(item)}
                      data-cursor-label="VER FLYER"
                      aria-label={`Ampliar flyer de ${item.title}`}
                      className="group relative block aspect-[4/3] w-full overflow-hidden text-left focus:outline-none"
                    >
                      <img
                        src={currentImg.src}
                        width={currentImg.width}
                        height={currentImg.height}
                        alt={currentImg.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-navy-950/40" />

                      {/* Badges superiores: estado + fecha */}
                      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                            isEnded
                              ? "border-white/20 bg-navy-950/85 text-lilac-300"
                              : isUrgent
                                ? "border-pink-400/70 bg-pink-600/85 text-white"
                                : "border-cyan-300/50 bg-navy-950/85 text-cyan-300"
                          }`}
                        >
                          {!isEnded ? (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isUrgent
                                  ? "animate-pulse bg-white"
                                  : "animate-pulse bg-cyan-300"
                              }`}
                            />
                          ) : null}
                          <span>{status.label}</span>
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-pill border border-white/20 bg-navy-950/85 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white backdrop-blur-md">
                          <Calendar
                            className="h-3 w-3 text-pink-400"
                            aria-hidden="true"
                          />
                          <span>{item.drawShortLabel}</span>
                        </span>
                      </div>

                      {/* Pie de imagen: premio y lupa */}
                      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-pink-300">
                            {item.badge}
                          </span>
                          <p className="font-display text-xl uppercase leading-tight text-white">
                            {item.prizeHighlight}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-md border border-cyan-300/40 bg-navy-950/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-cyan-300 backdrop-blur-md transition group-hover:border-pink-400 group-hover:text-white">
                          <Expand className="h-3 w-3" aria-hidden="true" />
                          <span>Flyer</span>
                        </span>
                      </div>
                    </button>

                    {/* Selector de slides para sorteos con 2 imágenes (@beruluv) */}
                    {hasMultiSlides ? (
                      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-navy-950/90 px-3 py-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-lilac-300">
                          Vista {slideIdx + 1}/{item.images.length}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {item.images.map((img, idx) => (
                            <button
                              key={img.src}
                              type="button"
                              onClick={() => setItemSlide(item.id, idx)}
                              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase transition ${
                                idx === slideIdx
                                  ? "border-pink-400 bg-pink-500/25 text-white"
                                  : "border-white/15 bg-navy-900 text-lilac-300 hover:border-cyan-300/40 hover:text-white"
                              }`}
                            >
                              {img.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* Cuerpo informativo */}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-lg uppercase tracking-wide text-white">
                        {item.hostHandle}
                      </h4>
                      <span className="font-mono text-[11px] text-lilac-300">
                        × {item.collabHandle}
                      </span>
                    </div>

                    <p className="mt-1 text-xs font-semibold text-cyan-300">
                      {item.prizeDetail}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-lilac-300">
                      Fecha: {item.drawDateLabel}
                    </p>

                    <ol className="mt-4 space-y-2 text-xs leading-relaxed text-lilac-200">
                      {item.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-400"
                            aria-hidden="true"
                          />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>

                    {item.extraTip ? (
                      <p className="mt-3 rounded-lg border border-cyan-300/25 bg-cyan-400/10 p-2.5 text-[11px] leading-relaxed text-cyan-200">
                        {item.extraTip}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Botón de acción directa a Instagram */}
                <div className="border-t border-white/10 p-5 pt-4">
                  <NeonButton
                    as="a"
                    href={item.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-label="INSTAGRAM"
                    variant={isPink && !isEnded ? "primary" : "secondary"}
                    size="md"
                    fullWidth
                  >
                    <Instagram
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {isEnded
                        ? `Ver resultados en ${item.hostHandle}`
                        : item.ctaLabel}
                    </span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </NeonButton>
                </div>
              </article>
            </StaggerItem>
          );
        })}
      </div>

      {/* Lightbox HD para inspeccionar flyers de sorteos */}
      <BottomSheetModal
        open={Boolean(activeModalItem)}
        onClose={() => setModalState(null)}
        title={
          activeModalItem
            ? `${activeModalItem.badge} · ${activeModalItem.hostHandle}`
            : "Sorteo"
        }
        subtitle={
          activeModalItem
            ? `${activeModalItem.prizeDetail} · ${activeModalItem.drawDateLabel}`
            : ""
        }
        scrollable={false}
      >
        {activeModalItem && activeModalImage ? (
          <div className="space-y-3">
            <div className="relative flex w-full items-center justify-center">
              {activeModalItem.images.length > 1 ? (
                <button
                  type="button"
                  onClick={() => stepModalSlide(-1)}
                  className="absolute left-1 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-cyan-300/40 bg-navy-950/85 text-cyan-300 backdrop-blur-md transition hover:border-pink-400 hover:text-white"
                  aria-label="Ver imagen anterior del sorteo"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : null}

              <img
                src={activeModalImage.src}
                width={activeModalImage.width}
                height={activeModalImage.height}
                alt={activeModalImage.alt}
                className="mx-auto block max-h-[calc(88dvh-200px)] w-auto max-w-full rounded-md border border-cyan-300/25 object-contain"
              />

              {activeModalItem.images.length > 1 ? (
                <button
                  type="button"
                  onClick={() => stepModalSlide(1)}
                  className="absolute right-1 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-cyan-300/40 bg-navy-950/85 text-cyan-300 backdrop-blur-md transition hover:border-pink-400 hover:text-white"
                  aria-label="Ver imagen siguiente del sorteo"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <span className="font-mono text-xs text-lilac-300">
                {activeModalImage.label}
                {activeModalItem.images.length > 1
                  ? ` (${activeModalSlideIdx + 1}/${activeModalItem.images.length})`
                  : ""}
              </span>
              <NeonButton
                as="a"
                href={activeModalItem.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="sm"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ir a {activeModalItem.hostHandle}</span>
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </NeonButton>
            </div>
          </div>
        ) : null}
      </BottomSheetModal>
    </div>
  );
}
