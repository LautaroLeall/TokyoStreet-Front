import { vi } from "vitest";

const {
  rpcMock,
  getSessionMock,
  signInAnonymouslyMock,
  signInWithPasswordMock,
  signOutMock,
  invokeMock,
} = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  getSessionMock: vi.fn(),
  signInAnonymouslyMock: vi.fn(),
  signInWithPasswordMock: vi.fn(),
  signOutMock: vi.fn(),
  invokeMock: vi.fn(),
}));

vi.mock("@/lib/supabaseClient", () => ({
  isSupabaseConfigured: true,
  supabase: {
    rpc: rpcMock,
    auth: {
      getSession: getSessionMock,
      signInAnonymously: signInAnonymouslyMock,
      signInWithPassword: signInWithPasswordMock,
      signOut: signOutMock,
    },
    functions: {
      invoke: invokeMock,
    },
  },
}));

import {
  detectInAppBrowser,
  getMyPassport,
  getPublicStatus,
  redeemQrToken,
  registerParticipant,
} from "@/services/passportService";
import {
  getStaffSession,
  loginStaff,
  logoutStaff,
  orgGetDashboard,
  orgMarkDelivered,
  orgUpsertStand,
  standCreditByCode,
} from "@/services/staffService";

describe("Servicios 100% Supabase (passportService y staffService)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSessionMock.mockResolvedValue({
      data: { session: { user: { id: "anon-uuid-1" } } },
      error: null,
    });
  });

  it("detecta correctamente navegadores embebidos (Instagram / WhatsApp)", () => {
    const originalUa = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Instagram 300.0",
      configurable: true,
    });
    expect(detectInAppBrowser()).toMatchObject({
      isInApp: true,
      appName: "Instagram",
      isIOS: true,
    });
    Object.defineProperty(navigator, "userAgent", {
      value: originalUa,
      configurable: true,
    });
  });

  it("normaliza getMyPassport cuando el usuario aún no está registrado", async () => {
    rpcMock.mockResolvedValueOnce({
      data: { ok: false, error: "not_registered" },
      error: null,
    });

    const res = await getMyPassport();
    expect(res.ok).toBe(true);
    expect(res.registered).toBe(false);
    expect(res.stamps).toEqual([]);
    expect(res.progress.count).toBe(0);
    expect(res.is_mock).toBeUndefined();
  });

  it("valida datos en cliente antes de llamar a register_participant en Supabase", async () => {
    const bad = await registerParticipant({
      fullName: "SoloNombre",
      dni: "123",
      whatsapp: "000",
    });
    expect(bad.ok).toBe(false);
    expect(bad.error).toBe("invalid_name");
    expect(rpcMock).not.toHaveBeenCalled();

    rpcMock
      .mockResolvedValueOnce({ data: { ok: true }, error: null })
      .mockResolvedValueOnce({
        data: {
          ok: true,
          participant: {
            id: "p-1",
            full_name: "Sofía Morales",
            dni_masked: "***3904",
          },
          stamps: [],
          progress: {
            count: 0,
            target: 15,
            is_complete: false,
            is_winner: false,
          },
        },
        error: null,
      });

    const good = await registerParticipant({
      fullName: "Sofía Morales",
      dni: "41823904",
      whatsapp: "381 555-1234",
    });
    expect(good.ok).toBe(true);
    expect(good.participant.full_name).toBe("Sofía Morales");
    expect(good.progress.count).toBe(0);
    expect(rpcMock).toHaveBeenCalledWith("register_participant", {
      p_full_name: "Sofía Morales",
      p_dni: "41823904",
      p_whatsapp: "3815551234",
      p_accepted_version: "v1",
      p_marketing_opt_in: false,
    });
  });

  it("canjea QR llamando a redeem_qr y normaliza el ticket ganador real", async () => {
    rpcMock.mockResolvedValueOnce({
      data: {
        ok: true,
        stamp_count: 15,
        target: 15,
        completed: true,
        prize_status: "won",
        ticket: { ticket_code: "TS-ABCD-1234", position: 1, status: "pending" },
        stand: { id: 12, number: 12, name: "Kitsune Store" },
      },
      error: null,
    });

    const res = await redeemQrToken("tok_real_123");
    expect(res.ok).toBe(true);
    expect(res.is_winner).toBe(true);
    expect(res.winner.ticket_code).toBe("TS-ABCD-1234");
    expect(res.stamp.stand_name).toBe("Kitsune Store");
  });

  it("consulta getPublicStatus directo desde Supabase", async () => {
    rpcMock.mockResolvedValueOnce({
      data: {
        ok: true,
        game_status: "paused",
        prize_cap: 50,
        winners_confirmed: 0,
      },
      error: null,
    });
    const res = await getPublicStatus();
    expect(res.ok).toBe(true);
    expect(res.prize_cap).toBe(50);
  });

  it("autentica staff con Supabase Auth y valida PIN antes de llamar a stand_credit_by_code", async () => {
    signInWithPasswordMock.mockResolvedValueOnce({
      data: {
        session: { user: { id: "org-1", email: "org@tokyostreet.com.ar" } },
        user: { id: "org-1", email: "org@tokyostreet.com.ar" },
      },
      error: null,
    });

    const login = await loginStaff("org@tokyostreet.com.ar", "Secret123!");
    expect(login.ok).toBe(true);

    const badPin = await standCreditByCode("111111");
    expect(badPin.ok).toBe(false);
    expect(rpcMock).not.toHaveBeenCalled();

    rpcMock.mockResolvedValueOnce({
      data: { ok: true, stamp_count: 4, target: 15 },
      error: null,
    });
    const okPin = await standCreditByCode("482915");
    expect(okPin.ok).toBe(true);
    expect(okPin.progress.count).toBe(4);
  });

  it("guarda stand en DB y sincroniza contraseña vía Edge Function admin-create-stand-users (y genera clave por defecto si está vacía)", async () => {
    getSessionMock.mockResolvedValue({
      data: { session: { access_token: "jwt-org-123", user: { id: "org-1" } } },
      error: null,
    });

    rpcMock.mockResolvedValueOnce({
      data: { ok: true, stand: { id: 1, number: 1, name: "Kitsune Store" } },
      error: null,
    });
    invokeMock.mockResolvedValueOnce({
      data: {
        ok: true,
        count: 1,
        credentials: [{ stand_number: 1, password: "ClaveSegura99" }],
      },
      error: null,
    });

    const res = await orgUpsertStand({
      number: 1,
      name: "Kitsune Store",
      category: "Manga",
      status: "active",
      accessPassword: "ClaveSegura99",
    });

    expect(res.ok).toBe(true);
    expect(res.auth_provisioned).toBe(true);
    expect(res.provisioned_password).toBe("ClaveSegura99");
    expect(invokeMock).toHaveBeenCalledWith("admin-create-stand-users", {
      body: {
        action: "provision_batch",
        stand_numbers: [1],
        custom_password: "ClaveSegura99",
        only_active: false,
      },
      headers: { Authorization: "Bearer jwt-org-123" },
    });

    // Stand nuevo sin clave manual -> genera automáticamente TS3-XXXXXX
    rpcMock.mockResolvedValueOnce({
      data: { ok: true, stand: { id: 2, number: 2, name: "Ramen House" } },
      error: null,
    });
    invokeMock.mockResolvedValueOnce({
      data: {
        ok: true,
        count: 1,
        credentials: [{ stand_number: 2, password: "TS3-AUTO99" }],
      },
      error: null,
    });
    const autoRes = await orgUpsertStand({
      number: 2,
      name: "Ramen House",
      category: "Gastronomía",
      status: "active",
      accessPassword: "",
    });
    expect(autoRes.ok).toBe(true);
    expect(autoRes.auth_provisioned).toBe(true);
    expect(autoRes.provisioned_password).toMatch(/^TS3-/);
  });

  it("getStaffSession ignora sesiones anónimas del pasaporte y solo acepta staff con email", async () => {
    getSessionMock.mockResolvedValueOnce({
      data: {
        session: { user: { id: "anon-1", is_anonymous: true, email: "" } },
      },
    });
    expect(await getStaffSession()).toBeNull();

    getSessionMock.mockResolvedValueOnce({
      data: {
        session: {
          user: {
            id: "org-1",
            is_anonymous: false,
            email: "org@tokyostreet.com.ar",
          },
        },
      },
    });
    const staffSess = await getStaffSession();
    expect(staffSess?.user?.email).toBe("org@tokyostreet.com.ar");

    signOutMock.mockResolvedValueOnce({ error: null });
    const logoutRes = await logoutStaff();
    expect(logoutRes.ok).toBe(true);
    expect(signOutMock).toHaveBeenCalledWith({ scope: "local" });
  });

  it("consulta dashboard real y marca entrega de premio con cierre automático", async () => {
    rpcMock.mockResolvedValueOnce({
      data: {
        ok: true,
        total_stands: 0,
        participants: 0,
        analytics: { total_visits: 12 },
      },
      error: null,
    });
    const dash = await orgGetDashboard();
    expect(dash.total_stands).toBe(0);
    expect(dash.analytics.total_visits).toBe(12);

    rpcMock.mockResolvedValueOnce({
      data: {
        ok: true,
        auto_closed: true,
        game_status: "closed",
        winners_confirmed: 50,
        prize_cap: 50,
      },
      error: null,
    });
    const del = await orgMarkDelivered("TS-ABCD-1234");
    expect(del.ok).toBe(true);
    expect(del.auto_closed).toBe(true);
  });
});
