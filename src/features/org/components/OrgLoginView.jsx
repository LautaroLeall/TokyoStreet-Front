import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { NeonButton } from "@/components/ui/NeonButton";
import { ValidatedField } from "@/components/ui/ValidatedField";

export function OrgLoginView({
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
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-pink-400/50 bg-pink-600/20 text-pink-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl uppercase text-white">
              Organización
            </h1>
            <p className="text-xs text-lilac-300">
              Acceso exclusivo para control del evento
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
            id="org-email"
            label="Correo"
            placeholder="organizacion@tokyostreet.com.ar"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="username"
            required
          />

          <ValidatedField
            id="org-password"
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
