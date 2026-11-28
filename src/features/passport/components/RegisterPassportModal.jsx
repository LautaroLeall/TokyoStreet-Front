import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CreditCard, Phone, RotateCcw, User } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";
import { NeonButton } from "@/components/ui/NeonButton";
import { ValidatedField } from "@/components/ui/ValidatedField";
import {
  formatArPhoneDisplay,
  formatDniDisplay,
  normalizeDigits,
  sanitizePhoneInput,
  validateArWhatsapp,
  validateDni,
  validateFullName,
} from "@/lib/validators";
import {
  getMyPassport,
  recoverSession,
  registerParticipant,
} from "@/services/passportService";

export function RegisterPassportModal({
  open,
  onClose,
  onSuccess,
  recoverOnly = false,
}) {
  const [mode, setMode] = useState(recoverOnly ? "recover" : "register"); // 'register' | 'recover'
  const effectiveMode = recoverOnly ? "recover" : mode;
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Campos de registro
  const [fullName, setFullName] = useState("");
  const [dni, setDni] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  // Estado de campos tocados para validación instantánea al escribir o salir del input
  const [touched, setTouched] = useState({
    fullName: false,
    dni: false,
    whatsapp: false,
    terms: false,
  });

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setFormError("");
    setTouched({ fullName: false, dni: false, whatsapp: false, terms: false });
  };

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Validaciones calculadas en vivo
  const nameError = validateFullName(fullName, { requireLastName: true }) || "";
  const dniError = validateDni(dni) || "";
  const whatsappError = validateArWhatsapp(whatsapp) || "";
  const termsError = !acceptedTerms
    ? "Debés aceptar las Bases y Condiciones para participar."
    : "";

  const isNameValid = Boolean(fullName.trim()) && !nameError;
  const isDniValid = Boolean(dni) && !dniError;
  const isWhatsappValid = Boolean(whatsapp.trim()) && !whatsappError;

  const dniHint = isDniValid
    ? `DNI verificado: ${formatDniDisplay(dni)}`
    : "7 a 8 números sin puntos (ej. 41823904)";

  const whatsappHint = isWhatsappValid
    ? `Formato detectado: ${formatArPhoneDisplay(whatsapp)}`
    : "Código de área + número, sin 0 ni 15 (ej. 381 555 1234)";

  const handleRegister = async (e) => {
    e.preventDefault();
    setFormError("");
    setTouched({ fullName: true, dni: true, whatsapp: true, terms: true });

    if (nameError || dniError || whatsappError || termsError) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerParticipant({
        fullName,
        dni,
        whatsapp,
        marketingOptIn,
        privacyVersion: "v1",
      });

      if (!res.ok) {
        if (res.error === "dni_already_registered") {
          setFormError(
            "Este DNI ya tiene un pasaporte creado. Si cambiaste de celular, tocá arriba 'Recuperar con DNI'.",
          );
        } else {
          setFormError(
            res.message ||
              "No se pudo registrar el pasaporte. Intentá nuevamente.",
          );
        }
        return;
      }

      const passportData = await getMyPassport();
      onSuccess?.(passportData);
      onClose();
    } catch (err) {
      setFormError(
        err.message || "Error inesperado al conectar con el servidor.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecover = async (e) => {
    e.preventDefault();
    setFormError("");
    setTouched((prev) => ({ ...prev, dni: true, whatsapp: true }));

    if (dniError || whatsappError) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await recoverSession({ dni, whatsapp });

      if (!res.ok) {
        if (res.error === "not_found") {
          setFormError(
            "No encontramos un pasaporte con ese DNI y WhatsApp. Verificá los datos ingresados.",
          );
        } else if (res.error === "too_many_attempts") {
          setFormError(
            "Demasiados intentos seguidos. Por seguridad, esperá unos minutos para volver a intentar.",
          );
        } else {
          setFormError(res.message || "Error al recuperar el pasaporte.");
        }
        return;
      }

      const passportData = await getMyPassport();
      onSuccess?.(passportData);
      onClose();
    } catch (err) {
      setFormError(err.message || "Error inesperado al recuperar sesión.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BottomSheetModal
      open={open}
      onClose={onClose}
      title={
        effectiveMode === "register"
          ? "Activar Pasaporte Digital"
          : "Recuperar Pasaporte Existente"
      }
      subtitle={
        effectiveMode === "register"
          ? "Ingresá tu DNI y WhatsApp para vincular tu libreta oficial de 15 sellos."
          : "Ingresá tu DNI y WhatsApp para recuperar tu libreta o ver tu Ticket Ganador."
      }
      maxWidthClass="max-w-lg"
    >
      {/* Selector de Modo (Registro vs Recuperación) — solo si el juego sigue abierto */}
      {!recoverOnly ? (
        <div className="flex border-b border-cyan-300/20 text-xs">
          <button
            type="button"
            onClick={() => handleModeChange("register")}
            className={`flex-1 py-3 text-center font-mono font-bold uppercase tracking-wider transition ${
              effectiveMode === "register"
                ? "border-b-2 border-cyan-300 text-white"
                : "text-lilac-400 hover:text-cyan-300"
            }`}
          >
            Nuevo Pasaporte
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("recover")}
            className={`flex-1 py-3 text-center font-mono font-bold uppercase tracking-wider transition ${
              effectiveMode === "recover"
                ? "border-b-2 border-pink-400 text-white"
                : "text-lilac-400 hover:text-pink-300"
            }`}
          >
            Recuperar con DNI
          </button>
        </div>
      ) : null}

      {formError ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-md border border-bad/60 bg-bad/10 p-3 text-xs text-bad">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">{formError}</p>
        </div>
      ) : null}

      {effectiveMode === "register" ? (
        <form onSubmit={handleRegister} noValidate className="mt-5 space-y-4">
          <ValidatedField
            id="reg-fullname"
            label="Nombre y Apellido"
            icon={User}
            placeholder="Ej. Sofía Martínez"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            onBlur={() => markTouched("fullName")}
            touched={touched.fullName}
            error={nameError}
            isValid={isNameValid}
            counter={`${fullName.length}/75`}
            hint="Tal como figura en tu DNI físico"
            autoComplete="name"
            maxLength={75}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ValidatedField
              id="reg-dni"
              label="Número de DNI"
              icon={CreditCard}
              placeholder="Sin puntos (ej. 41823904)"
              value={dni}
              onChange={(e) =>
                setDni(normalizeDigits(e.target.value).slice(0, 9))
              }
              onBlur={() => markTouched("dni")}
              touched={touched.dni}
              error={dniError}
              isValid={isDniValid}
              hint={dniHint}
              inputMode="numeric"
              maxLength={9}
              required
            />

            <ValidatedField
              id="reg-whatsapp"
              label="WhatsApp Móvil"
              icon={Phone}
              placeholder="Ej. 381 555-1234"
              value={whatsapp}
              onChange={(e) => setWhatsapp(sanitizePhoneInput(e.target.value))}
              onBlur={() => {
                markTouched("whatsapp");
                if (whatsapp && !validateArWhatsapp(whatsapp)) {
                  setWhatsapp(formatArPhoneDisplay(whatsapp));
                }
              }}
              touched={touched.whatsapp}
              error={whatsappError}
              isValid={isWhatsappValid}
              hint={whatsappHint}
              inputMode="tel"
              autoComplete="tel"
              required
            />
          </div>

          <p className="font-mono text-[11px] text-lilac-300">
            * Tu DNI será exigido en mano al momento de retirar el premio en la
            Mesa de Organización para comprobar titularidad.
          </p>

          <div className="space-y-2.5 pt-2">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-lilac-200">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  markTouched("terms");
                }}
                className="mt-0.5 h-4 w-4 rounded border-cyan-300/40 bg-navy-950 text-pink-500 accent-pink-600 focus:ring-pink-500"
              />
              <span>
                Acepto las{" "}
                <Link
                  to="/bases"
                  target="_blank"
                  className="text-cyan-300 underline hover:text-white"
                >
                  Bases y Condiciones
                </Link>{" "}
                y el{" "}
                <Link
                  to="/privacidad"
                  target="_blank"
                  className="text-cyan-300 underline hover:text-white"
                >
                  Aviso de Privacidad
                </Link>{" "}
                del festival.
              </span>
            </label>
            {touched.terms && termsError ? (
              <p className="text-[11px] font-medium text-bad">{termsError}</p>
            ) : null}

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-lilac-300">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-cyan-300/40 bg-navy-950 text-pink-500 accent-pink-600 focus:ring-pink-500"
              />
              <span>
                Deseo recibir novedades y futuras ediciones de Tokyo Street por
                WhatsApp (opcional).
              </span>
            </label>
          </div>

          <div className="pt-3">
            <NeonButton
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
            >
              <span>Activar mi Pasaporte (15 Sellos)</span>
            </NeonButton>
          </div>
        </form>
      ) : (
        <form onSubmit={handleRecover} noValidate className="mt-5 space-y-4">
          <p className="text-xs leading-relaxed text-lilac-200">
            Ingresá el mismo DNI y WhatsApp con los que activaste tu pasaporte
            para recuperar tus sellos acreditados en este dispositivo.
          </p>

          <ValidatedField
            id="rec-dni"
            label="Número de DNI"
            icon={CreditCard}
            placeholder="Sin puntos (ej. 41823904)"
            value={dni}
            onChange={(e) =>
              setDni(normalizeDigits(e.target.value).slice(0, 9))
            }
            onBlur={() => markTouched("dni")}
            touched={touched.dni}
            error={dniError}
            isValid={isDniValid}
            hint={dniHint}
            inputMode="numeric"
            maxLength={9}
            required
          />

          <ValidatedField
            id="rec-whatsapp"
            label="WhatsApp Móvil"
            icon={Phone}
            placeholder="Ej. 381 555-1234"
            value={whatsapp}
            onChange={(e) => setWhatsapp(sanitizePhoneInput(e.target.value))}
            onBlur={() => {
              markTouched("whatsapp");
              if (whatsapp && !validateArWhatsapp(whatsapp)) {
                setWhatsapp(formatArPhoneDisplay(whatsapp));
              }
            }}
            touched={touched.whatsapp}
            error={whatsappError}
            isValid={isWhatsappValid}
            hint={whatsappHint}
            inputMode="tel"
            autoComplete="tel"
            required
          />

          <div className="pt-3">
            <NeonButton
              type="submit"
              variant="secondary"
              size="lg"
              fullWidth
              loading={submitting}
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Recuperar mis Sellos</span>
            </NeonButton>
          </div>
        </form>
      )}
    </BottomSheetModal>
  );
}
