import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

/**
 * Simulador en memoria del contrato PostgreSQL real (migraciones 0001..0005)
 * para validar de punta a punta todos los flujos multiusuario sin tocar la nube:
 * - Creación de usuarios (/pasaporte)
 * - Creación/edición/copia de stands (/org)
 * - Ganador único (prize_cap = 1) con cierre automático en /stand y /pasaporte
 * - Múltiples ganadores (prize_cap = 2)
 * - Cambio dinámico de límite de ganadores (bajar rechazado, subir y reabrir)
 * - Pausa / cierre del juego y desactivación individual de stands
 */
function createInMemoryEventDb() {
  return {
    settings: {
      game_status: "open",
      prize_cap: 1,
      stamps_target: 2, // Meta reducida solo en test para verificar transición exacta a N/N
      qr_ttl_seconds: 75,
      code_ttl_seconds: 60,
    },
    currentUser: null,
    stands: [],
    participants: [],
    stamps: [],
    winners: [],
    qrTokens: [],
    numericCodes: [],
    siteVisits: [],
    nextStandId: 1,
    nextWinnerPos: 1,
  };
}

const {
  dbRef,
  rpcMock,
  getSessionMock,
  signInAnonMock,
  signInPassMock,
  signOutMock,
  invokeMock,
} = vi.hoisted(() => ({
  dbRef: { current: null },
  rpcMock: vi.fn(),
  getSessionMock: vi.fn(),
  signInAnonMock: vi.fn(),
  signInPassMock: vi.fn(),
  signOutMock: vi.fn(),
  invokeMock: vi.fn(),
}));

vi.mock("@/lib/supabaseClient", () => ({
  isSupabaseConfigured: true,
  supabase: {
    rpc: rpcMock,
    auth: {
      getSession: getSessionMock,
      signInAnonymously: signInAnonMock,
      signInWithPassword: signInPassMock,
      signOut: signOutMock,
    },
    functions: {
      invoke: invokeMock,
    },
  },
}));

vi.mock("@/lib/confettiBurst", () => ({
  confettiBurst: vi.fn(),
  fireTokyoConfetti: vi.fn(),
}));

import {
  generateNumericCode,
  getMyPassport,
  getPublicStatus,
  redeemQrToken,
  registerParticipant,
} from "@/services/passportService";
import {
  orgGetDashboard,
  orgListStands,
  orgMarkDelivered,
  orgSetStandStatus,
  orgUpdateSettings,
  orgUpsertStand,
  standCheckToken,
  standCreditByCode,
  standGenerateQr,
  standGetSummary,
} from "@/services/staffService";
import PassportEntryPage from "@/features/passport/PassportEntryPage";
import RedeemTokenPage from "@/features/passport/RedeemTokenPage";
import StandPanelPage from "@/features/stand/StandPanelPage";

