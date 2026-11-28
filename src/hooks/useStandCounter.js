import { useCallback, useEffect, useRef, useState } from "react";
import { confettiBurst } from "@/lib/confettiBurst";
import { normalizeDigits, validateStandPin } from "@/lib/validators";
import {
  getStaffSession,
  loginStaff,
  logoutStaff,
  standCheckToken,
  standCreditByCode,
  standGenerateQr,
  standGetSummary,
} from "@/services/staffService";

export function useStandCounter() {
  const [session, setSession] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [activeTab, setActiveTab] = useState("qr");
  const [kioskMode, setKioskMode] = useState(false);
  const kioskRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [standData, setStandData] = useState(null);
  const [qrToken, setQrToken] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(75);
  const [generatingQr, setGeneratingQr] = useState(false);
  const [qrError, setQrError] = useState("");
  const [qrUsedFlash, setQrUsedFlash] = useState(false);

  const [manualCode, setManualCode] = useState("");
  const [creditingCode, setCreditingCode] = useState(false);
  const [manualNotice, setManualNotice] = useState(null);

  const refreshStandSummary = useCallback(async () => {
    const summary = await standGetSummary();
    if (summary?.ok) {
      setStandData(summary);
      if (
        summary.cap_reached ||
        summary.game_status !== "open" ||
        summary.stand?.status === "disabled"
      ) {
        setQrToken("");
      }
    } else if (
      summary &&
      (summary.error === "42501" ||
        /forbidden|unauthorized|jwt|invalid/i.test(summary.message || ""))
    ) {
      await logoutStaff();
      setSession(null);
      setStandData(null);
      setQrToken("");
      setLoginError(
        "El acceso de este stand fue revocado o expiró. Consultá con Organización.",
      );
    }
    return summary;
  }, []);

  useEffect(() => {
    async function checkAuth() {
      const sess = await getStaffSession();
      if (sess?.user) {
        const summary = await refreshStandSummary();
        if (summary?.ok) {
          setSession(sess);
        }
      }
      setLoadingInitial(false);
    }
    checkAuth();
  }, [refreshStandSummary]);

  const handleGenerateQr = useCallback(async () => {
    setGeneratingQr(true);
    setQrError("");
    setQrUsedFlash(false);
    try {
      const res = await standGenerateQr();
      if (res.ok) {
        setQrToken(res.token);
        setSecondsLeft(75);
      } else {
        setQrToken("");
        await refreshStandSummary();
        let msg = res.message || "Error al generar código QR.";
        if (res.error === "prize_cap_reached") {
          msg =
            "Ya se completó el límite de ganadores confirmados. No es necesario emitir más sellos.";
        } else if (res.error === "stand_disabled") {
          msg =
            "Tu stand figura como pausado o no adherido al juego por la organización.";
        } else if (res.error === "game_not_open") {
          msg = "El juego de pasaporte está en pausa o cerrado.";
        } else if (res.error === "too_fast") {
          msg = "Esperá un instante antes de generar otro QR.";
        }
        setQrError(msg);
      }
    } catch (err) {
      setQrError(err.message || "Error al conectar con el servidor.");
    } finally {
      setGeneratingQr(false);
    }
  }, [refreshStandSummary]);

  const isGameBlocked = Boolean(
    standData &&
    (standData.cap_reached ||
      standData.game_status !== "open" ||
      standData.stand?.status === "disabled"),
  );

  // Si se completó el cupo o se cerró/desactivó el stand mientras estaba en kiosco/PIN, limpiar al instante
  useEffect(() => {
    if (!isGameBlocked) {
      setQrError("");
      return;
    }
    setQrToken("");
    setManualCode("");
    setQrError("");
    setManualNotice(null);
    if (kioskMode) {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setKioskMode(false);
    }
  }, [isGameBlocked, kioskMode]);

  useEffect(() => {
    if (
      session &&
      standData?.ok &&
      !qrToken &&
      !isGameBlocked &&
      !generatingQr
    ) {
      handleGenerateQr();
    }
  }, [
    session,
    standData,
    qrToken,
    isGameBlocked,
    generatingQr,
    handleGenerateQr,
  ]);

  // Actualiza el estado inmediatamente al volver a la pestaña (sincronía en tiempo real con /org)
  useEffect(() => {
    if (!session || !standData?.ok || typeof document === "undefined") {
      return undefined;
    }
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshStandSummary();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [session, standData?.ok, refreshStandSummary]);

  useEffect(() => {
    if (!session || !qrToken || typeof navigator === "undefined")
      return undefined;
    let wakeLockSentinel = null;
    if ("wakeLock" in navigator) {
      navigator.wakeLock
        .request("screen")
        .then((sentinel) => {
          wakeLockSentinel = sentinel;
        })
        .catch(() => {});
    }
    return () => {
      if (wakeLockSentinel) {
        wakeLockSentinel.release().catch(() => {});
      }
    };
  }, [session, qrToken]);

  // Sondeo continuo en tiempo real (cada 2 s: detecta escaneo, revocación de QR, baja de stand, pausa o cierre por cupo)
  useEffect(() => {
    if (!session || !standData?.ok) return undefined;

    const pollId = window.setInterval(async () => {
      if (qrToken && !qrUsedFlash) {
        const res = await standCheckToken(qrToken);
        if (res) {
          setStandData((prev) =>
            prev
              ? {
                  ...prev,
                  stand: prev.stand
                    ? {
                        ...prev.stand,
                        status: res.stand_status ?? prev.stand.status,
                      }
                    : prev.stand,
                  game_status: res.game_status ?? prev.game_status,
                  prize_cap: res.prize_cap ?? prev.prize_cap,
                  winners_confirmed:
                    res.winners_confirmed ?? prev.winners_confirmed,
                  remaining_prizes:
                    res.remaining_prizes ?? prev.remaining_prizes,
                  cap_reached: res.cap_reached ?? prev.cap_reached,
                }
              : prev,
          );
          if (
            res.cap_reached ||
            res.game_status !== "open" ||
            res.stand_status === "disabled"
          ) {
            setQrToken("");
            await refreshStandSummary();
            return;
          }
          if (res.ok && res.status === "used") {
            setQrUsedFlash(true);
            confettiBurst();
            await refreshStandSummary();
            window.setTimeout(() => {
              handleGenerateQr();
            }, 2000);
          } else if (
            res.ok &&
            (res.status === "revoked" || res.status === "expired")
          ) {
            await handleGenerateQr();
          }
        }
      } else {
        await refreshStandSummary();
      }
    }, 2000);

    return () => clearInterval(pollId);
  }, [
    session,
    standData?.ok,
    qrToken,
    qrUsedFlash,
    handleGenerateQr,
    refreshStandSummary,
  ]);

  useEffect(() => {
    if (!session || !qrToken || qrUsedFlash || isGameBlocked) return undefined;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [session, qrToken, qrUsedFlash, isGameBlocked]);

  useEffect(() => {
    if (
      session &&
      qrToken &&
      !qrUsedFlash &&
      !isGameBlocked &&
      !generatingQr &&
      secondsLeft === 0
    ) {
      handleGenerateQr();
    }
  }, [
    session,
    qrToken,
    qrUsedFlash,
    isGameBlocked,
    generatingQr,
    secondsLeft,
    handleGenerateQr,
  ]);

  const toggleKiosk = () => {
    if (!kioskMode) {
      if (kioskRef.current?.requestFullscreen) {
        kioskRef.current.requestFullscreen().catch(() => {});
      }
      setKioskMode(true);
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setKioskMode(false);
    }
  };

  const handleLogin = async (e) => {
    e?.preventDefault?.();
    setLoginError("");
    setLoggingIn(true);

    try {
      const res = await loginStaff(email, password);
      if (!res.ok) {
        setLoginError(
          res.message ||
            "Credenciales incorrectas. Verificá tu correo y contraseña.",
        );
        return;
      }

      const summary = await refreshStandSummary();
      if (summary?.ok) {
        setSession(res.session);
        if (
          !summary.cap_reached &&
          summary.game_status === "open" &&
          summary.stand?.status !== "disabled"
        ) {
          await handleGenerateQr();
        }
      } else {
        setLoginError(
          "Tu cuenta no tiene un puesto de feriante asignado en el sistema.",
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
    setStandData(null);
    setQrToken("");
    setEmail("");
    setPassword("");
  };

  const handleCreditManualCode = async (e) => {
    e.preventDefault();
    setManualNotice(null);
    if (isGameBlocked) {
      setManualNotice({
        type: "warn",
        text: standData?.cap_reached
          ? "El límite de ganadores ya se completó. Ya no es necesario emitir más sellos."
          : "El juego se encuentra en pausa o cerrado por la organización.",
      });
      return;
    }

    const clean = normalizeDigits(manualCode);
    const pinError = validateStandPin(clean);

    if (pinError) {
      setManualNotice({ type: "warn", text: pinError });
      return;
    }

    setCreditingCode(true);
    try {
      const res = await standCreditByCode(clean);
      if (res.ok) {
        confettiBurst();
        const count = res.progress?.count || res.stamp_count || 1;
        const target = res.progress?.target || res.target || 15;
        const isWinner =
          res.prize_status === "won" ||
          Boolean(res.ticket?.code && count >= target);
        const isExhausted = res.prize_status === "exhausted";

        if (isWinner) {
          setManualNotice({
            type: "winner",
            text: `¡COMPLETÓ ${count}/${target} SELLOS! Es posible ganador (${res.ticket?.code || "Ticket emitido"}). Avisale que pase AHORA por Mesa de Organización con su DNI físico.`,
          });
        } else if (isExhausted) {
          setManualNotice({
            type: "ok",
            text: `¡Sello ${count}/${target} acreditado! Completó el recorrido (cupo de premios ya cubierto).`,
          });
        } else {
          setManualNotice({
            type: "ok",
            text: `¡Sello ${count}/${target} acreditado con éxito!`,
          });
        }
        setManualCode("");
        await refreshStandSummary();
      } else {
        let msg = res.message || "No se pudo acreditar el código.";
        if (res.error === "invalid_code" && !res.message) {
          msg =
            "Código incorrecto o inexistente. Pedile al comprador que verifique los 6 números en su pantalla.";
        } else if (res.error === "code_expired") {
          msg =
            "El PIN ya venció (dura 60 segundos). Pedile al comprador que genere uno nuevo.";
        } else if (res.error === "code_already_used") {
          msg =
            "Este PIN ya fue utilizado. Cada código sirve para una única compra.";
        } else if (res.error === "passport_already_complete") {
          msg =
            "Este comprador ya completó todos sus sellos. Pedile que abra su Ticket Ganador en /pasaporte y pase por Mesa de Organización.";
        } else if (res.error === "prize_cap_reached") {
          msg =
            "Ya se completó el cupo de ganadores de esta edición. El juego ha finalizado.";
        } else if (res.error === "game_not_open") {
          msg = "El juego fue pausado o cerrado por la Organización.";
        } else if (res.error === "already_stamped") {
          msg =
            res.message ||
            "Este participante ya tenía el sello acreditado en tu puesto.";
        }
        setManualNotice({ type: "warn", text: msg });
        await refreshStandSummary();
      }
    } catch (err) {
      setManualNotice({
        type: "warn",
        text: err.message || "Error al acreditar código.",
      });
    } finally {
      setCreditingCode(false);
    }
  };

  return {
    session,
    loadingInitial,
    activeTab,
    setActiveTab,
    kioskMode,
    kioskRef,
    email,
    setEmail,
    password,
    setPassword,
    loginError,
    loggingIn,
    standData,
    isGameBlocked,
    qrToken,
    secondsLeft,
    generatingQr,
    qrError,
    qrUsedFlash,
    manualCode,
    setManualCode,
    creditingCode,
    manualNotice,
    handleGenerateQr,
    toggleKiosk,
    handleLogin,
    handleLogout,
    handleCreditManualCode,
  };
}
