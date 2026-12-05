import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogOut, RefreshCw } from "lucide-react";
import { useOrgDashboard } from "@/hooks/useOrgDashboard";
import { usePageMeta } from "@/hooks/usePageMeta";
import { ORG_TABS } from "@/lib/orgConstants";
import { OrgControlTab } from "./components/OrgControlTab";
import { OrgLoginView } from "./components/OrgLoginView";
import { OrgMesaTab } from "./components/OrgMesaTab";
import { OrgStandsTab } from "./components/OrgStandsTab";
import { OrgWinnersTab } from "./components/OrgWinnersTab";

export default function OrgPanelPage() {
  usePageMeta({
    title: "Panel Organización · Tokyo Street — 3.ª Edición",
    path: "/org",
    noIndex: true,
  });

  const prefersReduced = useReducedMotion();
  const {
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
    ticketInput,
    setTicketInput,
    verifyingTicket,
    verifiedTicket,
    setVerifiedTicket,
    ticketError,
    setTicketError,
    deliveringTicket,
    deliverySuccess,
    standsList,
    standSearch,
    setStandSearch,
    categoryFilter,
    setCategoryFilter,
    standStatusFilter,
    setStandStatusFilter,
    standPageSize,
    setStandPageSize,
    setStandPage,
    updatingStandId,
    winnersList,
    loadingWinners,
    winnerSearch,
    setWinnerSearch,
    winnerStatusFilter,
    setWinnerStatusFilter,
    updatingSettings,
    prizeCapInput,
    setPrizeCapInput,
    settingsMsg,
    tokensList,
    standTool,
    setStandTool,
    standForm,
    setStandForm,
    savingStand,
    csvText,
    setCsvText,
    importingCsv,
    provisioningUsers,
    exportableCredentials,
    sessionPasswords,
    standToolNotice,
    setStandToolNotice,
    filteredStands,
    paginatedStands,
    totalStandPages,
    safeStandPage,
    standStartIndex,
    standEndIndex,
    filteredWinners,
    fetchDashboard,
    fetchWinners,
    handleLogin,
    handleLogout,
    handleSetGameStatus,
    handleTicketInputChange,
    handleVerifyTicket,
    loadTicketCodeInMesa,
    handleConfirmDelivery,
    handleToggleStand,
    handleSavePrizeCap,
    handleRevokeToken,
    handleSaveStand,
    handleImportCsv,
    handleOpenExportPanel,
    downloadCredentialsExcel,
    downloadCredentialsTxt,
    copyAllCredentials,
    exportWinnersCsv,
  } = useOrgDashboard();

  if (loadingInitial) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-navy-950 px-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      </main>
    );
  }

  if (!session || !dashboard?.ok) {
    return (
      <OrgLoginView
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

  const totalStands = dashboard.total_stands ?? standsList.length;
  const activeStands =
    dashboard.active_stands ??
    standsList.filter((s) => s.status === "active").length;
  const confirmedWinners = dashboard.tickets_delivered || 0;
  const prizeCap = dashboard.prize_cap || 100;
  const pendingWinnersList = winnersList.filter((w) => w.status === "pending");

  const isGameOpen =
    dashboard.game_status === "open" && confirmedWinners < prizeCap;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col bg-navy-950 px-4 py-4 sm:px-6 sm:py-6">
      {/* Encabezado minimalista en 1 sola línea */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              isGameOpen ? "bg-ok shadow-[0_0_8px_#22c55e]" : "bg-warn"
            }`}
          />
          <h1 className="truncate font-display text-base uppercase tracking-wide text-white sm:text-xl">
            Organización
          </h1>
          <span className="hidden whitespace-nowrap font-mono text-xs text-lilac-400 sm:inline">
            · {confirmedWinners}/{prizeCap} premios · {activeStands}/
            {totalStands} stands
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="whitespace-nowrap rounded-full border border-white/10 bg-navy-900 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-300 sm:hidden">
            {confirmedWinners}/{prizeCap}
          </span>
          <button
            type="button"
            onClick={fetchDashboard}
            aria-label="Actualizar"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-lilac-300 transition hover:border-cyan-300 hover:text-cyan-300"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingDash ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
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

      {/* Navbar limpio de 1 sola línea con subrayado láser (sin cajas ni renglones dobles) */}
      <nav
        aria-label="Secciones del panel"
        className="mt-4 border-b border-white/10"
      >
        <div className="grid grid-cols-4">
          {ORG_TABS.map((item) => {
            const selected = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative whitespace-nowrap pb-3 pt-1 text-center font-mono text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm ${
                  selected ? "text-white" : "text-lilac-400 hover:text-cyan-300"
                }`}
              >
                <span>{item.label}</span>
                {selected ? (
                  <motion.span
                    layoutId="org-clean-tab-laser"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-gradient-to-r from-pink-500 to-cyan-300 shadow-glow-pink-sm"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Contenido de cada pestaña */}
      <div className="mt-5 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          {tab === "mesa" ? (
            <motion.div
              key="tab-mesa"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <OrgMesaTab
                dashboard={dashboard}
                pendingWinners={pendingWinnersList}
                ticketInput={ticketInput}
                setTicketInput={setTicketInput}
                verifyingTicket={verifyingTicket}
                verifiedTicket={verifiedTicket}
                setVerifiedTicket={setVerifiedTicket}
                ticketError={ticketError}
                setTicketError={setTicketError}
                deliveringTicket={deliveringTicket}
                deliverySuccess={deliverySuccess}
                onTicketInputChange={handleTicketInputChange}
                onVerifyTicket={handleVerifyTicket}
                onLoadTicketInMesa={loadTicketCodeInMesa}
                onConfirmDelivery={handleConfirmDelivery}
              />
            </motion.div>
          ) : tab === "killswitch" ? (
            <motion.div
              key="tab-killswitch"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <OrgControlTab
                dashboard={dashboard}
                updatingSettings={updatingSettings}
                prizeCapInput={prizeCapInput}
                setPrizeCapInput={setPrizeCapInput}
                settingsMsg={settingsMsg}
                tokensList={tokensList}
                onSetGameStatus={handleSetGameStatus}
                onSavePrizeCap={handleSavePrizeCap}
                onRevokeToken={handleRevokeToken}
              />
            </motion.div>
          ) : tab === "stands" ? (
            <motion.div
              key="tab-stands"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <OrgStandsTab
                standsList={standsList}
                standSearch={standSearch}
                setStandSearch={setStandSearch}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                standStatusFilter={standStatusFilter}
                setStandStatusFilter={setStandStatusFilter}
                standPageSize={standPageSize}
                setStandPageSize={setStandPageSize}
                setStandPage={setStandPage}
                updatingStandId={updatingStandId}
                standTool={standTool}
                setStandTool={setStandTool}
                standForm={standForm}
                setStandForm={setStandForm}
                savingStand={savingStand}
                csvText={csvText}
                setCsvText={setCsvText}
                importingCsv={importingCsv}
                provisioningUsers={provisioningUsers}
                exportableCredentials={exportableCredentials}
                sessionPasswords={sessionPasswords}
                standToolNotice={standToolNotice}
                setStandToolNotice={setStandToolNotice}
                filteredStands={filteredStands}
                paginatedStands={paginatedStands}
                totalStandPages={totalStandPages}
                safeStandPage={safeStandPage}
                standStartIndex={standStartIndex}
                standEndIndex={standEndIndex}
                onToggleStand={handleToggleStand}
                onSaveStand={handleSaveStand}
                onImportCsv={handleImportCsv}
                onOpenExportPanel={handleOpenExportPanel}
                onDownloadCredentialsExcel={downloadCredentialsExcel}
                onDownloadCredentialsTxt={downloadCredentialsTxt}
                onCopyAllCredentials={copyAllCredentials}
              />
            </motion.div>
          ) : (
            <motion.div
              key="tab-ganadores"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
            >
              <OrgWinnersTab
                dashboard={dashboard}
                winnersList={winnersList}
                loadingWinners={loadingWinners}
                winnerSearch={winnerSearch}
                setWinnerSearch={setWinnerSearch}
                winnerStatusFilter={winnerStatusFilter}
                setWinnerStatusFilter={setWinnerStatusFilter}
                filteredWinners={filteredWinners}
                onFetchWinners={fetchWinners}
                onExportWinnersCsv={exportWinnersCsv}
                onLoadTicketInMesa={loadTicketCodeInMesa}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
