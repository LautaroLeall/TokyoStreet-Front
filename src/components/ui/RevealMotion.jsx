import { motion, useReducedMotion } from "framer-motion";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/**
 * Revelado bidireccional inteligente al hacer scroll (móvil, tablet, notebook y PC):
 * - amount: "some" + margen superior generoso (50px): un bloque largo jamás desaparece
 *   mientras parte de él siga visible en pantalla, pero vuelve a entrar suavemente cuando
 *   salís por completo y volvés a scrollear hacia él.
 * - Solo transform (y + scale sutil) + opacity: 60/120fps limpios sin blur ni cortes 3D.
 */
export function RevealBlock({
  children,
  delay = 0,
  y = 24,
  once = false,
  className = "",
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const safeDelay = Math.min(Math.max(delay, 0), 0.16);

  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once, amount: "some", margin: "50px 0px -20px 0px" }}
      transition={{ duration: 0.48, delay: safeDelay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Contenedor de grilla/lista cinética:
 * deja el revelado a cada StaggerItem individual para que en listas altas
 * (móvil/tablet/notebook) cada tarjeta o fila entre y salga exactamente al pasar por pantalla.
 */
export function StaggerGrid({ ref, children, className = "" }) {
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Ítem individual con entrada y salida bidireccional al scrollear:
 * - amount: 0.08 sobre una sola tarjeta equivale a ~15-30px visibles (siempre se dispara a tiempo)
 * - Nunca deja toda una grilla en blanco si es más alta que el viewport
 */
export function StaggerItem({
  children,
  delay = 0,
  once = false,
  className = "",
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const safeDelay = Math.min(Math.max(delay, 0), 0.18);

  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once, amount: 0.08, margin: "45px 0px -20px 0px" }}
      transition={{ duration: 0.46, delay: safeDelay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