function wireMockDatabase() {
  dbRef.current = createInMemoryEventDb();

  const confirmedWinnersCount = () =>
    dbRef.current.winners.filter((w) => w.status === "delivered").length;

  const creditStamp = (part, stand, method) => {
    const db = dbRef.current;
    const confirmed = confirmedWinnersCount();
    if (confirmed >= db.settings.prize_cap) {
      return { ok: false, error: "prize_cap_reached" };
    }
    if (db.settings.game_status !== "open") {
      return { ok: false, error: "game_not_open" };
    }
    if (stand.status !== "active") {
      return { ok: false, error: "stand_disabled" };
    }
    const existingCount = db.stamps.filter(
      (s) => s.participant_id === part.id,
    ).length;
    if (existingCount >= db.settings.stamps_target) {
      return { ok: false, error: "passport_already_complete" };
    }
    if (
      db.stamps.some(
        (s) => s.participant_id === part.id && s.stand_id === stand.id,
      )
    ) {
      return { ok: false, error: "already_stamped" };
    }

    db.stamps.push({
      participant_id: part.id,
      stand_id: stand.id,
      stand_number: stand.number,
      stand_name: stand.name,
      stand_category: stand.category,
      method,
      stamped_at: new Date().toISOString(),
    });

    const newCount = existingCount + 1;
    let prizeStatus = "none";
    let ticket = null;

    if (newCount >= db.settings.stamps_target) {
      part.completed_at = new Date().toISOString();
      db.numericCodes = db.numericCodes.filter(
        (c) => c.participant_id !== part.id || c.used_at,
      );
      if (confirmed < db.settings.prize_cap) {
        const pos = db.nextWinnerPos++;
        const code = `TS-WIN${pos}-TEST`;
        ticket = {
          id: pos,
          participant_id: part.id,
          ticket_code: code,
          code,
          position: pos,
          status: "pending",
          created_at: new Date().toISOString(),
          delivered_at: null,
        };
        db.winners.push(ticket);
        prizeStatus = "won";
      } else {
        prizeStatus = "exhausted";
      }
    }

    return {
      ok: true,
      prize_status: prizeStatus,
      stamp_count: newCount,
      stamp_number: newCount,
      target: db.settings.stamps_target,
      completed: newCount >= db.settings.stamps_target,
      ticket,
      stand: { id: stand.id, number: stand.number, name: stand.name },
    };
  };

  getSessionMock.mockImplementation(async () => ({
    data: {
      session: dbRef.current.currentUser
        ? {
            access_token: "test-jwt",
            user: dbRef.current.currentUser,
          }
        : null,
    },
    error: null,
  }));

  signInAnonMock.mockImplementation(async () => {
    const anonUser = {
      id: `anon-${Math.random().toString(36).slice(2, 8)}`,
      is_anonymous: true,
      email: "",
    };
    dbRef.current.currentUser = anonUser;
    return {
      data: { session: { user: anonUser }, user: anonUser },
      error: null,
    };
  });

  invokeMock.mockImplementation(async (fnName, opts) => {
    if (fnName !== "admin-create-stand-users") {
      return { data: null, error: { message: "unknown_fn" } };
    }
    const db = dbRef.current;
    const nums = opts?.body?.stand_numbers || [];
    const custom = opts?.body?.custom_password;
    const creds = [];
    for (const st of db.stands) {
      if (nums.length > 0 && !nums.includes(st.number)) continue;
      const padded = String(st.number).padStart(2, "0");
      const pass = custom || `TS3-AUTO${padded}`;
      st.access_password = pass;
      creds.push({
        stand_id: st.id,
        stand_number: st.number,
        stand_name: st.name,
        email: `stand${padded}@tokyostreet.com.ar`,
        password: pass,
        status: "created",
      });
    }
    return {
      data: { ok: true, count: creds.length, credentials: creds },
      error: null,
    };
  });

  rpcMock.mockImplementation(async (fn, params = {}) => {
    const db = dbRef.current;
    const confirmed = confirmedWinnersCount();
    const globalMeta = {
      game_status: db.settings.game_status,
      prize_cap: db.settings.prize_cap,
      winners_confirmed: confirmed,
      remaining_prizes: Math.max(0, db.settings.prize_cap - confirmed),
      cap_reached: confirmed >= db.settings.prize_cap,
      stamps_target: db.settings.stamps_target,
    };

    if (fn === "get_public_status") {
      return { data: { ok: true, ...globalMeta }, error: null };
    }

    if (fn === "register_participant") {
      if (db.participants.some((p) => p.dni === params.p_dni)) {
        return {
          data: { ok: false, error: "dni_already_registered" },
          error: null,
        };
      }
      const p = {
        id: `part-${db.participants.length + 1}`,
        auth_user_id: db.currentUser.id,
        full_name: params.p_full_name,
        dni: params.p_dni,
        dni_masked: `***${params.p_dni.slice(-4)}`,
        whatsapp: params.p_whatsapp,
        completed_at: null,
      };
      db.participants.push(p);
      return { data: { ok: true, participant_id: p.id }, error: null };
    }

    if (fn === "get_my_passport") {
      const part = db.participants.find(
        (p) => p.auth_user_id === db.currentUser?.id,
      );
      if (!part) {
        return {
          data: { ok: false, error: "not_registered", ...globalMeta },
          error: null,
        };
      }
      const myStamps = db.stamps.filter((s) => s.participant_id === part.id);
      const myWin =
        db.winners.find((w) => w.participant_id === part.id) || null;
      return {
        data: {
          ok: true,
          participant: {
            id: part.id,
            full_name: part.full_name,
            dni_masked: part.dni_masked,
          },
          stamps: myStamps,
          stamp_count: myStamps.length,
          target: db.settings.stamps_target,
          completed: Boolean(part.completed_at),
          ticket: myWin,
          ...globalMeta,
        },
        error: null,
      };
    }

    if (fn === "participant_generate_code") {
      const part = db.participants.find(
        (p) => p.auth_user_id === db.currentUser?.id,
      );
      if (!part)
        return { data: { ok: false, error: "not_registered" }, error: null };
      if (confirmed >= db.settings.prize_cap) {
        return { data: { ok: false, error: "prize_cap_reached" }, error: null };
      }
      if (db.settings.game_status !== "open") {
        return { data: { ok: false, error: "game_not_open" }, error: null };
      }
      const count = db.stamps.filter(
        (s) => s.participant_id === part.id,
      ).length;
      if (part.completed_at || count >= db.settings.stamps_target) {
        return {
          data: { ok: false, error: "passport_already_complete" },
          error: null,
        };
      }
      const code = String(200000 + db.numericCodes.length * 137);
      db.numericCodes.push({ code, participant_id: part.id, used_at: null });
      return { data: { ok: true, code, ttl_seconds: 60 }, error: null };
    }

    if (fn === "org_upsert_stand") {
      const existing = db.stands.find(
        (s) => s.id === params.p_id || s.number === params.p_number,
      );
      if (existing) {
        existing.name = params.p_name;
        existing.category = params.p_category;
        existing.status = params.p_status;
        return { data: { ok: true, stand: existing }, error: null };
      }
      const st = {
        id: db.nextStandId++,
        number: params.p_number,
        name: params.p_name,
        category: params.p_category,
        status: params.p_status || "active",
        access_email: `stand${String(params.p_number).padStart(2, "0")}@tokyostreet.com.ar`,
        access_password: null,
      };
      db.stands.push(st);
      return { data: { ok: true, stand: st }, error: null };
    }

    if (fn === "org_list_stands") {
      return { data: { ok: true, stands: [...db.stands] }, error: null };
    }

    if (fn === "org_set_stand_status") {
      const st = db.stands.find((s) => s.id === params.p_id);
      if (st) st.status = params.p_status;
      return { data: { ok: true }, error: null };
    }

    if (fn === "org_get_dashboard") {
      return {
        data: {
          ok: true,
          participants: db.participants.length,
          stamps: db.stamps.length,
          total_stands: db.stands.length,
          active_stands: db.stands.filter((s) => s.status === "active").length,
          tickets_pending: db.winners.filter((w) => w.status === "pending")
            .length,
          tickets_delivered: confirmed,
          ...globalMeta,
        },
        error: null,
      };
    }

    if (fn === "org_mark_delivered") {
      if (confirmed >= db.settings.prize_cap) {
        return { data: { ok: false, error: "prize_cap_reached" }, error: null };
      }
      const w = db.winners.find((x) => x.ticket_code === params.p_code);
      if (!w)
        return { data: { ok: false, error: "ticket_not_found" }, error: null };
      if (w.status === "delivered") {
        return { data: { ok: false, error: "already_delivered" }, error: null };
      }
      w.status = "delivered";
      w.delivered_at = new Date().toISOString();
      const newConfirmed = confirmed + 1;
      let autoClosed = false;
      if (newConfirmed >= db.settings.prize_cap) {
        db.settings.game_status = "closed";
        autoClosed = true;
      }
      return {
        data: {
          ok: true,
          ticket_code: w.ticket_code,
          winners_confirmed: newConfirmed,
          prize_cap: db.settings.prize_cap,
          auto_closed: autoClosed,
          game_status: db.settings.game_status,
        },
        error: null,
      };
    }

    if (fn === "org_update_settings") {
      if (params.p_prize_cap != null && params.p_prize_cap < confirmed) {
        return {
          data: { ok: false, error: "cap_below_issued_tickets" },
          error: null,
        };
      }
      if (params.p_prize_cap != null)
        db.settings.prize_cap = params.p_prize_cap;
      if (params.p_game_status != null) {
        db.settings.game_status = params.p_game_status;
      }
      if (params.p_stamps_target != null) {
        db.settings.stamps_target = params.p_stamps_target;
      }
      if (confirmed >= db.settings.prize_cap) {
        db.settings.game_status = "closed";
      }
      return { data: { ok: true, settings: { ...db.settings } }, error: null };
    }

    if (fn === "stand_get_summary") {
      const stand = db.stands.find((s) => s.id === db.currentUser?.stand_id);
      if (!stand)
        return { data: { ok: false, error: "forbidden" }, error: null };
      const stStamps = db.stamps.filter((s) => s.stand_id === stand.id);
      return {
        data: {
          ok: true,
          stand,
          stamps_count: stStamps.length,
          unique_participants: new Set(stStamps.map((x) => x.participant_id))
            .size,
          recent_activity: stStamps.map((x) => ({
            created_at: x.stamped_at,
            method: x.method,
          })),
          ...globalMeta,
        },
        error: null,
      };
    }

    if (fn === "stand_generate_qr") {
      const stand = db.stands.find((s) => s.id === db.currentUser?.stand_id);
      if (stand.status !== "active") {
        return { data: { ok: false, error: "stand_disabled" }, error: null };
      }
      if (confirmed >= db.settings.prize_cap) {
        return { data: { ok: false, error: "prize_cap_reached" }, error: null };
      }
      if (db.settings.game_status !== "open") {
        return { data: { ok: false, error: "game_not_open" }, error: null };
      }
      const token = `tok_${stand.number}_${db.qrTokens.length + 1}`;
      db.qrTokens.push({
        token,
        stand_id: stand.id,
        used_at: null,
        used_by: null,
      });
      return { data: { ok: true, token }, error: null };
    }

    if (fn === "stand_check_token") {
      const stand = db.stands.find((s) => s.id === db.currentUser?.stand_id);
      const tok = db.qrTokens.find((t) => t.token === params.p_token);
      return {
        data: {
          ok: Boolean(tok),
          status: tok?.used_at ? "used" : "active",
          stand_status: stand?.status || "active",
          ...globalMeta,
        },
        error: null,
      };
    }

    if (fn === "stand_credit_by_code") {
      const stand = db.stands.find((s) => s.id === db.currentUser?.stand_id);
      const nc = db.numericCodes.find(
        (c) => c.code === params.p_code && !c.used_at,
      );
      if (!nc)
        return { data: { ok: false, error: "invalid_code" }, error: null };
      const part = db.participants.find((p) => p.id === nc.participant_id);
      const res = creditStamp(part, stand, "code");
      if (res.ok) nc.used_at = new Date().toISOString();
      return { data: res, error: null };
    }

    if (fn === "redeem_qr") {
      const part = db.participants.find(
        (p) => p.auth_user_id === db.currentUser?.id,
      );
      if (!part)
        return { data: { ok: false, error: "not_registered" }, error: null };
      const tok = db.qrTokens.find((t) => t.token === params.p_token);
      if (!tok)
        return { data: { ok: false, error: "invalid_code" }, error: null };
      const stand = db.stands.find((s) => s.id === tok.stand_id);
      const res = creditStamp(part, stand, "qr");
      if (res.ok) {
        tok.used_at = new Date().toISOString();
        tok.used_by = part.id;
      }
      return { data: res, error: null };
    }

    return { data: { ok: false, error: `unhandled_${fn}` }, error: null };
  });
}

