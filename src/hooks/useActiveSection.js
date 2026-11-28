import { useEffect, useState } from "react";

/**
 * Determina con precisión matemática qué sección de la Landing está activa en pantalla,
 * sin importar la altura de la sección (evita el fallo de IntersectionObserver con
 * secciones altas como #concursos o #stands) y sincroniza al instante con el hash de la URL.
 */
export function useActiveSection(sectionIds = [], enabled = true) {
  const [activeId, setActiveId] = useState(() => {
    if (typeof window === "undefined" || !enabled) return "";
    const currentHash = window.location.hash.replace(/^#/, "");
    return sectionIds.includes(currentHash) ? currentHash : "";
  });

  useEffect(() => {
    if (!enabled || typeof window === "undefined" || sectionIds.length === 0) {
      setActiveId("");
      return undefined;
    }

    let rafId = null;

    const computeActiveSection = () => {
      rafId = null;

      if (window.scrollY < 160) {
        const hashId = window.location.hash.replace(/^#/, "");
        if (!hashId || window.scrollY < 60) {
          setActiveId("");
          return;
        }
      }

      // Línea de lectura a 34% de la altura de la ventana (debajo del navbar fijo de 56px)
      const readingLine = Math.max(110, window.innerHeight * 0.34);
      let currentCandidate = "";

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();

        // Si la sección atraviesa la línea de lectura, es la sección activa
        if (rect.top <= readingLine && rect.bottom > readingLine) {
          currentCandidate = id;
          break;
        }

        // Respaldo: la última sección cuyo inicio ya pasó la línea de lectura
        if (rect.top <= readingLine) {
          currentCandidate = id;
        }
      }

      setActiveId(currentCandidate);
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(computeActiveSection);
    };

    const onHashOrCustomNav = (e) => {
      const explicitHash = e?.detail?.hash || window.location.hash || "";
      const clean = String(explicitHash).replace(/^#/, "");
      if (sectionIds.includes(clean)) {
        setActiveId(clean);
      } else {
        onScrollOrResize();
      }
    };

    // Calcular al montar y tras un breve tick por si la vista lazy acaba de renderizar
    computeActiveSection();
    const initTimer = window.setTimeout(computeActiveSection, 150);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("hashchange", onHashOrCustomNav);
    window.addEventListener("tokyo:section-nav", onHashOrCustomNav);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(initTimer);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("hashchange", onHashOrCustomNav);
      window.removeEventListener("tokyo:section-nav", onHashOrCustomNav);
    };
  }, [sectionIds, enabled]);

  return activeId;
}
