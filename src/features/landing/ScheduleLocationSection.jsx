import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EVENT_CONFIG } from "@/content/event.config";
import { RevealBlock } from "@/components/ui/RevealMotion";
import { ScrollPushSection } from "@/components/ui/ScrollStage3D";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScheduleTimelinePanel } from "./components/ScheduleTimelinePanel";
import { VenueTransitPanel } from "./components/VenueTransitPanel";

const TABS = [
  { id: "cronograma", label: "01 · Cronograma oficial" },
  { id: "ubicacion", label: "02 · Cómo llegar" },
];

/**
 * Sección Cronograma Oficial y Ubicación (#ubicacion + #cronograma)
 * - Pestaña activa por defecto: Cronograma oficial (13:00–21:00 hs)
 * - Sincroniza hashes directos (#cronograma / #como-llegar) con la pestaña correspondiente
 */
export function ScheduleLocationSection() {
  const { schedule } = EVENT_CONFIG;
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState("cronograma");

  useEffect(() => {
    const syncTabFromHash = (explicitHash) => {
      const clean = String(explicitHash || window.location.hash || "")
        .replace(/^#/, "")
        .toLowerCase();
      if (clean === "cronograma") {
        setActiveTab("cronograma");
      } else if (clean === "como-llegar") {
        setActiveTab("ubicacion");
      }
    };

    const onHashChange = () => syncTabFromHash(window.location.hash);
    const onCustomNav = (e) => syncTabFromHash(e?.detail?.hash);

    syncTabFromHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("tokyo:section-nav", onCustomNav);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("tokyo:section-nav", onCustomNav);
    };
  }, []);

  return (
    <ScrollPushSection id="ubicacion" accent="pink">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Anclaje directo para enlaces #cronograma */}
        <div
          id="cronograma"
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 h-0 w-0 scroll-mt-16"
        />

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            index="07"
            eyebrow={schedule.eyebrow}
            title={schedule.title}
            subtitle={schedule.subtitle}
            showKanji
          />

          {/* Selector editorial con línea láser inferior */}
          <RevealBlock
            delay={0.06}
            className="w-full self-start sm:w-auto sm:self-auto"
          >
            <div
              role="tablist"
              aria-label="Cronograma y ubicación"
              className="inline-flex max-w-full flex-wrap gap-4 border-b border-cyan-300/25 sm:gap-6"
            >
              {TABS.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative min-h-[42px] whitespace-nowrap pb-2.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors sm:text-sm sm:tracking-widest ${
                      selected
                        ? "text-white"
                        : "text-lilac-400 hover:text-cyan-300"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {selected ? (
                      <motion.span
                        layoutId="schedule-tab-laser-line"
                        aria-hidden="true"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 30,
                        }}
                        className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-gradient-to-r from-pink-500 to-cyan-300 shadow-glow-pink-sm"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </RevealBlock>
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === "cronograma" ? (
              <motion.div
                key="panel-cronograma"
                id="panel-cronograma"
                role="tabpanel"
                aria-labelledby="tab-cronograma"
                initial={
                  prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <ScheduleTimelinePanel />
              </motion.div>
            ) : (
              <motion.div
                key="panel-ubicacion"
                id="panel-ubicacion"
                role="tabpanel"
                aria-labelledby="tab-ubicacion"
                initial={
                  prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <VenueTransitPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ScrollPushSection>
  );
}
