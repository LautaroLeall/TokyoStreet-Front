import { parseStandsCsvText } from "@/lib/csvExport";
import { computeEventTiming, formatCountdownUnits } from "@/lib/time";
import {
  detectTrafficSource,
  getOrCreateVisitorId,
  resolveSectionFromLocation,
} from "@/services/analyticsService";

describe("Analítica de visitas, CSV y Reloj del Evento", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("crea y persiste un visitor_id estable por dispositivo", () => {
    const first = getOrCreateVisitorId();
    const second = getOrCreateVisitorId();
    expect(first).toMatch(/^v_/);
    expect(second).toBe(first);
  });

  it("detecta correctamente el origen de tráfico desde query params (?ref=)", () => {
    window.history.pushState({}, "", "/?ref=ig");
    expect(detectTrafficSource()).toBe("instagram");

    sessionStorage.clear();
    window.history.pushState({}, "", "/?ref=wp");
    expect(detectTrafficSource()).toBe("whatsapp");

    sessionStorage.clear();
    window.history.pushState({}, "", "/?ref=share");
    expect(detectTrafficSource()).toBe("share");

    sessionStorage.clear();
    window.history.pushState({}, "", "/");
    expect(detectTrafficSource()).toBe("direct");
  });

  it("mapea todas las rutas y secciones a sus identificadores exactos de Supabase", () => {
    expect(resolveSectionFromLocation("/", "")).toBe("home");
    expect(resolveSectionFromLocation("/", "#entradas")).toBe("entradas");
    expect(resolveSectionFromLocation("/", "#concursos")).toBe("concursos");
    expect(resolveSectionFromLocation("/", "#stands")).toBe("stands");
    expect(resolveSectionFromLocation("/", "#invitados")).toBe("invitados");
    expect(resolveSectionFromLocation("/", "#pasaporte")).toBe("pasaporte");
    expect(resolveSectionFromLocation("/pasaporte", "")).toBe("pasaporte");
    expect(resolveSectionFromLocation("/s/abc123", "")).toBe("pasaporte");
    expect(resolveSectionFromLocation("/stand", "")).toBe("panel_stand");
    expect(resolveSectionFromLocation("/org", "")).toBe("panel_org");
  });

  it("parsea CSV de stands con comas y punto y coma ignorando encabezados inválidos", () => {
    const csv = [
      "numero,nombre,rubro,contacto",
      "1,Kitsune Store,Manga,Sofía",
      "72;Harajuku Prints;Ilustración",
      "invalido,SinNumero,General",
      "105,Ramen House,Gastronomía,Kenji",
    ].join("\n");

    const rows = parseStandsCsvText(csv);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toEqual({
      number: 1,
      name: "Kitsune Store",
      category: "Manga",
      contact_name: "Sofía",
    });
    expect(rows[1]).toEqual({
      number: 72,
      name: "Harajuku Prints",
      category: "Ilustración",
      contact_name: null,
    });
    expect(rows[2].number).toBe(105);
  });

  it("calcula correctamente las 3 fases del evento (before / live / ended)", () => {
    const start = "2026-12-13T13:00:00-03:00";
    const end = "2026-12-13T21:00:00-03:00";

    const before = computeEventTiming(
      start,
      end,
      Date.parse("2026-12-12T12:00:00-03:00"),
    );
    expect(before.phase).toBe("before");
    expect(before.days).toBe(1);
    expect(before.hours).toBe(1);
    const units = formatCountdownUnits(before);
    expect(units).toEqual([
      { label: "Días", value: "01" },
      { label: "Horas", value: "01" },
      { label: "Min", value: "00" },
      { label: "Seg", value: "00" },
    ]);

    const live = computeEventTiming(
      start,
      end,
      Date.parse("2026-12-13T16:30:00-03:00"),
    );
    expect(live.phase).toBe("live");

    const ended = computeEventTiming(
      start,
      end,
      Date.parse("2026-12-13T22:00:00-03:00"),
    );
    expect(ended.phase).toBe("ended");
  });
});
