import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/**
 * Escenario de sección con coreografía real vinculada al scroll (entrada y salida suaves)
 *
 * - Entrada anclada al borde superior: ["start end", "start 68%"] (independiente de la altura de la sección)
 * - Zona central de lectura: 100% firme (opacity: 1, scale: 1, y: 0) aunque la sección mida 3.500px
 * - Salida anclada al borde inferior: ["end 28%", "end start"] (solo cuando el final ya sale por arriba)
 * - Haz láser neón que se traza en vivo 1:1 con el scroll + punta luminosa
 * - preserveSticky={true} evita transform en el ancestro cuando un hijo usa position: sticky
 */
export function ScrollPushSection({
  id,
  ariaLabel,
  children,
  className = "",
  accent = "cyan", // 'cyan' | 'pink'
  preserveSticky = false,
}) {
  const sectionRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress: enterProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 68%"],
  });

  const { scrollYProgress: exitProgress } = useScroll({
    target: sectionRef,
    offset: ["end 28%", "end start"],
  });

  const { scrollYProgress: beamProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 42%"],
  });

  const y = useTransform(
    [enterProgress, exitProgress],
    ([en, ex]) => (1 - en) * 44 - ex * 26,
  );
  const scale = useTransform([enterProgress, exitProgress], ([en, ex]) => {
    const enterScale = 0.965 + en * 0.035;
    const exitScale = 1 - ex * 0.035;
    return enterScale * exitScale;
  });
  const opacity = useTransform([enterProgress, exitProgress], ([en, ex]) => {
    const enterOpacity = 0.28 + en * 0.72;
    const exitOpacity = 1 - ex * 0.62;
    return Math.min(enterOpacity, exitOpacity);
  });

  const beamScaleX = useTransform(beamProgress, [0, 1], [0.04, 1]);
  const beamOpacity = useTransform([beamProgress, exitProgress], ([bp, ex]) =>
    Math.min(0.2 + bp * 0.8, 1 - ex * 0.75),
  );
  const tipX = useTransform(beamProgress, [0, 1], ["4%", "100%"]);

  const isPink = accent === "pink";
  const beamGradient = isPink
    ? "bg-gradient-to-r from-pink-500 via-cyan-300/80 to-transparent shadow-glow-pink-sm"
    : "bg-gradient-to-r from-cyan-300 via-pink-500/80 to-transparent shadow-glow-cyan-sm";

  if (prefersReduced) {
    return (
      <section
        id={id}
        aria-label={ariaLabel}
        className={`relative scroll-mt-16 py-10 sm:py-14 lg:py-16 ${className}`}
      >
        <div
          className="pointer-events-none mx-auto mb-6 max-w-6xl px-4 sm:mb-8 sm:px-6"
          aria-hidden="true"
        >
          <div className={`h-[1px] w-full opacity-80 ${beamGradient}`} />
        </div>
        {children}
      </section>
    );
  }

  const laserBeamHeader = (
    <div
      className="pointer-events-none mx-auto mb-6 max-w-6xl px-4 sm:mb-8 sm:px-6"
      aria-hidden="true"
    >
      <div className="relative h-[2px] w-full overflow-hidden">
        <motion.div
          style={{ scaleX: beamScaleX, opacity: beamOpacity }}
          className={`h-[1px] w-full origin-left ${beamGradient}`}
        />
        <motion.span
          style={{ left: tipX, opacity: beamOpacity }}
          className={`absolute top-1/2 h-1.5 w-8 -translate-x-full -translate-y-1/2 rounded-full blur-[2px] ${
            isPink ? "bg-pink-400" : "bg-cyan-300"
          }`}
        />
      </div>
    </div>
  );

  if (preserveSticky) {
    return (
      <section
        ref={sectionRef}
        id={id}
        aria-label={ariaLabel}
        className={`relative scroll-mt-16 py-10 sm:py-14 lg:py-16 ${className}`}
      >
        {laserBeamHeader}
        <motion.div style={{ opacity }}>{children}</motion.div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label={ariaLabel}
      className={`relative scroll-mt-16 py-10 sm:py-14 lg:py-16 ${className}`}
    >
      <motion.div style={{ y, scale, opacity, transformOrigin: "center top" }}>
        {laserBeamHeader}
        {children}
      </motion.div>
    </section>
  );
}

/**
 * Retroceso cinematográfico del Hero al scrollear hacia abajo:
 * - Meseta segura de 0% a 35%: 100% firme e interactivo en móviles y notebooks chicas
 * - De 35% a 100%: retroceso suave en profundidad sin deformar botones ni dejar huecos bruscos
 */
export function HeroScrollPushWrapper({ children, className = "" }) {
  const heroRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.35, 1], [1, 1, 0.94]);
  const y = useTransform(scrollYProgress, [0, 0.35, 1], [0, 0, -34]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [1, 1, 0.35]);

  if (prefersReduced) {
    return (
      <div className={`flex flex-col justify-between ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div ref={heroRef} className={className}>
      <motion.div
        style={{ scale, y, opacity, transformOrigin: "center top" }}
        className="flex min-h-[inherit] flex-col justify-between"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Franja tipográfica cinética con contorno neón vinculada 1:1 al scroll:
 * desplazamiento horizontal fluido por GPU + respiración sutil de opacidad sin cortes.
 */
export function ScrollKineticRibbon({
  text = "TOKYO STREET · 第参回 · SAN MIGUEL DE TUCUMÁN · 13 DIC",
  direction = "left",
  stroke = "cyan",
}) {
  const ribbonRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ribbonRef,
    offset: ["start end", "end start"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    direction === "left" ? ["4%", "-16%"] : ["-16%", "4%"],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.75, 1],
    [0.2, 0.65, 0.65, 0.2],
  );

  return (
    <div
      ref={ribbonRef}
      aria-hidden="true"
      className="pointer-events-none select-none overflow-hidden py-2 sm:py-3"
    >
      <motion.div
        style={prefersReduced ? undefined : { x, opacity }}
        className={`whitespace-nowrap font-display text-[clamp(1.05rem,2.1vw,1.85rem)] uppercase leading-none tracking-wider ${
          prefersReduced ? "opacity-50 " : ""
        }${stroke === "pink" ? "text-stroke-pink" : "text-stroke-cyan"}`}
      >
        <span>{text} — </span>
        <span>{text} — </span>
        <span>{text} — </span>
        <span>{text}</span>
      </motion.div>
    </div>
  );
}
