import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2, LogOut, Maximize2, X } from "lucide-react";
import { NeonButton } from "@/components/ui/NeonButton";
import { StampConfirmationBurst } from "@/components/ui/StampConfirmationBurst";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useStandCounter } from "@/hooks/useStandCounter";
import { normalizeDigits, validateStandPin } from "@/lib/validators";
import { StandLoginView, StandQrStage } from "./components/StandCounterViews";

export default function StandPanelPage() {
  usePageMeta({
    title: "Panel de Feriantes · Tokyo Street — 3.ª Edición",
    path: "/stand",
    noIndex: true,
  });

  const prefersReduced = useReducedMotion();
  const {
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
  } = useStandCounter();

  if (loadingInitial) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-navy-950 px-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
      </main>
    );
  }

  if (!session || !standData?.ok) {
    return (
      <StandLoginView
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        loginError={loginError}
        loggingIn={loggingIn}
        onLogin={handleLogin}
      />
    );
  }

  const stand = standData.stand;
  const winnersConfirmed = standData.winners_confirmed ?? 0;
  const prizeCap = standData.prize_cap ?? 100;
  const capReached = Boolean(
    standData.cap_reached || winnersConfirmed >= prizeCap,
  );
  const gameStatus = standData.game_status || "open";
  const qrUrl = qrToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/s/${qrToken}`
    : "";

  const tabs = isGameBlocked
    ? [
        { id: "qr", label: "Estado" },
        { id: "stats", label: "Actividad" },
      ]
    : [
        { id: "qr", label: "Código QR" },
        { id: "pin", label: "PIN Manual" },
        { id: "stats", label: "Actividad" },
      ];
  const effectiveTab = isGameBlocked && activeTab === "pin" ? "qr" : activeTab;

  return (
    <div
      ref={kioskRef}
      className={`mx-auto flex min-h-dvh w-full max-w-3xl flex-col bg-navy-950 px-4 py-4 sm:px-6 sm:py-6 ${
        kioskMode ? "justify-center" : ""
      }`}
    >
      {/* Encabezado minimalista en 1 sola línea */}
      {!kioskMode ? (
        <header className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isGameBlocked ? "bg-warn" : "bg-ok shadow-[0_0_8px_#22c55e]"
              }`}
            />
            <span className="shrink-0 font-mono text-xs font-bold text-pink-400 sm:text-sm">
              #{stand.number}
            </span>
            <h1 className="truncate font-display text-sm uppercase tracking-wide text-white sm:text-lg">
              {stand.name}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                capReached
                  ? "border-warn/40 bg-warn/15 text-warn"
                  : "border-white/10 bg-navy-900 text-cyan-300"
              }`}
              title="Ganadores validados en Organización"
            >
              {winnersConfirmed}/{prizeCap}
            </span>

            {!isGameBlocked ? (
              <button
                type="button"
                onClick={toggleKiosk}
                aria-label="Pantalla completa"
                className="hidden h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-lilac-300 transition hover:border-cyan-300 hover:text-cyan-300 sm:flex"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-lilac-300 transition hover:border-danger hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>
      ) : null}

      {/* Navbar limpio de 1 sola línea con subrayado láser (sin cajas ni renglones dobles) */}
      {!kioskMode ? (
        <nav
          aria-label="Secciones del puesto"
          className="mt-4 border-b border-white/10"
        >
          <div
            className={
              tabs.length === 2 ? "grid grid-cols-2" : "grid grid-cols-3"
            }
          >
            {tabs.map((item) => {
              const selected = effectiveTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative whitespace-nowrap pb-3 pt-1 text-center font-mono text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm ${
                    selected
                      ? "text-white"
                      : "text-lilac-400 hover:text-cyan-300"
                  }`}
                >
                  <span>{item.label}</span>
                  {selected ? (
                    <motion.span
                      layoutId="stand-clean-tab-laser"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 30,
                      }}
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-gradient-to-r from-pink-500 to-cyan-300 shadow-glow-pink-sm"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}

      {/* Contenido limpio de la pestaña activa */}
      <div className="mt-6 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          {effectiveTab === "qr" || kioskMode ? (
            <motion.div
              key="stand-tab-qr"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <StandQrStage
                qrToken={qrToken}
                qrUrl={qrUrl}
                secondsLeft={secondsLeft}
                generatingQr={generatingQr}
                qrError={qrError}
                qrUsedFlash={qrUsedFlash}
                gameStatus={gameStatus}
                capReached={capReached}
                winnersConfirmed={winnersConfirmed}
                prizeCap={prizeCap}
                standStatus={stand.status}
                onGenerateQr={handleGenerateQr}
              />
            </motion.div>
          ) : effectiveTab === "pin" && !isGameBlocked ? (
            <motion.div
              key="stand-tab-pin"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="mx-auto max-w-sm space-y-4"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <label
                  htmlFor="manual-pin-input-field"
                  className="font-bold uppercase text-lilac-300"
                >
                  PIN del Comprador (6 dígitos)
                </label>
                <span className="text-lilac-400">{manualCode.length}/6</span>
              </div>

              {manualNotice ? (
                manualNotice.type === "winner" ? (
                  <StampConfirmationBurst
                    badgeTitle="¡POSIBLE GANADOR · PASAPORTE COMPLETO!"
                    subtitle={manualNotice.text}
                    kanji="賞"
                  />
                ) : manualNotice.type === "ok" ? (
                  <StampConfirmationBurst
                    badgeTitle="¡Sello Acreditado!"
                    subtitle={manualNotice.text}
                    kanji="印"
                  />
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-warn/50 bg-warn/10 px-3 py-2.5 text-xs text-warn">
                    <AlertCircle
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{manualNotice.text}</span>
                  </div>
                )
              ) : null}

              <form
                onSubmit={handleCreditManualCode}
                noValidate
                className="space-y-3"
              >
                <div className="relative">
                  <input
                    id="manual-pin-input-field"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    disabled={isGameBlocked}
                    placeholder={isGameBlocked ? "CERRADO" : "482915"}
                    value={manualCode}
                    onChange={(e) =>
                      setManualCode(normalizeDigits(e.target.value).slice(0, 6))
                    }
                    className={`h-14 w-full rounded-xl border bg-navy-900 px-3 text-center font-mono text-2xl font-black tracking-[0.28em] text-white focus:outline-none ${
                      isGameBlocked
                        ? "cursor-not-allowed border-white/10 opacity-40"
                        : manualCode.length === 6 &&
                            !validateStandPin(manualCode)
                          ? "border-ok"
                          : manualCode.length === 6 &&
                              validateStandPin(manualCode)
                            ? "border-bad"
                            : "border-white/15 focus:border-cyan-300"
                    }`}
                  />
                  {manualCode && !isGameBlocked ? (
                    <button
                      type="button"
                      onClick={() => setManualCode("")}
                      aria-label="Limpiar PIN"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-lilac-400 hover:text-white"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                {manualCode.length === 6 && validateStandPin(manualCode) ? (
                  <p className="font-mono text-[11px] text-bad">
                    {validateStandPin(manualCode)}
                  </p>
                ) : null}

                <NeonButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={creditingCode}
                  disabled={
                    isGameBlocked || Boolean(validateStandPin(manualCode))
                  }
                >
                  <span>Acreditar Sello</span>
                </NeonButton>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="stand-tab-stats"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="mx-auto max-w-md space-y-4"
            >
              {/* Resumen en 1 sola línea sin tarjetas pesadas */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs text-lilac-300">
                <span>
                  Sellos entregados:{" "}
                  <strong className="text-base text-white">
                    {standData.stamps_count || 0}
                  </strong>
                </span>
                <span>
                  Personas únicas:{" "}
                  <strong className="text-base text-cyan-300">
                    {standData.unique_participants || 0}
                  </strong>
                </span>
              </div>

              <div className="divide-y divide-white/10 font-mono text-xs">
                {standData.recent_activity?.length > 0 ? (
                  standData.recent_activity.map((act, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-2.5 text-lilac-200"
                    >
                      <span className="flex items-center gap-2">
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-ok"
                          aria-hidden="true"
                        />
                        <span>
                          Sello #{standData.stamps_count - idx} ·{" "}
                          {act.method === "qr" ? "QR" : "PIN"}
                        </span>
                      </span>
                      <span className="text-[11px] text-lilac-400">
                        {new Date(act.created_at).toLocaleTimeString("es-AR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-lilac-400">
                    Sin sellos registrados aún.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
