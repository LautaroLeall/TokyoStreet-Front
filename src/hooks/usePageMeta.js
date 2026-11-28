import { useEffect } from "react";

const SITE_ORIGIN = (
  import.meta.env.VITE_APP_URL || "https://tokyo-street-3va.vercel.app"
).replace(/\/+$/, "");

const DEFAULT_TITLE =
  "Tokyo Street — 3.ª Edición · Festival Anime, K-Pop y Cosplay en Tucumán";
const DEFAULT_DESC =
  "Domingo 13 de diciembre de 2026 de 13:00 a 21:00 hs en Club Sportivo Floresta (Av. Colón 471, San Miguel de Tucumán). Invitados ARK y Kidd.Moi, Show Vocaloid, K-Pop, concursos de Cosplay, K-Pop y Dibujo ($800.000+ en premios), +70 stands y Pasaporte QR de 15 Sellos.";

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/**
 * Actualiza automáticamente en cada navegación SPA:
 * <title>, meta description, robots, canonical, Open Graph y Twitter Cards.
 */
export function usePageMeta({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESC,
  path = "/",
  noIndex = false,
} = {}) {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const cleanPath =
      path === "/" ? "/" : `/${String(path).replace(/^\/+|\/+$/g, "")}`;
    const fullUrl = `${SITE_ORIGIN}${cleanPath}`;
    const ogImage = `${SITE_ORIGIN}/og-tokyo-street.jpg`;

    document.title = title;

    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    );

    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description,
    );
    upsertMeta('meta[property="og:url"]', "property", "og:url", fullUrl);
    upsertMeta('meta[property="og:image"]', "property", "og:image", ogImage);

    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      description,
    );
    upsertMeta('meta[name="twitter:url"]', "name", "twitter:url", fullUrl);
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", ogImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", fullUrl);
  }, [title, description, path, noIndex]);
}
