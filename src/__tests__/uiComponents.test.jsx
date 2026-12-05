import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { ValidatedField } from "@/components/ui/ValidatedField";
import { OrgControlTab } from "@/features/org/components/OrgControlTab";
import { OrgLoginView } from "@/features/org/components/OrgLoginView";
import { OrgStandsTab } from "@/features/org/components/OrgStandsTab";
import { formatStandAccessMessage } from "@/lib/standAccessClipboard";
import { PassportLiveBookTab } from "@/features/passport/components/PassportLiveBookTab";
import { WinnerTicketModal } from "@/features/passport/components/WinnerTicketModal";
import {
  StandLoginView,
  StandQrStage,
} from "@/features/stand/components/StandCounterViews";
import NotFoundPage from "@/features/misc/NotFoundPage";

describe("Tests de UI y Accesibilidad — Tokyo Street", () => {
  it("ValidatedField renderiza input directo, validación de error y estado válido", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <ValidatedField
        id="dni-test"
        label="DNI"
        value=""
        onChange={onChange}
        placeholder="41823904"
        touched
        error="Ingresá tu número de DNI."
        required
      />,
    );

    const input = screen.getByLabelText(/DNI/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Ingresá tu número de DNI.")).toBeInTheDocument();

    await user.type(input, "41823904");
    expect(onChange).toHaveBeenCalled();

    rerender(
      <ValidatedField
        id="dni-test"
        label="DNI"
        value="41823904"
        onChange={onChange}
        touched
        error=""
        isValid
        required
      />,
    );
    expect(screen.getByLabelText(/DNI/i)).toHaveAttribute(
      "aria-invalid",
      "false",
    );
  });

  it("StandLoginView y StandQrStage no muestran botones demo y respetan bloqueo por cupo/pausa", () => {
    render(
      <MemoryRouter>
        <StandLoginView
          email=""
          setEmail={vi.fn()}
          password=""
          setPassword={vi.fn()}
          loginError=""
          loggingIn={false}
          onLogin={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Panel de Stand/i)).toBeInTheDocument();
    expect(screen.queryByText(/Prueba rápida/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/#1 Manga/i)).not.toBeInTheDocument();

    const { rerender } = render(
      <StandQrStage
        qrToken="tok-real-123"
        qrUrl="https://tokyo-street-3va.vercel.app/s/tok-real-123"
        secondsLeft={60}
        generatingQr={false}
        qrError=""
        qrUsedFlash={false}
        gameStatus="open"
        capReached={false}
        winnersConfirmed={3}
        prizeCap={50}
        standStatus="active"
        onGenerateQr={vi.fn()}
      />,
    );
    expect(screen.getByText("60s")).toBeInTheDocument();
    expect(screen.queryByText(/Simular escaneo/i)).not.toBeInTheDocument();

    rerender(
      <StandQrStage
        qrToken=""
        qrUrl=""
        secondsLeft={0}
        generatingQr={false}
        qrError=""
        qrUsedFlash={false}
        gameStatus="closed"
        capReached
        winnersConfirmed={50}
        prizeCap={50}
        standStatus="active"
        onGenerateQr={vi.fn()}
      />,
    );
    expect(screen.getByText(/Cupo de Ganadores Completo/i)).toBeInTheDocument();
    expect(
      screen.getByText(/50 \/ 50 premios entregados/i),
    ).toBeInTheDocument();
  });

  it("OrgLoginView, OrgStandsTab y OrgControlTab no tienen modo prueba y muestran 0 stands + visitas reales", () => {
    render(
      <MemoryRouter>
        <OrgLoginView
          email=""
          setEmail={vi.fn()}
          password=""
          setPassword={vi.fn()}
          loginError=""
          loggingIn={false}
          onLogin={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.queryByText(/Modo prueba/i)).not.toBeInTheDocument();

    const { rerender: rerenderStands } = render(
      <OrgStandsTab
        standsList={[]}
        standSearch=""
        setStandSearch={vi.fn()}
        categoryFilter="Todos"
        setCategoryFilter={vi.fn()}
        standStatusFilter="all"
        setStandStatusFilter={vi.fn()}
        standPageSize={10}
        setStandPageSize={vi.fn()}
        setStandPage={vi.fn()}
        updatingStandId={null}
        standTool={null}
        setStandTool={vi.fn()}
        standForm={{}}
        setStandForm={vi.fn()}
        savingStand={false}
        csvText=""
        setCsvText={vi.fn()}
        importingCsv={false}
        provisioningUsers={false}
        exportableCredentials={[]}
        sessionPasswords={{}}
        standToolNotice={null}
        setStandToolNotice={vi.fn()}
        filteredStands={[]}
        paginatedStands={[]}
        totalStandPages={1}
        safeStandPage={1}
        standStartIndex={0}
        standEndIndex={0}
        onToggleStand={vi.fn()}
        onSaveStand={vi.fn()}
        onImportCsv={vi.fn()}
        onOpenExportPanel={vi.fn()}
        onDownloadCredentialsExcel={vi.fn()}
        onDownloadCredentialsTxt={vi.fn()}
        onCopyAllCredentials={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/Todavía no hay stands cargados en la base de datos/i),
    ).toBeInTheDocument();
    expect(screen.getByText("0 stands")).toBeInTheDocument();

    const sampleStand = {
      id: 1,
      number: 1,
      name: "MOOGALACTICO",
      category: "General",
      status: "active",
      stamps_count: 0,
    };
    rerenderStands(
      <OrgStandsTab
        standsList={[sampleStand]}
        standSearch=""
        setStandSearch={vi.fn()}
        categoryFilter="Todos"
        setCategoryFilter={vi.fn()}
        standStatusFilter="all"
        setStandStatusFilter={vi.fn()}
        standPageSize={10}
        setStandPageSize={vi.fn()}
        setStandPage={vi.fn()}
        updatingStandId={null}
        standTool={null}
        setStandTool={vi.fn()}
        standForm={{}}
        setStandForm={vi.fn()}
        savingStand={false}
        csvText=""
        setCsvText={vi.fn()}
        importingCsv={false}
        provisioningUsers={false}
        exportableCredentials={[]}
        sessionPasswords={{}}
        standToolNotice={null}
        setStandToolNotice={vi.fn()}
        filteredStands={[sampleStand]}
        paginatedStands={[sampleStand]}
        totalStandPages={1}
        safeStandPage={1}
        standStartIndex={0}
        standEndIndex={1}
        onToggleStand={vi.fn()}
        onSaveStand={vi.fn()}
        onImportCsv={vi.fn()}
        onOpenExportPanel={vi.fn()}
        onDownloadCredentialsExcel={vi.fn()}
        onDownloadCredentialsTxt={vi.fn()}
        onCopyAllCredentials={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Exportar \(1\)/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Acceso/i }),
    ).not.toBeInTheDocument();

    render(
      <OrgControlTab
        dashboard={{
          game_status: "paused",
          prize_cap: 50,
          tickets_delivered: 0,
          participants: 0,
          stamps: 0,
          tokens: { generated: 0 },
          analytics: {
            total_visits: 42,
            unique_visitors: 19,
            by_source: { instagram: 20, whatsapp: 15, share: 3, direct: 4 },
            by_section: {
              home: 25,
              entradas: 8,
              concursos: 5,
              stands: 2,
              pasaporte: 2,
              panel_stand: 0,
              panel_org: 0,
            },
          },
        }}
        updatingSettings={false}
        prizeCapInput="50"
        setPrizeCapInput={vi.fn()}
        settingsMsg={null}
        tokensList={[]}
        onSetGameStatus={vi.fn()}
        onSavePrizeCap={vi.fn()}
        onRevokeToken={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/Ingresos a la Web \(Tiempo Real\)/i),
    ).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("Link IG")).toBeInTheDocument();
    expect(screen.getByText("Link WP")).toBeInTheDocument();
  });

  it("PassportLiveBookTab y WinnerTicketModal operan sin botones demo y permiten inspeccionar sellos", async () => {
    const user = userEvent.setup();
    render(
      <PassportLiveBookTab
        passportData={{
          participant: { full_name: "Sofía Morales", dni_masked: "***3904" },
          stamps: [
            {
              stand_id: 1,
              stand_number: 1,
              stand_name: "Kitsune Store",
              stand_category: "Manga",
              method: "qr",
              stamped_at: "2026-12-13T16:30:00.000Z",
            },
          ],
        }}
        stampsCount={1}
        stampsTarget={15}
        realPercent={7}
        isRealWinner={false}
        onOpenCodeModal={vi.fn()}
        onOpenWinnerModal={vi.fn()}
      />,
    );

    expect(screen.getByText(/1 \/ 15 sellos/i)).toBeInTheDocument();
    expect(screen.queryByText(/\+1 Sello Demo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Simular 15\/15/i)).not.toBeInTheDocument();

    const stampBtn = screen.getByRole("button", { name: /Kitsune Store/i });
    await user.click(stampBtn);
    expect(
      screen.getByText(/Stand oficial · Método: Escaneo QR/i),
    ).toBeInTheDocument();

    const { rerender: rerenderTicket } = render(
      <WinnerTicketModal
        open
        onClose={vi.fn()}
        winner={{
          ticket_code: "TS-9A2B-7C4D",
          position: 1,
          status: "pending",
          created_at: "2026-12-13T18:00:00.000Z",
        }}
        participant={{ full_name: "Sofía Morales", dni_masked: "***3904" }}
      />,
    );
    expect(screen.getAllByText("TS-9A2B-7C4D").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Mesa de Organización/i).length).toBeGreaterThan(
      0,
    );

    // Al entregarse en tiempo real, cambia el modal a estado validado y entregado
    rerenderTicket(
      <WinnerTicketModal
        open
        onClose={vi.fn()}
        winner={{
          ticket_code: "TS-9A2B-7C4D",
          position: 1,
          status: "delivered",
          created_at: "2026-12-13T18:00:00.000Z",
          delivered_at: "2026-12-13T18:05:00.000Z",
        }}
        participant={{ full_name: "Sofía Morales", dni_masked: "***3904" }}
      />,
    );
    expect(screen.getByText(/PREMIO ENTREGADO/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Premio validado y entregado en mano/i),
    ).toBeInTheDocument();

    // Si quedó pendiente pero el cupo ya se cerró, avisa en vivo
    rerenderTicket(
      <WinnerTicketModal
        open
        onClose={vi.fn()}
        winner={{
          ticket_code: "TS-9A2B-7C4D",
          position: 3,
          status: "pending",
          created_at: "2026-12-13T18:00:00.000Z",
        }}
        participant={{ full_name: "Sofía Morales", dni_masked: "***3904" }}
        capReached
        gameStatus="closed"
      />,
    );
    expect(screen.getAllByText(/Cupo Agotado/i).length).toBeGreaterThan(0);
  });

  it("PassportLiveBookTab oculta Código PIN si ya completó 15/15 sellos o si se completó el cupo de ganadores", () => {
    const { rerender } = render(
      <PassportLiveBookTab
        passportData={{
          participant: { full_name: "Sofía Morales", dni_masked: "***3904" },
          stamps: Array.from({ length: 15 }, (_, i) => ({
            stand_id: i + 1,
            stand_number: i + 1,
            stand_name: `Stand ${i + 1}`,
          })),
          progress: {
            count: 15,
            target: 15,
            is_complete: true,
            is_winner: true,
          },
          winner: {
            ticket_code: "TS-WIN1-9999",
            position: 1,
            status: "pending",
          },
        }}
        stampsCount={15}
        stampsTarget={15}
        realPercent={100}
        isRealWinner
        gameStatus="open"
        capReached={false}
        winnersConfirmed={0}
        prizeCap={50}
        onOpenCodeModal={vi.fn()}
        onOpenWinnerModal={vi.fn()}
      />,
    );

    expect(screen.getByText("TS-WIN1-9999")).toBeInTheDocument();
    expect(screen.queryByText(/Código PIN/i)).not.toBeInTheDocument();

    rerender(
      <PassportLiveBookTab
        passportData={{
          participant: { full_name: "Mateo Ruiz", dni_masked: "***1122" },
          stamps: [{ stand_id: 1, stand_number: 1, stand_name: "Stand 1" }],
          progress: {
            count: 1,
            target: 15,
            is_complete: false,
            is_winner: false,
          },
        }}
        stampsCount={1}
        stampsTarget={15}
        realPercent={7}
        isRealWinner={false}
        gameStatus="closed"
        capReached
        winnersConfirmed={50}
        prizeCap={50}
        onOpenCodeModal={vi.fn()}
        onOpenWinnerModal={vi.fn()}
      />,
    );

    expect(screen.getByText(/Circuito Finalizado/i)).toBeInTheDocument();
    expect(screen.queryByText(/Código PIN/i)).not.toBeInTheDocument();
  });

  it("TopNavbar y NotFoundPage renderizan navegación limpia y accesible", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <TopNavbar />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: /Concursos/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Entradas/i })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Pasaporte/i }),
    ).toBeInTheDocument();

    render(
      <MemoryRouter initialEntries={["/ruta-inexistente"]}>
        <NotFoundPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Volver al inicio/i)).toBeInTheDocument();
  });

  it("formatStandAccessMessage arma el bloque con correo, enlace y contraseña cuando existe", () => {
    const withPass = formatStandAccessMessage({
      stand: {
        number: 7,
        name: "Kitsune Store",
        access_password: "TS3-ABC123",
      },
      origin: "https://tokyo-street-3va.vercel.app",
    });
    expect(withPass.hasPassword).toBe(true);
    expect(withPass.email).toBe("stand07@tokyostreet.com.ar");
    expect(withPass.message).toContain("• Stand: Kitsune Store");
    expect(withPass.message).not.toContain("Puesto: #7");
    expect(withPass.message).toContain("• Correo: stand07@tokyostreet.com.ar");
    expect(withPass.message).toContain("• Contraseña: TS3-ABC123");
    expect(withPass.notice.type).toBe("ok");

    const withoutPass = formatStandAccessMessage({
      stand: { number: 12, name: "Harajuku Prints" },
      origin: "https://tokyo-street-3va.vercel.app",
    });
    expect(withoutPass.hasPassword).toBe(false);
    expect(withoutPass.message).not.toContain("Contraseña:");
    expect(withoutPass.notice.type).toBe("warn");
  });
});
