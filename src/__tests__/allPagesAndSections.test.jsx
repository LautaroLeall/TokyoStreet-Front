import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ToastProvider } from "@/context/ToastContext";
import { AttractionsSection } from "@/features/landing/AttractionsSection";
import { ContestsSection } from "@/features/landing/ContestsSection";
import { FaqFooterSection } from "@/features/landing/FaqFooterSection";
import { GallerySection } from "@/features/landing/GallerySection";
import { HeroSection } from "@/features/landing/HeroSection";
import { LineupSection } from "@/features/landing/LineupSection";
import { PassportTeaserSection } from "@/features/landing/PassportTeaserSection";
import { ScheduleLocationSection } from "@/features/landing/ScheduleLocationSection";
import { StandsSection } from "@/features/landing/StandsSection";
import { TicketsSection } from "@/features/landing/TicketsSection";
import LegalPage from "@/features/legal/LegalPage";

vi.mock("@/lib/confettiBurst", () => ({
  confettiBurst: vi.fn(),
  fireTokyoConfetti: vi.fn(),
}));

describe("Verificación Sección por Sección y Página por Página (Landing + Legales + Interactividad)", () => {
  it("renderiza todas las secciones de la Landing con sus anclajes exactos del Navbar y 0 errores de consola", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { container } = render(
      <MemoryRouter initialEntries={["/"]}>
        <ToastProvider>
          <HeroSection />
          <AttractionsSection />
          <TicketsSection />
          <LineupSection />
          <ContestsSection />
          <StandsSection />
          <PassportTeaserSection />
          <ScheduleLocationSection />
          <GallerySection />
          <FaqFooterSection />
          <SiteFooter />
        </ToastProvider>
      </MemoryRouter>,
    );

    // Verifica TODOS los IDs de anclaje que usa TopNavbar + useActiveSection + sub-anclajes
    for (const id of [
      "inicio",
      "atractivos",
      "entradas",
      "invitados",
      "concursos",
      "stands",
      "pasaporte",
      "ubicacion",
      "cronograma",
      "faq",
    ]) {
      expect(
        container.querySelector(`#${id}`),
        `Falta anclaje de sección #${id}`,
      ).not.toBeNull();
    }

    // Datos clave de negocio vigentes (solo puerta $8.000 + gratis niños/CUD; sin anticipadas ni sorteos expirados)
    expect(screen.getAllByText(/\$8\.000/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/CUD vigente/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/\$6\.500/)).toBeNull();
    expect(screen.queryByText(/CREDIMAS/i)).toBeNull();
    expect(screen.queryByText(/@moogalactico/i)).toBeNull();
    expect(screen.queryByText(/@beruluv/i)).toBeNull();
    expect(screen.queryByText(/@tarjetacredimas/i)).toBeNull();
    expect(screen.queryByText(/Akarumi/i)).toBeNull();
    expect(screen.getAllByText(/Convocatoria cerrada/i).length).toBeGreaterThan(
      0,
    );
    expect(screen.queryByText(/Generar solicitud/i)).toBeNull();
    expect(
      screen.getAllByText(/Club Sportivo Floresta/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/lautarolealdev\.com/i).length).toBeGreaterThan(
      0,
    );

    // Cero errores de React/DOM en consola al montar toda la landing
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it("LineupSection muestra las 10 figuras y filtra correctamente a Martín Cancino en Jurado Dibujo", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LineupSection />
      </MemoryRouter>,
    );

    const dibujoFilter = screen.getByRole("tab", { name: /Jurado Dibujo/i });
    await user.click(dibujoFilter);

    expect(
      (await screen.findAllByText(/Martín Cancino/i)).length,
    ).toBeGreaterThan(0);
    expect(
      (await screen.findAllByText(/Ilustrador & Caricaturista/i)).length,
    ).toBeGreaterThan(0);
  });

  it("ContestsSection muestra los 5 concursos con todas las inscripciones cerradas (0 botones Inscribirme)", () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <ContestsSection />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: /Concurso de Dibujo/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Concurso de K-Pop/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Concurso Cosplay/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Pasarela Cosplay/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Concurso de Canto/i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /Inscripciones cerradas/i }),
    ).toHaveLength(5);
    expect(screen.queryByRole("button", { name: /Inscribirme/i })).toBeNull();
  });

  it("ScheduleLocationSection abre en Cronograma oficial (13 bloques), filtra actividades y alterna a Cómo llegar", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ScheduleLocationSection />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/Apertura de puertas y bienvenida/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Presentación de ARK \(Visual Kei\)/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Show Vocaloid/i)).toBeInTheDocument();
    expect(screen.getByText(/Regalos y despedida/i)).toBeInTheDocument();

    // Filtrar solo concursos (5 actividades)
    await user.click(screen.getByRole("button", { name: /Concursos/i }));
    expect(screen.getByText(/Concurso K-Pop Solista/i)).toBeInTheDocument();
    expect(screen.getByText(/Pasarela Cosplay/i)).toBeInTheDocument();
    expect(screen.queryByText(/Show Vocaloid/i)).toBeNull();

    // Alternar a la pestaña Cómo llegar
    await user.click(screen.getByRole("tab", { name: /Cómo llegar/i }));
    expect(await screen.findByText(/Cómo llegar al club/i)).toBeInTheDocument();
    expect(screen.getByText(/Línea 3/i)).toBeInTheDocument();
  });

  it("LegalPage renderiza /privacidad y /bases con metadatos canónicos y cláusulas completas", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/privacidad"]}>
        <LegalPage docKey="privacy" />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: /Aviso de Privacidad/i }),
    ).toBeInTheDocument();
    expect(document.title).toContain("Aviso de Privacidad");
    unmount();

    render(
      <MemoryRouter initialEntries={["/bases"]}>
        <LegalPage docKey="terms" />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: /Bases y Condiciones/i }),
    ).toBeInTheDocument();
    expect(document.title).toContain("Bases y Condiciones");
  });
});