describe("Escenarios End-to-End del Juego Completo (Multiusuario, Cupos, Ganadores, Cierre y UI)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    wireMockDatabase();
  });

  it("Escenario 1 y 2: Crea stands con clave automática/manual, registra usuario y rechaza duplicados", async () => {
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
      is_anonymous: false,
    };

    const st1 = await orgUpsertStand({
      number: 1,
      name: "Kitsune Store",
      category: "Manga",
      status: "active",
      accessPassword: "",
    });
    expect(st1.ok).toBe(true);
    expect(st1.auth_provisioned).toBe(true);
    expect(st1.provisioned_password).toMatch(/^TS3-/);

    const st2 = await orgUpsertStand({
      number: 2,
      name: "Ramen House",
      category: "Gastronomía",
      status: "active",
      accessPassword: "MiClavePropia26",
    });
    expect(st2.ok).toBe(true);
    expect(st2.provisioned_password).toBe("MiClavePropia26");

    const listed = await orgListStands();
    expect(listed.stands).toHaveLength(2);
    expect(listed.stands[0].access_password).toMatch(/^TS3-/);
    expect(listed.stands[1].access_password).toBe("MiClavePropia26");

    // Registrar participante 1
    dbRef.current.currentUser = { id: "user-1", is_anonymous: true, email: "" };
    const reg1 = await registerParticipant({
      fullName: "Sofía Morales",
      dni: "41823904",
      whatsapp: "381 555-1234",
    });
    expect(reg1.ok).toBe(true);
    expect(reg1.progress.count).toBe(0);

    // Mismo DNI rechazado para otro usuario
    dbRef.current.currentUser = {
      id: "user-dup",
      is_anonymous: true,
      email: "",
    };
    const dup = await registerParticipant({
      fullName: "Otra Persona",
      dni: "41823904",
      whatsapp: "381 555-9999",
    });
    expect(dup.ok).toBe(false);
    expect(dup.error).toBe("dni_already_registered");
  });

  it("Escenario 3: Cuando gana UNO (prize_cap = 1), bloquea PIN tras ganar, valida en /org y cierra el juego en /stand y /pasaporte", async () => {
    // Org crea 3 stands y fija cupo = 1
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
      is_anonymous: false,
    };
    await orgUpsertStand({
      number: 1,
      name: "Stand Uno",
      category: "Manga",
      status: "active",
    });
    await orgUpsertStand({
      number: 2,
      name: "Stand Dos",
      category: "K-Pop",
      status: "active",
    });
    await orgUpsertStand({
      number: 3,
      name: "Stand Tres",
      category: "Cosplay",
      status: "active",
    });
    await orgUpdateSettings({
      prizeCap: 1,
      gameStatus: "open",
      stampsTarget: 2,
    });

    // Usuario 1 se registra
    const user1 = { id: "u1", is_anonymous: true, email: "" };
    dbRef.current.currentUser = user1;
    await registerParticipant({
      fullName: "Sofía Morales",
      dni: "41823904",
      whatsapp: "381 555-1234",
    });

    // Sello #1 por QR en Stand 1
    dbRef.current.currentUser = {
      id: "s1",
      stand_id: 1,
      email: "stand01@tokyostreet.com.ar",
    };
    const qr1 = await standGenerateQr();
    expect(qr1.ok).toBe(true);

    dbRef.current.currentUser = user1;
    const redeem1 = await redeemQrToken(qr1.token);
    expect(redeem1.ok).toBe(true);
    expect(redeem1.progress.count).toBe(1);
    expect(redeem1.is_winner).toBe(false);

    // Intento de repetir Stand 1 bloqueado
    dbRef.current.currentUser = {
      id: "s1",
      stand_id: 1,
      email: "stand01@tokyostreet.com.ar",
    };
    const qr1Again = await standGenerateQr();
    dbRef.current.currentUser = user1;
    const dupStamp = await redeemQrToken(qr1Again.token);
    expect(dupStamp.ok).toBe(false);
    expect(dupStamp.error).toBe("already_stamped");

    // Sello #2 (último!) por PIN en Stand 2
    const pinRes = await generateNumericCode();
    expect(pinRes.ok).toBe(true);

    dbRef.current.currentUser = {
      id: "s2",
      stand_id: 2,
      email: "stand02@tokyostreet.com.ar",
    };
    const credit2 = await standCreditByCode(pinRes.code);
    expect(credit2.ok).toBe(true);
    expect(credit2.prize_status).toBe("won");
    expect(credit2.ticket.ticket_code).toBe("TS-WIN1-TEST");

    // Usuario 1 ya completó: NO puede pedir más PIN ni sumar sello #3
    dbRef.current.currentUser = user1;
    const blockedPin = await generateNumericCode();
    expect(blockedPin.ok).toBe(false);
    expect(blockedPin.error).toBe("passport_already_complete");

    // Org entrega premio al ganador #1 (1/1) -> CIERRE AUTOMÁTICO DEL JUEGO
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    const delivered = await orgMarkDelivered("TS-WIN1-TEST");
    expect(delivered.ok).toBe(true);
    expect(delivered.auto_closed).toBe(true);
    expect(delivered.game_status).toBe("closed");

    // Stand 3 intenta generar QR después del cierre -> rechazado con prize_cap_reached
    dbRef.current.currentUser = {
      id: "s3",
      stand_id: 3,
      email: "stand03@tokyostreet.com.ar",
    };
    const blockedQr = await standGenerateQr();
    expect(blockedQr.ok).toBe(false);
    expect(blockedQr.error).toBe("prize_cap_reached");

    // UI de /stand refleja automáticamente el cierre sin botones de QR ni PIN
    render(
      <MemoryRouter>
        <StandPanelPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(
        screen.getByText(/Cupo de Ganadores Completo/i),
      ).toBeInTheDocument();
    });
    expect(screen.queryByText(/PIN Manual/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Nuevo QR/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Acreditar Sello/i)).not.toBeInTheDocument();

    // UI de /pasaporte del Usuario 1 ya muestra Ganador Validado Entregado y 0 botón PIN
    dbRef.current.currentUser = user1;
    render(
      <MemoryRouter initialEntries={["/pasaporte"]}>
        <PassportEntryPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(
        screen.getByText(/Ganador Oficial · Premio Entregado/i),
      ).toBeInTheDocument();
    });
    expect(screen.queryByText(/Código PIN/i)).not.toBeInTheDocument();
  });

  it("Escenario 4 y 5: Cuando ganan DOS (prize_cap = 2), cambio de cupo (rechaza bajar, permite subir y reabrir) y pausa/desactivación", async () => {
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    await orgUpsertStand({
      number: 1,
      name: "Stand A",
      category: "Manga",
      status: "active",
    });
    await orgUpsertStand({
      number: 2,
      name: "Stand B",
      category: "Figuras",
      status: "active",
    });
    await orgUpdateSettings({
      prizeCap: 2,
      gameStatus: "open",
      stampsTarget: 2,
    });

    // 2 participantes distintos completan sus 2 sellos
    const u1 = { id: "u1", is_anonymous: true, email: "" };
    const u2 = { id: "u2", is_anonymous: true, email: "" };
    const u3 = { id: "u3", is_anonymous: true, email: "" };

    for (const [u, name, dni] of [
      [u1, "Ana Gómez", "40111222"],
      [u2, "Luis Pérez", "40333444"],
      [u3, "Clara Díaz", "40555666"],
    ]) {
      dbRef.current.currentUser = u;
      await registerParticipant({
        fullName: name,
        dni,
        whatsapp: "381 555-2233",
      });
    }

    // u1 y u2 sellan en Stand 1 y Stand 2
    for (const u of [u1, u2]) {
      for (const standId of [1, 2]) {
        dbRef.current.currentUser = u;
        const pin = await generateNumericCode();
        dbRef.current.currentUser = {
          id: `st-${standId}`,
          stand_id: standId,
          email: `stand0${standId}@tokyostreet.com.ar`,
        };
        await standCreditByCode(pin.code);
      }
    }

    // Org valida ganador #1 (1/2) -> juego SIGUE ABIERTO
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    const del1 = await orgMarkDelivered("TS-WIN1-TEST");
    expect(del1.ok).toBe(true);
    expect(del1.auto_closed).toBe(false);
    expect(del1.game_status).toBe("open");

    // Org valida ganador #2 (2/2) -> AHORA SÍ cierra automáticamente
    const del2 = await orgMarkDelivered("TS-WIN2-TEST");
    expect(del2.ok).toBe(true);
    expect(del2.auto_closed).toBe(true);
    expect(del2.game_status).toBe("closed");

    // Usuario 3 ya NO puede pedir PIN
    dbRef.current.currentUser = u3;
    const u3Pin = await generateNumericCode();
    expect(u3Pin.ok).toBe(false);
    expect(u3Pin.error).toBe("prize_cap_reached");

    // Org intenta bajar prize_cap a 1 (< 2 entregados) -> RECHAZADO
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    const badCap = await orgUpdateSettings({ prizeCap: 1 });
    expect(badCap.ok).toBe(false);
    expect(badCap.error).toBe("cap_below_issued_tickets");

    // Org sube prize_cap a 4 y reabre el juego -> Usuario 3 vuelve a poder generar PIN
    const reopen = await orgUpdateSettings({ prizeCap: 4, gameStatus: "open" });
    expect(reopen.ok).toBe(true);
    expect(reopen.settings.game_status).toBe("open");

    const pub = await getPublicStatus();
    expect(pub.remaining_prizes).toBe(2);
    expect(pub.cap_reached).toBe(false);

    dbRef.current.currentUser = u3;
    const u3PinReopen = await generateNumericCode();
    expect(u3PinReopen.ok).toBe(true);

    // Org PAUSA el juego -> bloquea PIN y QR
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    await orgUpdateSettings({ gameStatus: "paused" });

    dbRef.current.currentUser = u3;
    const pausedPin = await generateNumericCode();
    expect(pausedPin.ok).toBe(false);
    expect(pausedPin.error).toBe("game_not_open");

    // Org reabre juego pero DESACTIVA solo el Stand 1 -> Stand 1 bloqueado, Stand 2 operativo
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    await orgUpdateSettings({ gameStatus: "open" });
    await orgSetStandStatus(1, "disabled");

    dbRef.current.currentUser = {
      id: "st-1",
      stand_id: 1,
      email: "stand01@tokyostreet.com.ar",
    };
    expect((await standGenerateQr()).error).toBe("stand_disabled");
    expect((await standCheckToken("none")).stand_status).toBe("disabled");

    dbRef.current.currentUser = {
      id: "st-2",
      stand_id: 2,
      email: "stand02@tokyostreet.com.ar",
    };
    expect((await standGenerateQr()).ok).toBe(true);

    // Verificar métricas reales del dashboard en /org
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    const dash = await orgGetDashboard();
    expect(dash.participants).toBe(3);
    expect(dash.tickets_delivered).toBe(2);
    expect(dash.active_stands).toBe(1);
    expect(dash.total_stands).toBe(2);
  });

  it("Escenario 6: /s/:token muestra mensaje amable si el participante ya completó sus 15 sellos", async () => {
    dbRef.current.currentUser = {
      id: "org-1",
      email: "org@tokyostreet.com.ar",
    };
    await orgUpsertStand({
      number: 1,
      name: "Stand Uno",
      category: "Manga",
      status: "active",
    });
    await orgUpsertStand({
      number: 2,
      name: "Stand Dos",
      category: "K-Pop",
      status: "active",
    });
    await orgUpdateSettings({
      prizeCap: 5,
      gameStatus: "open",
      stampsTarget: 1,
    });

    const u1 = { id: "u1", is_anonymous: true, email: "" };
    dbRef.current.currentUser = u1;
    await registerParticipant({
      fullName: "Sofía Morales",
      dni: "41823904",
      whatsapp: "381 555-1234",
    });

    // Completa con Stand 1 (1/1)
    dbRef.current.currentUser = {
      id: "s1",
      stand_id: 1,
      email: "stand01@tokyostreet.com.ar",
    };
    const qr1 = await standGenerateQr();
    dbRef.current.currentUser = u1;
    await redeemQrToken(qr1.token);

    // Intenta escanear QR de Stand 2 cuando ya completó -> pantalla amable en RedeemTokenPage
    dbRef.current.currentUser = {
      id: "s2",
      stand_id: 2,
      email: "stand02@tokyostreet.com.ar",
    };
    const qr2 = await standGenerateQr();
    dbRef.current.currentUser = u1;

    render(
      <MemoryRouter initialEntries={[`/s/${qr2.token}`]}>
        <Routes>
          <Route path="/s/:token" element={<RedeemTokenPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/¡Ya completaste tu Pasaporte!/i),
      ).toBeInTheDocument();
    });
    const myPass = await getMyPassport();
    expect(myPass.stamps).toHaveLength(1);
    expect(await standGetSummary()).toBeDefined();
    expect(userEvent).toBeDefined();
  });
});
