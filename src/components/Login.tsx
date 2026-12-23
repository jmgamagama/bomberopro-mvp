import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { trackFunnel } from '../lib/funnel';
import { isRegistroAbierto, textoAlta } from '../config/features';
import { urlRetornoAuth } from '../lib/authRetorno';
import {
  leerEnlaceInvitacion, mensajeErrorAcceso, mensajeErrorEnlace, mensajeErrorRecuperacion, SIN_CONEXION, SIN_RESPUESTA, SinRespuesta, conTiempoLimite,
  type MensajeAcceso, type ModoAcceso,
} from '../lib/mensajesAcceso';
import { checkGuestTransferDestination, setGuestTransferDestination, cancelGuestSignupIntent, describeGuestProgress, guestProgressSummary, hasGuestSignupIntent, markGuestSignupIntent } from '../utils/guestProgress';
import { Lock, Loader2, ScrollText, Timer, Brain, ArrowRight, BookOpen, Eye, EyeOff, MailCheck, Save } from 'lucide-react';
import BrandMark from './BrandMark';
import { INITIAL_QUESTIONS } from '../data/initialData';

interface LoginProps {
  onStartDemo?: () => void;
  /** Pestaña inicial: «crear» cuando el alumno viene de la demo pulsando el botón de alta. */
  initialMode?: ModoAcceso;
  /**
   * Volver al modo invitado sin empezar de cero (a la pantalla de inicio, con sus fichas y simulacros).
   * Solo se ofrece si en este dispositivo hay progreso guardado sin cuenta.
   */
  onContinueGuest?: () => void;
}

/** Se mantiene la exportación para quien la importe desde aquí; vive en utils/guestProgress. */
export { describeGuestProgress };

type Aviso = (MensajeAcceso & { type: 'success' | 'error' }) | null;

const PUNTOS_CONFIANZA = [
  { Icon: ScrollText, text: 'Temario anclado al BOE y al DOE' },
  { Icon: Timer, text: 'Simulacros con el formato del examen' },
  { Icon: Brain, text: 'Repasos que vuelven sobre tus fallos' },
];

/**
 * Pantalla de entrada. Con el piloto cerrado (por defecto) el alta es «Activar invitación».
 * Enlace para invitados: /?invitacion=1. El alumno escribe el mismo correo al que recibió la invitación.
 */
