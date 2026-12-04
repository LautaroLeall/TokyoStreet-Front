import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Scroll inercial suave (Lenis) exclusivamente para escritorio/notebook con puntero fino.
 * - En móviles y tablets (táctiles) deja libre el scroll nativo del sistema operativo (60–120 Hz sin trabas).
 * - Respeta prefers-reduced-motion y cede el control cuando un menú o modal bloquea el body.
 */
export function SmoothScrollProvider({ children }) {
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const isFinePointerDesktop = window.matchMedia?.(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    if (!isFinePointerDesktop) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      anchors: {
        offset: -64,
      },
    });

    window.__tokyoLenis = lenis;
    if (document.documentElement.classList.contains("is-scroll-locked")) {
      lenis.stop();
    }

    let rafId = 0;
    const raf = (time) => {
      if (!document.documentElement.classList.contains("is-scroll-locked")) {
        lenis.raf(time);
      }
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (window.__tokyoLenis === lenis) {
        delete window.__tokyoLenis;
      }
      lenis.destroy();
    };
  }, []);

  return children;
}
