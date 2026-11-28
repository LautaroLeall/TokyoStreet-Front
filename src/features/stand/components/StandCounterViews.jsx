import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Store,
  Trophy,
} from "lucide-react";
import { NeonButton } from "@/components/ui/NeonButton";
import { ValidatedField } from "@/components/ui/ValidatedField";

export function StandLoginView({
  email,
  setEmail,
  password,
  setPassword,
  loginError,
  loggingIn,
  onLogin,
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
      <div className="mb-4">
        <NeonButton as={Link} to="/" variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Volver</span>
        </NeonButton>
      </div>

      <div className="rounded-xl border border-white/10 bg-navy-900/60 p-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-300/40 bg-cyan-300/10 text-cyan-300">
            <Store className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl uppercase text-white">
              Panel de Stand
            </h1>
            <p className="text-xs text-lilac-300">
              Ingresá con el correo y clave asignados por Organización
            </p>
          </div>
        </div>

        {loginError ? (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-danger/50 bg-danger/10 p-3 text-xs text-danger">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>{loginError}</p>
          </div>
        ) : null}

        <form onSubmit={onLogin} className="mt-5 space-y-4">
          <ValidatedField
            id="stand-email"
            label="Correo del Puesto"
            placeholder="stand01@tokyostreet.com.ar"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="username"
            required
          />

          <ValidatedField
            id="stand-password"
            label="Contraseña"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            required
          />

          <NeonButton
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loggingIn}
          >
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ingresar</span>
          </NeonButton>
        </form>
      </div>
    </main>
  );
}

export function StandQrStage({
  qrToken,
  qrUrl,
  secondsLeft,
  generatingQr,
  qrError,
  qrUsedFlash,
  gameStatus = "open",
  capReached = false,
  winnersConfirmed = 0,
  prizeCap = 100,
  standStatus = "active",
  onGenerateQr,
}) {
  const prefersReduced = useReducedMotion();

  if (capReached) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-warn/40 bg-navy-900/60 p-6 text-center">
        <Trophy className="mx-auto h-10 w-10 text-warn" aria-hidden="true" />
        <h2 className="mt-3 font-display text-xl uppercase text-white">
          Cupo de Ganadores Completo
        </h2>
        <p className="mt-1 font-mono text-xs font-bold text-ok">
          {winnersConfirmed} / {prizeCap} premios entregados
        </p>
        <p className="mt-3 text-xs leading-relaxed text-lilac-200">
          La Organización informó que ya se completó el cupo de ganadores. Ya no
          es necesario seguir emitiendo sellos.
        </p>
      </div>
    );
  }

  if (standStatus === "disabled" || gameStatus !== "open") {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-white/15 bg-navy-900/60 p-6 text-center">
        <ShieldAlert
          className="mx-auto h-10 w-10 text-pink-400"
          aria-hidden="true"
        />
        <h2 className="mt-3 font-display text-xl uppercase text-white">
          {standStatus === "disabled"
            ? "Stand No Adherido al Juego"
            : gameStatus === "paused"
              ? "Juego en Pausa"
              : "Juego Cerrado"}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-lilac-300">
          {standStatus === "disabled"
            ? "Este puesto figura desactivado para el juego de sellos en Organización."
            : "La emisión de sellos fue detenida por la Organización. Se reactivará sola si reabren el circuito."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xs flex-col items-center text-center">
      {/* Visor QR limpio sin tarjetas anidadas */}
      <div className="relative flex aspect-square w-full max-w-[240px] items-center justify-center overflow-hidden rounded-2xl border-2 border-cyan-300/40 bg-white p-4 shadow-glow-cyan-sm sm:max-w-[260px]">
        <span className="pointer-events-none absolute -left-0.5 -top-0.5 z-10 h-4 w-4 border-l-2 border-t-2 border-pink-500" />
        <span className="pointer-events-none absolute -right-0.5 -top-0.5 z-10 h-4 w-4 border-r-2 border-t-2 border-pink-500" />
        <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 z-10 h-4 w-4 border-b-2 border-l-2 border-pink-500" />
        <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 z-10 h-4 w-4 border-b-2 border-r-2 border-pink-500" />

        {qrUsedFlash ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-navy-950/95 p-4 text-white">
            <CheckCircle2 className="h-11 w-11 text-ok" aria-hidden="true" />
            <p className="mt-2 font-display text-sm uppercase text-ok">
              Sello acreditado
            </p>
          </div>
        ) : null}

        {!prefersReduced && !qrUsedFlash ? (
          <motion.div
            aria-hidden="true"
            animate={{ y: ["-100%", "300%"] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-x-2 top-0 z-10 h-0.5 bg-gradient-to-r from-transparent via-pink-500 to-transparent"
          />
        ) : null}

        {qrToken ? (
          <QRCodeSVG
            value={qrUrl}
            size={240}
            bgColor="#FFFFFF"
            fgColor="#0C0030"
            level="Q"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-navy-950 border-t-transparent" />
        )}
      </div>

      {/* Contador y barra en 1 línea limpia */}
      <div className="mt-4 w-full max-w-[240px] space-y-1.5 sm:max-w-[260px]">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-lilac-400">Renovación automática</span>
          <span
            className={`font-bold tabular-nums ${
              secondsLeft <= 5
                ? "text-danger"
                : secondsLeft <= 15
                  ? "text-warn"
                  : "text-white"
            }`}
          >
            {secondsLeft}s
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-900">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              secondsLeft <= 5
                ? "bg-danger"
                : secondsLeft <= 15
                  ? "bg-warn"
                  : "bg-gradient-to-r from-cyan-400 to-pink-500"
            }`}
            style={{
              width: `${Math.max(0, Math.min(100, (secondsLeft / 75) * 100))}%`,
            }}
          />
        </div>
      </div>

      {qrError ? <p className="mt-2 text-xs text-danger">{qrError}</p> : null}

      {/* Acciones en 1 sola línea */}
      <div className="mt-4 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onGenerateQr}
          disabled={generatingQr}
          className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-navy-900 px-3 font-mono text-xs font-bold text-lilac-200 transition hover:border-cyan-300 hover:text-white"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${generatingQr ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Nuevo QR</span>
        </button>
      </div>
    </div>
  );
}
