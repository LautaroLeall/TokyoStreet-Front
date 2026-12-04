import {
  resolveSectionFromLocation,
  trackSiteVisit,
} from "@/services/analyticsService";

const NAVBAR_OFFSET_PX = 64;

/**
 * Desplaza suavemente hasta el inicio absoluto (Hero #inicio),
 * aprovechando la instancia activa de Lenis en escritorio o el scroll nativo en táctiles.
 */
export function scrollToHeroSmooth() {
  if (typeof window === "undefined") return;

  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname);
  }
  window.dispatchEvent(
    new CustomEvent("tokyo:section-nav", { detail: { hash: "" } }),
  );

  window.requestAnimationFrame(() => {
    const lenis = window.__tokyoLenis;
    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(0, { duration: 0.85, force: true });
      return;
    }

    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
}

/**
 * Desplaza suavemente hacia una sección por hash (#entradas, #concursos, #cronograma, etc.)
 * respetando exactamente la altura de la barra superior fija en todos los dispositivos.
 */
export function scrollToSectionSmooth(hash) {
  if (typeof window === "undefined" || !hash) return;
  const cleanId = hash.replace(/^#/, "");
  const sectionKey = resolveSectionFromLocation("/", cleanId);
  if (sectionKey !== "home") {
    trackSiteVisit(sectionKey);
  }

  window.dispatchEvent(
    new CustomEvent("tokyo:section-nav", { detail: { hash: cleanId } }),
  );

  window.requestAnimationFrame(() => {
    const target = document.getElementById(cleanId);
    if (!target) return;

    const lenis = window.__tokyoLenis;
    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(target, {
        offset: -NAVBAR_OFFSET_PX,
        duration: 0.85,
        force: true,
      });
      return;
    }

    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const targetTop = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET_PX,
    );
    window.scrollTo({
      top: targetTop,
      behavior: reduced ? "auto" : "smooth",
    });
  });
}
