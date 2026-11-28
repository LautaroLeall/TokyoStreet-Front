import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

const VISITOR_ID_KEY = "ts_visitor_id_v1";
const SESSION_SOURCE_KEY = "ts_visit_source_v1";

export function getOrCreateVisitorId() {
  if (typeof window === "undefined") return "anon";
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id =
        "v_" +
        Date.now().toString(36) +
        "_" +
        Math.random().toString(36).slice(2, 9);
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

export function detectTrafficSource() {
  if (typeof window === "undefined") return "direct";
  try {
    const params = new URLSearchParams(window.location.search);
    const refParam = (
      params.get("ref") ||
      params.get("utm_source") ||
      params.get("from") ||
      ""
    )
      .trim()
      .toLowerCase();

    if (refParam) {
      let mapped = "direct";
      if (refParam.includes("ig") || refParam.includes("insta")) {
        mapped = "instagram";
      } else if (
        refParam.includes("wp") ||
        refParam.includes("wa") ||
        refParam.includes("whats")
      ) {
        mapped = "whatsapp";
      } else if (
        refParam.includes("share") ||
        refParam.includes("compart") ||
        refParam.includes("fb") ||
        refParam.includes("tiktok")
      ) {
        mapped = "share";
      }
      sessionStorage.setItem(SESSION_SOURCE_KEY, mapped);
      return mapped;
    }

    const saved = sessionStorage.getItem(SESSION_SOURCE_KEY);
    if (saved) return saved;

    const ua = navigator.userAgent || "";
    const ref = (document.referrer || "").toLowerCase();

    let detected = "direct";
    if (/Instagram/i.test(ua) || ref.includes("instagram.com")) {
      detected = "instagram";
    } else if (
      /WhatsApp/i.test(ua) ||
      ref.includes("whatsapp.com") ||
      ref.includes("wa.me")
    ) {
      detected = "whatsapp";
    } else if (
      /FBAN|FBAV|FB_IAB|TikTok|Bytedance/i.test(ua) ||
      ref.includes("facebook.com") ||
      ref.includes("tiktok.com") ||
      ref.includes("t.co")
    ) {
      detected = "share";
    }

    sessionStorage.setItem(SESSION_SOURCE_KEY, detected);
    return detected;
  } catch {
    return "direct";
  }
}

export function resolveSectionFromLocation(pathname = "/", hash = "") {
  const cleanPath = String(pathname || "/").toLowerCase();
  const cleanHash = String(hash || "")
    .replace(/^#/, "")
    .toLowerCase();

  if (cleanPath.startsWith("/org")) return "panel_org";
  if (cleanPath.startsWith("/stand")) return "panel_stand";
  if (cleanPath.startsWith("/pasaporte") || cleanPath.startsWith("/s/")) {
    return "pasaporte";
  }

  if (cleanHash === "entradas") return "entradas";
  if (cleanHash === "concursos") return "concursos";
  if (cleanHash === "stands") return "stands";
  if (cleanHash === "invitados") return "invitados";
  if (cleanHash === "pasaporte") return "pasaporte";

  return "home";
}

export async function trackSiteVisit(customSection = null) {
  if (typeof window === "undefined") return;
  if (!isSupabaseConfigured || !supabase) return;

  const visitorId = getOrCreateVisitorId();
  const source = detectTrafficSource();
  const section =
    customSection ||
    resolveSectionFromLocation(window.location.pathname, window.location.hash);

  try {
    await supabase.rpc("track_site_visit", {
      p_visitor_id: visitorId,
      p_source: source,
      p_section: section,
    });
  } catch {
    // Silencioso para no interrumpir la navegación
  }
}
