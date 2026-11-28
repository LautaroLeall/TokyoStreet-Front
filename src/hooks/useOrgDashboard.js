import { useCallback, useEffect, useState } from "react";
import { useOrgMesaAndWinners } from "@/hooks/useOrgMesaAndWinners";
import { useOrgStandsManager } from "@/hooks/useOrgStandsManager";
import {
  getStaffSession,
  loginStaff,
  logoutStaff,
  orgGetDashboard,
  orgListTokens,
  orgRevokeToken,
  orgUpdateSettings,
} from "@/services/staffService";

export { STAND_CATEGORIES } from "@/lib/orgConstants";

export function useOrgDashboard() {
  const [session, setSession] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState("mesa");
  const [dashboard, setDashboard] = useState(null);
  const [loadingDash, setLoadingDash] = useState(false);

  const [updatingSettings, setUpdatingSettings] = useState(false);
  const [prizeCapInput, setPrizeCapInput] = useState("");
  const [settingsMsg, setSettingsMsg] = useState(null);
  const [tokensList, setTokensList] = useState([]);

  const fetchDashboard = useCallback(async () => {
    setLoadingDash(true);
    try {
      const [res, tokRes] = await Promise.all([
        orgGetDashboard(),
        orgListTokens({ limit: 15 }),
      ]);
      if (res.ok) {
        setDashboard(res);
        setPrizeCapInput((prev) =>
          prev ? prev : String(res.prize_cap || 100),
        );
      }
      if (tokRes?.ok) setTokensList(tokRes.tokens || []);
    } finally {
      setLoadingDash(false);
    }
  }, []);

  const standsManager = useOrgStandsManager({ fetchDashboard });
  const mesaAndWinners = useOrgMesaAndWinners({
    dashboard,
    setTab,
    fetchDashboard,
  });

  const { fetchStands, clearSessionPasswords } = standsManager;
  const { fetchWinners } = mesaAndWinners;

  const refreshAllLive = useCallback(async () => {
    await Promise.all([fetchDashboard(), fetchStands(), fetchWinners()]);
  }, [fetchDashboard, fetchStands, fetchWinners]);

  useEffect(() => {
    async function checkAuth() {
      const sess = await getStaffSession();
      if (sess?.user) {
        const dash = await orgGetDashboard();
        if (dash?.ok) {
          setSession(sess);
          setDashboard(dash);
          setPrizeCapInput(String(dash.prize_cap || 100));
          const [tokRes] = await Promise.all([
            orgListTokens({ limit: 15 }),
            fetchStands(),
            fetchWinners(),
          ]);
          if (tokRes?.ok) setTokensList(tokRes.tokens || []);
        }
      }
      setLoadingInitial(false);
    }
    checkAuth();
  }, [fetchStands, fetchWinners]);

  // Sincronización periódica en tiempo real con Supabase (solo con sesión 'org' validada)
  useEffect(() => {
    if (!session || !dashboard?.ok || typeof window === "undefined") {
      return undefined;
    }
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshAllLive();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    const intervalId = window.setInterval(() => {
      fetchDashboard();
      fetchWinners();
      if (tab === "stands") {
        fetchStands();
      }
    }, 3000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(intervalId);
    };
  }, [
    session,
    dashboard?.ok,
    tab,
    refreshAllLive,
    fetchDashboard,
    fetchStands,
    fetchWinners,
  ]);

  useEffect(() => {
    if (session && dashboard?.ok && tab === "stands") {
      fetchStands();
    }
  }, [session, dashboard?.ok, tab, fetchStands]);

  const handleLogin = async (e) => {
    e?.preventDefault?.();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await loginStaff(email, password);
      if (!res.ok) {
        setLoginError(res.message || "Credenciales incorrectas.");
        return;
      }
      const dash = await orgGetDashboard();
      if (dash?.ok) {
        setSession(res.session);
        setDashboard(dash);
        setPrizeCapInput(String(dash.prize_cap || 100));
        const [tokRes] = await Promise.all([
          orgListTokens({ limit: 15 }),
          fetchStands(),
          fetchWinners(),
        ]);
        if (tokRes?.ok) setTokensList(tokRes.tokens || []);
      } else {
        setLoginError(
          "Esta cuenta no tiene permisos de Organización ('org') en staff_roles.",
        );
        await logoutStaff();
        setSession(null);
      }
    } catch (err) {
      setLoginError(err.message || "Error al iniciar sesión.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutStaff();
    setSession(null);
    setDashboard(null);
    clearSessionPasswords();
    setEmail("");
    setPassword("");
  };

  const handleSetGameStatus = async (newStatus) => {
    setUpdatingSettings(true);
    setSettingsMsg(null);
    try {
      const res = await orgUpdateSettings({ gameStatus: newStatus });
      if (res.ok) {
        await fetchDashboard();
        if (newStatus === "open" && res.settings?.game_status === "closed") {
          setSettingsMsg({
            type: "warn",
            text: "El límite de ganadores confirmados ya está completo. Para reabrir el juego, aumentá primero el límite de ganadores.",
          });
        } else {
          setSettingsMsg({
            type: "ok",
            text: `Estado del juego actualizado a ${
              newStatus === "open"
                ? "ABIERTO"
                : newStatus === "paused"
                  ? "PAUSADO"
                  : "CERRADO"
            } y comunicado en tiempo real a todos los stands.`,
          });
        }
      }
    } finally {
      setUpdatingSettings(false);
    }
  };

  const handleSavePrizeCap = async (e, overrideCap = null) => {
    e?.preventDefault?.();
    const num = Number.parseInt(overrideCap ?? prizeCapInput, 10);
    if (Number.isNaN(num) || num < 1) {
      setSettingsMsg({
        type: "warn",
        text: "Ingresá un límite de ganadores válido mayor a 0.",
      });
      return;
    }
    if (overrideCap !== null) setPrizeCapInput(String(num));
    setUpdatingSettings(true);
    setSettingsMsg(null);
    try {
      const res = await orgUpdateSettings({ prizeCap: num });
      if (res.ok) {
        const autoClosed = res.settings?.game_status === "closed";
        setSettingsMsg({
          type: "ok",
          text: autoClosed
            ? `Límite actualizado a ${num} ganadores. Como ya hay ${num} validados, el juego se cerró automáticamente y notificó a los stands.`
            : `Límite de ganadores actualizado a ${num} premios en tiempo real.`,
        });
        await fetchDashboard();
      } else {
        setSettingsMsg({
          type: "warn",
          text: res.message || "No se pudo actualizar el límite.",
        });
      }
    } finally {
      setUpdatingSettings(false);
    }
  };

  const handleRevokeToken = async (tokenId) => {
    const res = await orgRevokeToken(tokenId);
    if (res.ok) await fetchDashboard();
  };

  return {
    session,
    loadingInitial,
    email,
    setEmail,
    password,
    setPassword,
    loginError,
    loggingIn,
    tab,
    setTab,
    dashboard,
    loadingDash,
    updatingSettings,
    prizeCapInput,
    setPrizeCapInput,
    settingsMsg,
    tokensList,
    ...mesaAndWinners,
    ...standsManager,
    fetchDashboard,
    handleLogin,
    handleLogout,
    handleSetGameStatus,
    handleSavePrizeCap,
    handleRevokeToken,
  };
}
