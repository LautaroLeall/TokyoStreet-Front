import {
  Accessibility,
  Banknote,
  Clock,
  CreditCard,
  ExternalLink,
  HeartHandshake,
  Info,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { EVENT_CONFIG } from "@/content/event.config";
import { NeonButton } from "@/components/ui/NeonButton";
import { RevealBlock, StaggerItem } from "@/components/ui/RevealMotion";
import { ScrollPushSection } from "@/components/ui/ScrollStage3D";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tilt3DCard } from "@/components/ui/Tilt3DCard";
import { TicketGiveawaysSection } from "./components/TicketGiveawaysSection";

/**
 * Sección Entradas — Boleto 3D Comparativo ($6.500 Anticipada CREDIMAS vs $8.000 Puerta),
 * CREDIMAS como único canal activo de anticipadas (efectivo o 3 cuotas sin interés),
 * Entrada en Puerta + Accesos Gratuitos (Menores hasta 10 años y CUD vigente) y Sorteos Oficiales.
 */
export function TicketsSection() {
  const { tickets, event, brand } = EVENT_CONFIG;

  return (
    <ScrollPushSection id="entradas" accent="pink">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="02"
          eyebrow={tickets.eyebrow}
          title={tickets.title}
          showKanji
        />

        {/* OBJETO PRINCIPAL: Boleto Perforado 3D con comparativa Anticipada vs Puerta */}
        <RevealBlock delay={0.05} className="mt-9">
          <Tilt3DCard
            variant="featured"
            notched
            intensity={4}
            glareColor="rgba(240, 0, 120, 0.2)"
            className="overflow-hidden p-0"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Cuerpo izquierdo del ticket */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.16em] text-pink-400">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-pink-400 shadow-glow-pink-sm" />
                      <span>{tickets.stageLabel}</span>
                    </span>
                    <span className="rounded-md border border-pink-400/40 bg-pink-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-pink-200">
                      Efectivo o 3 cuotas sin interés
                    </span>
                  </div>
                  <span className="whitespace-nowrap font-mono text-xs text-cyan-300/80">
                    ADMISIÓN GENERAL · #{brand.edition.toUpperCase()}
                  </span>
                </div>

                <div className="mt-5">
                  <p className="font-display text-2xl uppercase tracking-wide text-white sm:text-3xl">
                    {brand.name} · {event.shortDateLabel}
                  </p>
                  <p className="mt-1 text-sm text-lilac-200">
                    {event.venue.name} ({event.venue.address}) ·{" "}
                    {event.hoursLabel}
                  </p>
                </div>

                {/* Franja de ingresos gratuitos directa en el boleto */}
                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-ok/40 bg-ok/15 px-3 py-1 font-mono text-[11px] font-bold text-ok">
                    <Users
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Niños hasta 10 años: GRATIS</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/40 bg-cyan-400/15 px-3 py-1 font-mono text-[11px] font-bold text-cyan-200">
                    <Accessibility
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>CUD vigente: GRATIS (acompañante paga)</span>
                  </span>
                </div>
              </div>

              {/* Talón perforado derecho con ambos precios oficiales */}
              <div className="flex flex-col items-start justify-center border-t border-dashed border-cyan-300/30 bg-navy-950/70 p-6 sm:p-8 lg:col-span-4 lg:items-end lg:border-l lg:border-t-0">
                <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-widest text-pink-300">
                  {tickets.currencyNote}
                </span>
                <p className="text-glow-pink mt-1 whitespace-nowrap font-display text-5xl tracking-tight text-white sm:text-6xl">
                  {tickets.priceFormatted}
                </p>

                <div className="mt-3 flex items-center gap-2 rounded-lg border border-cyan-300/30 bg-navy-900/90 px-3 py-1.5 font-mono text-xs">
                  <span className="text-lilac-300">En puerta (13/12):</span>
                  <strong className="text-cyan-300">
                    {tickets.door.priceFormatted}
                  </strong>
                </div>

                {/* Código de barras decorativo estilo entrada de concierto */}
                <div
                  aria-hidden="true"
                  className="mt-4 flex h-4 items-stretch gap-[3px] opacity-55"
                >
                  {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 3, 1, 2].map((w, i) => (
                    <span
                      key={i}
                      style={{ width: `${w * 2}px` }}
                      className="bg-cyan-300"
                    />
                  ))}
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </RevealBlock>

        {/* ÚNICO CANAL ACTIVO DE ANTICIPADAS: CREDIMAS (4 Sucursales · Efectivo o 3 Cuotas sin interés) */}
        {tickets.credimas ? (
          <RevealBlock delay={0.08} className="mt-10">
            <div className="relative overflow-hidden rounded-2xl border-2 border-pink-500/60 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 p-6 shadow-glow-pink-sm sm:p-8">
              <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-pink-400">
                    <CreditCard
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{tickets.credimas.badge}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl uppercase tracking-wide text-white sm:text-3xl">
                    {tickets.credimas.partnerName} · {tickets.credimas.tagline}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm text-lilac-200">
                    {tickets.credimas.promoDetail}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/45 bg-cyan-400/15 px-3.5 py-2 text-cyan-200">
                    <Banknote
                      className="h-4 w-4 shrink-0 text-cyan-300"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs font-bold uppercase">
                      Efectivo ({tickets.priceFormatted})
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-xl border border-pink-400/60 bg-pink-600/25 px-3.5 py-2 text-white shadow-glow-pink-sm">
                    <CreditCard
                      className="h-4 w-4 shrink-0 text-pink-300"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs font-bold uppercase">
                      3 cuotas sin interés
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-4 flex items-center gap-2 font-mono text-xs text-cyan-300">
                  <Clock
                    className="h-4 w-4 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Horarios de atención:</strong>{" "}
                    {tickets.credimas.hours}
                  </span>
                </div>

                {/* Grid de las 4 Sucursales */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {tickets.credimas.branches.map((b, idx) => (
                    <StaggerItem
                      key={b.name}
                      delay={idx * 0.045}
                      className="h-full"
                    >
                      <div className="group flex h-full flex-col justify-between rounded-xl border border-white/10 bg-navy-950/70 p-4 transition hover:border-cyan-300/40 hover:bg-navy-900/80">
                        <div>
                          <span className="font-mono text-[10px] font-bold uppercase text-pink-400">
                            {b.city}
                          </span>
                          <h4 className="mt-0.5 font-display text-base font-bold uppercase text-white">
                            {b.name}
                          </h4>
                          <p className="mt-1 flex items-start gap-1.5 text-xs text-lilac-200">
                            <MapPin
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300"
                              aria-hidden="true"
                            />
                            <span>{b.address}</span>
                          </p>
                        </div>

                        <div className="mt-3.5 border-t border-white/5 pt-3">
                          <a
                            href={b.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 transition hover:text-white"
                          >
                            <span>Ver en Google Maps</span>
                            <ExternalLink
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </div>
              </div>
            </div>
          </RevealBlock>
        ) : null}

        {/* Entrada en Puerta ($8.000) + Ingresos Gratuitos (Niños hasta 10 años y CUD vigente) */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-cyan-300/20">
          {/* Bloque 01: Entrada en puerta el día del evento */}
          <RevealBlock
            delay={0.11}
            className="flex flex-col justify-between md:pr-10"
          >
            <div>
              <div className="flex items-center gap-2.5 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.14em] text-cyan-300">
                <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tickets.door.badge}</span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-2xl uppercase tracking-wide text-white">
                  {tickets.door.title}
                </h3>
                <span className="text-glow-cyan font-display text-3xl text-cyan-300">
                  {tickets.door.priceFormatted}
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-lilac-200">
                {tickets.door.description}
              </p>

              <div className="mt-4 space-y-2 text-xs text-lilac-200 sm:text-sm">
                <p className="flex items-center gap-2">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-pink-400"
                    aria-hidden="true"
                  />
                  <span>{tickets.door.venue}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock
                    className="h-4 w-4 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span>{tickets.door.hours}</span>
                </p>
              </div>

              <p className="mt-4 border-l-2 border-pink-400/70 pl-3.5 font-mono text-xs font-semibold text-pink-200">
                {tickets.door.savingsNote}
              </p>
            </div>

            <div className="mt-6">
              <NeonButton
                as="a"
                href={event.venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-label="ABRIR MAPA"
                variant="secondary"
                size="lg"
              >
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ver ubicación del club</span>
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </NeonButton>
            </div>
          </RevealBlock>

          {/* Bloque 02: Accesos Gratuitos Oficiales */}
          <RevealBlock
            delay={0.13}
            className="flex flex-col justify-between md:pl-10"
          >
            <div>
              <div className="flex items-center gap-2.5 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.14em] text-ok">
                <HeartHandshake
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>ACCESOS GRATUITOS OFICIALES</span>
              </div>

              <h3 className="mt-3 font-display text-2xl uppercase tracking-wide text-white">
                Niños y CUD vigente
              </h3>

              <div className="mt-4 space-y-3">
                {tickets.freeAccess.map((item) => {
                  const isCud = item.id === "cud";
                  const Icon = isCud ? Accessibility : Users;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-white/10 bg-navy-950/75 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isCud ? "text-cyan-300" : "text-ok"
                            }`}
                            aria-hidden="true"
                          />
                          <h4 className="font-display text-sm uppercase tracking-wide text-white sm:text-base">
                            {item.title}
                          </h4>
                        </div>
                        <span className="rounded-md border border-ok/45 bg-ok/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ok">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-lilac-200 sm:text-sm">
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </RevealBlock>
        </div>

        {/* Bloque de los 3 Sorteos Oficiales de Entradas en Instagram (#sorteos) */}
        <TicketGiveawaysSection />

        {/* Nota de alcance */}
        <RevealBlock
          delay={0.18}
          className="mt-10 border-t border-white/10 pt-6"
        >
          <div className="flex items-start gap-3 border-l-2 border-white/20 pl-3.5 text-xs leading-relaxed text-lilac-300">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <p>{tickets.scopeDisclaimer}</p>
          </div>
        </RevealBlock>
      </div>
    </ScrollPushSection>
  );
}