export default function Login({ onStartDemo, initialMode = 'entrar', onContinueGuest }: LoginProps = {}) {
  const abierto = isRegistroAbierto();
  // Progreso de invitado en este dispositivo (se lee una vez; no sale del dispositivo).
  const [progresoInvitado] = useState(() => (onContinueGuest ? guestProgressSummary() : { fichas: 0, respuestas: 0 }));
  const hayProgresoInvitado = progresoInvitado.fichas + progresoInvitado.respuestas > 0;
  // Pasar ese progreso a la cuenta exige un gesto explícito (equipos compartidos): viene marcado si
  // el alumno pulsó «… y guardar mi progreso»; si no, puede pedirlo aquí.
  const [pasarProgreso, setPasarProgreso] = useState(() => hasGuestSignupIntent());
  const [cancelError, setCancelError] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const volverSinCuenta = (continuar: () => void) => {
    if (!cancelGuestSignupIntent(pasarProgreso)) {
      setCancelError(true);
      return;
    }
    setCancelError(false);
    setPasarProgreso(false);
    continuar();
  };
  const [enlace] = useState(() => leerEnlaceInvitacion(typeof window === 'undefined' ? '' : window.location.search));
  const [email, setEmail] = useState(enlace.email);
  useEffect(() => {
    if (!pasarProgreso) return;
    const actualizar = () => setPasarProgreso(hasGuestSignupIntent());
    window.addEventListener('storage', actualizar);
    window.addEventListener('pageshow', actualizar);
    window.addEventListener('focus', actualizar);
    return () => {
      window.removeEventListener('storage', actualizar);
      window.removeEventListener('pageshow', actualizar);
      window.removeEventListener('focus', actualizar);
    };
  }, [pasarProgreso]);
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // Una sola petición de acceso a la vez (doble toque, Enter). La respuesta de una petición que ya superó el
  // tiempo límite la descarta conTiempoLimite; con la pantalla desmontada no se actualiza nada.
  const enVuelo = useRef(false);
  const montado = useRef(true);
  useEffect(() => { montado.current = true; return () => { montado.current = false; }; }, []);
  const [message, setMessage] = useState<Aviso>(null);
  const [mode, setMode] = useState<ModoAcceso>(enlace.invitacion ? 'crear' : initialMode);
  // Correo al que se ha enviado la confirmación: se cambia el formulario por «Revisa tu correo».
  const [enviadoA, setEnviadoA] = useState<string | null>(null);
  // En el piloto cerrado, priorizar la activación y la confirmación de la invitación.
  const flujoInvitacion = !abierto && (enlace.invitacion || mode === 'crear' || enviadoA !== null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  // El enlace de invitación ya se ha leído: se limpia de la barra para que recargar no lo repita.
  useEffect(() => {
    if (!enlace.invitacion && !enlace.email) return;
    const url = new URL(window.location.href);
    ['invitacion', 'invitación', 'email', 'codigo'].forEach(k => url.searchParams.delete(k));
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    if (enlace.email) passwordInputRef.current?.focus();
  }, [enlace]);

  const focusEmail = () => emailInputRef.current?.focus();
  const correo = () => email.trim().toLowerCase();
  const prepararTraspaso = () => {
    if (pasarProgreso) setPasarProgreso(setGuestTransferDestination(correo()));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enVuelo.current) return;
    prepararTraspaso();
    enVuelo.current = true;
    setLoading(true);
    setMessage(null);

    if (mode === 'crear') trackFunnel('signup_submit');
    try {
      if (mode === 'crear') {
        const result = await conTiempoLimite(supabase!.auth.signUp({
          email: correo(),
          password,
          options: {
            emailRedirectTo: urlRetornoAuth('registro'),
            ...(enlace.codigo ? { data: { codigo_piloto: enlace.codigo } } : {}),
          },
        }));
        if (!montado.current) return;
        if (result.error) {
          setMessage({ type: 'error', ...mensajeErrorAcceso('crear', result.error, abierto) });
          focusEmail();
        } else if (!result.data.session) {
          // Supabase puede devolver un usuario ficticio sin error cuando el correo ya existe.
          // Mantener el mismo mensaje evita revelar qué direcciones tienen una cuenta.
          setEnviadoA(correo());
          setPassword('');
          setMessage({
            type: 'success',
            text: `Si ${correo()} puede activar una cuenta, recibirás los pasos por correo. Si ya tienes cuenta, entra desde «Ya tengo cuenta». Revisa también Spam o Promociones.`,
            accion: 'reenviar',
          });
        }
        // Con sesión, la app pasa sola al inicio.
      } else {
        const result = await conTiempoLimite(supabase!.auth.signInWithPassword({ email: correo(), password }));
        if (!montado.current) return;
        if (result.error) {
          setMessage({ type: 'error', ...mensajeErrorAcceso('entrar', result.error, abierto) });
          focusEmail();
        }
      }
    } catch (err) {
      if (montado.current) setMessage({ type: 'error', text: err instanceof SinRespuesta ? SIN_RESPUESTA : SIN_CONEXION });
    } finally {
      enVuelo.current = false;
      if (montado.current) setLoading(false);
    }
  };

  // Acceso sin contraseña para cuentas EXISTENTES. Mantener shouldCreateUser: false:
  // el trigger BEFORE INSERT ON auth.users exige invitación en cualquier alta nueva,
  // incluidos OAuth y OTP. No convertir este enlace de recuperación en un registro.
  const handleMagicLink = async () => {
    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Escribe primero tu correo y vuelve a pulsar.' });
      focusEmail();
      return;
    }
    if (enVuelo.current) return;
    prepararTraspaso();
    enVuelo.current = true;
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await conTiempoLimite(supabase!.auth.signInWithOtp({
        email: correo(),
        options: { shouldCreateUser: false, emailRedirectTo: urlRetornoAuth('enlace') },
      }));
      if (!montado.current) return;
      setMessage(error
        ? { type: 'error', ...mensajeErrorEnlace(error, abierto) }
        : { type: 'success', text: 'Si este correo corresponde a una cuenta activa, recibirás un enlace para entrar sin contraseña. Revisa Spam o Promociones; si no llega en unos minutos, avisa al equipo de BomberoPRO. La solicitud no confirma la entrega.' });
    } catch (err) {
      if (montado.current) setMessage({ type: 'error', text: err instanceof SinRespuesta ? SIN_RESPUESTA : SIN_CONEXION });
    } finally {
      enVuelo.current = false;
      if (montado.current) setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Escribe primero tu correo y vuelve a pulsar.' });
      focusEmail();
      return;
    }
    if (enVuelo.current) return;
    enVuelo.current = true;
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await conTiempoLimite(supabase!.auth.resetPasswordForEmail(correo(), {
        redirectTo: urlRetornoAuth('recuperar'),
      }));
      if (!montado.current) return;
      setMessage(error
        ? { type: 'error', ...mensajeErrorRecuperacion(error) }
        : {
            type: 'success',
            text: `Si ${correo()} tiene una cuenta, recibirá un correo con los pasos para cambiar la contraseña. Revisa también Spam o Promociones.`,
          });
    } catch (err) {
      if (montado.current) setMessage({ type: 'error', text: err instanceof SinRespuesta ? SIN_RESPUESTA : SIN_CONEXION });
    } finally {
      enVuelo.current = false;
      if (montado.current) setLoading(false);
    }
  };

  const handleResend = async () => {
    if (enVuelo.current) return;
    prepararTraspaso();
    enVuelo.current = true;
    setLoading(true);
    try {
      const { error } = await conTiempoLimite(supabase!.auth.resend({
        type: 'signup',
        email: correo(),
        options: { emailRedirectTo: urlRetornoAuth('registro') },
      }));
      if (!montado.current) return;
      // El botón de reenviar se mantiene también tras un fallo (límite, sin conexión) para reintentar.
      setMessage(error
        ? { type: 'error', ...mensajeErrorAcceso('crear', error, abierto), accion: 'reenviar' }
        : { type: 'success', text: 'Si la dirección puede recibir una confirmación, llegará un correo. Revisa Spam o Promociones; si no llega en unos minutos, avisa al equipo.', accion: 'reenviar' });
    } catch (err) {
      if (montado.current) setMessage({ type: 'error', text: err instanceof SinRespuesta ? SIN_RESPUESTA : SIN_CONEXION, accion: 'reenviar' });
    } finally {
      enVuelo.current = false;
      if (montado.current) setLoading(false);
    }
  };

  const switchMode = (next: ModoAcceso) => {
    setMode(next);
    setMessage(null);
    setEnviadoA(null);
  };

  const botonDeAccion = (accion: MensajeAcceso['accion']) => {
    if (accion === 'reenviar') return { label: 'Reenviar el correo', onClick: handleResend };
    if (accion === 'enlace' && mode === 'entrar') return { label: 'Recibir enlace para entrar', onClick: handleMagicLink };
    if (accion === 'ir_a_crear' && mode === 'entrar') return { label: textoAlta(), onClick: () => switchMode('crear') };
    if (accion === 'ir_a_entrar' && mode === 'crear') return { label: 'Ir a «Entrar»', onClick: () => switchMode('entrar') };
    return null;
  };
  const botonesAviso = [botonDeAccion(message?.accion), botonDeAccion(message?.accionSecundaria)]
    .filter((b): b is NonNullable<typeof b> => b !== null);

  const avisoEl = message && (
            <div
              id="login-message"
              role={message.type === 'error' ? 'alert' : 'status'}
              aria-live={message.type === 'error' ? 'assertive' : 'polite'}
              className={`p-4 rounded-xl text-sm font-semibold ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              <p className="flex gap-2">
                {message.type === 'success' && <MailCheck className="w-5 h-5 shrink-0" aria-hidden="true" />}
                <span>{message.text}</span>
              </p>
              {botonesAviso.length > 0 && (
                <div className="mt-2 flex flex-col items-start">
                  {botonesAviso.map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={b.onClick}
                      disabled={loading}
                      className="min-h-11 font-bold underline underline-offset-2"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-slate-500 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition text-slate-800 font-medium';

  return (
    <div className="min-h-screen bg-fondo font-sans text-slate-800">
      <header className="bg-indigo-600 pt-[calc(1rem+env(safe-area-inset-top))] pb-5 text-white">
        <div className="max-w-md mx-auto px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BrandMark size={40} />
              <h1 className="text-xl font-black tracking-tight">BomberoPro</h1>
            </div>
            {!abierto && <span className="text-xs font-bold bg-white/15 rounded-full px-3 py-1">Grupo piloto</span>}
          </div>
          <h2 className="mt-4 text-[22px] font-black leading-tight">Tu preparación para Bombero del CPEI Badajoz</h2>
          <p className="mt-1.5 text-indigo-100 text-base">
            {abierto
              ? 'Preguntas del temario que se adaptan a lo que te cuesta.'
              : mode === 'crear'
                ? 'Crea tu cuenta en un minuto con tu correo y confírmalo.'
                : 'Entra con el correo al que te llegó la invitación.'}
          </p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-5 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        {cancelError && (
          <p role="alert" className="mb-3 text-sm font-semibold text-red-800">
            No se pudo cancelar el traspaso. Comprueba el almacenamiento del navegador y vuelve a intentarlo antes de entrar con otra cuenta.
          </p>
        )}
        {onContinueGuest && hayProgresoInvitado && (
          <section aria-labelledby="titulo-progreso-invitado" id="login-progreso-invitado" className="mb-5 space-y-2 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
            <h3 id="titulo-progreso-invitado" className="text-base font-bold text-slate-900">Tu progreso sin cuenta</h3>
            {requestError && (
              <p role="alert" className="text-sm font-semibold text-red-800">
                No se pudo solicitar la copia. Comprueba el almacenamiento del navegador y vuelve a pulsar el botón antes de entrar.
              </p>
            )}
            <p className="text-sm text-slate-700">
              En este dispositivo tienes {describeGuestProgress(progresoInvitado)} sin cuenta.
            </p>
            {pasarProgreso ? (
              <p id="login-progreso-se-pasa" role="status" className="text-sm font-semibold text-slate-800">
                Al entrar o activar tu cuenta en este dispositivo, lo pasamos a tu cuenta sin borrar nada de lo que ya tenga. Si te enviamos un correo de confirmación, ábrelo en este mismo navegador.
              </p>
            ) : (
              <button
                type="button"
                id="btn-login-pasar-progreso"
                onClick={() => {
                  markGuestSignupIntent();
                  const requested = setGuestTransferDestination(correo());
                  setRequestError(!requested);
                  setPasarProgreso(requested);
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-white px-4 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-100"
              >
                <Save className="h-4 w-4" aria-hidden="true" /> Pasarlo a mi cuenta al entrar
              </button>
            )}
            <button
              type="button"
              id="btn-login-seguir-invitado"
              onClick={() => volverSinCuenta(onContinueGuest)}
              className="min-h-11 w-full text-sm font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-800"
            >
              Seguir sin cuenta con mi progreso
            </button>
          </section>
        )}
        {onStartDemo && !flujoInvitacion && (
          <div className="pb-5 mb-5 border-b border-slate-200 text-center space-y-2">
            <button
              type="button"
              id="btn-login-demo"
              onClick={() => volverSinCuenta(onStartDemo)}
              className="w-full min-h-12 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-base font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 cursor-pointer"
            >
              <BookOpen className="w-5 h-5" aria-hidden="true" />
              <span>{abierto ? `Empieza ya: prueba ${INITIAL_QUESTIONS.length} preguntas sin registrarte` : `¿Aún sin invitación? Prueba ${INITIAL_QUESTIONS.length} preguntas`}</span>
            </button>
            <p className="text-sm text-slate-600">
              Prueba preguntas reales del temario. Las fichas y el simulacro se guardan solo en este dispositivo hasta que crees una cuenta.
            </p>
          </div>
        )}
        <div role="group" aria-label="Tipo de acceso" className="grid grid-cols-2 gap-1 p-1 mb-5 bg-slate-100 rounded-xl">
          {(['entrar', 'crear'] as const).map(m => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              disabled={loading}
              onClick={() => switchMode(m)}
              className={`min-h-11 py-2.5 rounded-lg text-sm font-bold transition ${mode === m ? 'bg-white text-indigo-700 shadow' : 'text-slate-700 hover:text-slate-900'}`}
            >
              {m === 'entrar' ? 'Ya tengo cuenta' : textoAlta()}
            </button>
          ))}
        </div>

        {enviadoA ? (
          <section aria-labelledby="titulo-revisa" className="space-y-4">
            <h3 id="titulo-revisa" className="text-lg font-black text-slate-800">Revisa tu correo</h3>
            {avisoEl}
            <button
              type="button"
              onClick={() => { setEnviadoA(null); setMessage(null); focusEmail(); }}
              className="w-full min-h-11 text-sm font-bold text-indigo-600 hover:text-indigo-800 underline underline-offset-2"
            >
              Me he equivocado de correo
            </button>
          </section>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-1.5">
              Correo electrónico
            </label>
            <input
              ref={emailInputRef}
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                if (pasarProgreso) setPasarProgreso(checkGuestTransferDestination(e.target.value));
                setEmail(e.target.value);
              }}
              placeholder="tu@email.com"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              inputMode="email"
              autoFocus={!enlace.email && (!onStartDemo || initialMode === 'crear')}
              required
              aria-invalid={message?.type === 'error'}
              aria-describedby={message ? 'login-message' : undefined}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-bold text-slate-700 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                ref={passwordInputRef}
                id="password"
                type={verPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'crear' ? 'Mínimo 6 caracteres' : '••••••••'}
                autoComplete={mode === 'crear' ? 'new-password' : 'current-password'}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                minLength={6}
                required
                aria-invalid={message?.type === 'error'}
                aria-describedby={message ? 'login-message' : undefined}
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setVerPassword(v => !v)}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={verPassword}
                className="absolute inset-y-0 right-0 w-12 flex items-center justify-center text-slate-600 hover:text-slate-900"
              >
                {verPassword ? <EyeOff className="w-5 h-5" aria-hidden="true" /> : <Eye className="w-5 h-5" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {avisoEl}

          <button
            type="submit"
            disabled={loading || !email.trim() || !password}
            className="w-full min-h-12 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-200"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                {mode === 'crear' ? 'Activando…' : 'Entrando…'}
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" aria-hidden="true" />
                {mode === 'crear' ? (abierto ? 'Crear mi cuenta' : 'Activar mi cuenta') : 'Entrar'}
              </>
            )}
          </button>

          {mode === 'entrar' && (
            <div className="space-y-1">
              <button
                type="button"
                onClick={handlePasswordReset}
                disabled={loading}
                className="w-full min-h-11 text-sm font-bold text-indigo-600 hover:text-indigo-800 underline underline-offset-2"
              >
                He olvidado la contraseña
              </button>
              <button
                type="button"
                onClick={handleMagicLink}
                disabled={loading}
                className="w-full min-h-11 text-sm font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2"
              >
                Entrar con enlace sin contraseña
              </button>
            </div>
          )}
        </form>
        )}

        <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6" aria-label="Qué encontrarás">
          {PUNTOS_CONFIANZA.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
              <span className="w-8 h-8 shrink-0 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Icon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>

      </main>
    </div>
  );
}
