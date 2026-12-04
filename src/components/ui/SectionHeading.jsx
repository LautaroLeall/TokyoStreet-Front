import { motion, useReducedMotion } from "framer-motion";
import { EVENT_CONFIG } from "@/content/event.config";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
const HEADING_VIEWPORT = {
  once: false,
  amount: "some",
  margin: "50px 0px -20px 0px",
};

/**
 * Encabezado editorial estilo póster callejero de Tokio con coreografía escalonada:
 * - Etiqueta numérica (01 // ...) desliza desde la izquierda con pulso neón
 * - Título principal asciende con curva expo limpia
 * - Subtítulo acompaña suavemente sin bloquear lectura
 */
export function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  align = "left",
  showKanji = false,
}) {
  const prefersReduced = useReducedMotion();
  const isCentered = align === "center";

  const content = (
    <>
      {eyebrow || index ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={HEADING_VIEWPORT}
          transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
          className={`mb-3 flex max-w-full items-center gap-3 whitespace-nowrap font-mono text-xs uppercase tracking-[0.14em] ${
            isCentered ? "justify-center" : ""
          }`}
        >
          {index ? (
            <span className="font-bold text-pink-400">{index}</span>
          ) : (
            <span
              className="h-[2px] w-5 shrink-0 bg-pink-500 shadow-glow-pink-sm"
              aria-hidden="true"
            />
          )}
          <span className="text-white/30" aria-hidden="true">
            //
          </span>
          {eyebrow ? (
            <span className="truncate font-semibold text-cyan-300">
              {eyebrow}
            </span>
          ) : null}
          {showKanji ? (
            <span
              className="shrink-0 font-jp text-xs font-bold text-pink-400/85"
              aria-hidden="true"
            >
              · {EVENT_CONFIG.brand.kanjiAccent}
            </span>
          ) : null}
        </motion.div>
      ) : null}

      <motion.h2
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={HEADING_VIEWPORT}
        transition={{ duration: 0.48, delay: 0.04, ease: EASE_OUT_EXPO }}
        className="heading-fluid-section font-display uppercase tracking-wide text-white"
      >
        {title}
      </motion.h2>

      {subtitle ? (
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={HEADING_VIEWPORT}
          transition={{ duration: 0.46, delay: 0.09, ease: EASE_OUT_EXPO }}
          className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-lilac-300 sm:text-base"
        >
          {subtitle}
        </motion.p>
      ) : null}
    </>
  );

  return (
    <div
      className={`relative max-w-3xl ${isCentered ? "mx-auto text-center" : ""}`}
    >
      {content}
    </div>
  );
}
