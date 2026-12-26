import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import {
  ALL_TOPICS,
  STATE_LABELS,
  flushConceptEvents,
  pendingConceptEvents,
  calibrationMessage,
  isConceptAnswerFeedback,
  loadCalibration,
  loadConceptProgress,
  loadStepQuestion,
  loadConceptSession,
  recordConceptEvent,
  rejectedConceptEvents,
  supportsCrossTabCoordination,
  type Confidence,
  type ConceptProgress,
  type ConceptSessionItem,
  type SelfGrade,
  type VisibleState,
} from '../lib/conceptEngine';
import { newAttemptKey } from '../lib/saveAttemptToServer';
import { useActiveTimer } from '../hooks/useActiveTimer';
import { validResponseMs } from '../utils/activeTimer';
import { optionLetter, shuffleQuestionOptions } from '../utils/shuffleOptions';
import { hayVentanaModal, leerAtajo } from '../utils/atajosEstudio';
import ReportQuestionButton from './ReportQuestionButton';
import { startStudySession, finishStudySession } from '../lib/studySession';
import SessionCelebration from './SessionCelebration';
import { useStudyStreak } from '../lib/streak';
import FuenteOficial from './FuenteOficial';

interface Props {
  userId: string;
  onExit: () => void;
  /** Tema concreto (id de topics) o ALL_TOPICS para la sesión mezclada. */
  topicId?: number | null;
  /** Textos de la cabecera de inicio. */
  etiqueta?: string;
  titulo?: string;
}

/** Tras un fallo, la pregunta más fácil del mismo concepto se intercala a esta distancia (no justo después). */
const ESCALERA_SEPARACION = 2;
const ESCALERA_TIMEOUT_MS = 8_000;

/** Tiempo de la sesión (informe de alumnos, 18/11/2026): 10, 25 o 60 minutos, o sin límite. */
export const SESSION_TIMES = [
  { minutes: 10, label: '10 min', hint: 'Lo justo para no perder lo que ya sabes.' },
  { minutes: 25, label: '25 min', hint: 'Un bloque de estudio: repasos pendientes y conceptos nuevos.' },
  { minutes: 60, label: '60 min', hint: 'Sesión larga: avanzas temario después de repasar.' },
  { minutes: null, label: 'Ilimitado', hint: 'Sigues hasta que pulses «Terminar sesión» o no quede nada que estudiar.' },
] as const;
type SessionMinutes = (typeof SESSION_TIMES)[number]['minutes'];
const DEFAULT_MINUTES: SessionMinutes = 25;
/** El servidor acota el presupuesto a 180 min (_concept_session): «Ilimitado» pide el máximo. */
const UNLIMITED_BUDGET = 180;
const MINUTES_KEY = 'bomberopro:concept-minutes:v1';

function readSavedMinutes(): SessionMinutes {
  try {
    const raw = window.localStorage.getItem(MINUTES_KEY);
    if (raw === 'ilimitado') return null;
    const n = Number(raw);
    return SESSION_TIMES.find(t => t.minutes === n)?.minutes ?? DEFAULT_MINUTES;
  } catch { return DEFAULT_MINUTES; }
}

function saveMinutes(m: SessionMinutes) {
  try { window.localStorage.setItem(MINUTES_KEY, m === null ? 'ilimitado' : String(m)); } catch { /* sin almacenamiento: solo esta vez */ }
}
/** Botones de confianza del test, de izquierda a derecha (teclas 1, 2 y 3). */
const CONFIANZAS = [['alta', 'Lo sé'], ['media', 'Creo que sí'], ['baja', 'Me la juego']] as const;
/** Notas de la tarjeta de recuerdo, de izquierda a derecha (teclas 1, 2 y 3). */
const NOTAS_RECUERDO: readonly SelfGrade[] = ['no', 'dude', 'si'];

/** Ayuda de teclado: solo con ratón o panel táctil de precisión (ordenador), nunca en el móvil. */
function AyudaTeclado({ children }: { children: ReactNode }) {
  return <p className="mt-3 hidden text-xs text-slate-500 pointer-fine:block" data-testid="ayuda-teclado">{children}</p>;
}
function Tecla({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-sans text-[11px] font-semibold text-slate-700">{children}</kbd>;
}

const ORDER: VisibleState[] = ['consolidado', 'dominado', 'aprendiendo', 'debil', 'por_aprender'];

/** Barra de progreso del tema por estado de los conceptos (capa 2: progreso). */
function ProgressBar({ p }: { p: ConceptProgress }) {
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        {ORDER.map(s => (p[s] > 0 ? (
          <div key={s} className={STATE_LABELS[s].color} style={{ width: `${(p[s] / p.total) * 100}%` }} />
        ) : null))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        {ORDER.map(s => (
          <li key={s} className="flex items-center gap-1.5">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${STATE_LABELS[s].color}`} aria-hidden="true" />
            {STATE_LABELS[s].label}: <strong className="text-slate-800">{p[s]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ConceptStudy({ userId, onExit, topicId = ALL_TOPICS, etiqueta = 'Estudiar hoy · Todos tus temas preparados', titulo = 'Tu sesión de hoy' }: Props) {
  const [phase, setPhase] = useState<'inicio' | 'cargando' | 'sesion' | 'fin'>('inicio');
  // Racha de la cuenta: se lee al terminar la sesión (migración 24).
  const streak = useStudyStreak(phase === 'fin');
  const [minutes, setMinutesState] = useState<SessionMinutes>(readSavedMinutes);
  const setMinutes = (m: SessionMinutes) => { setMinutesState(m); saveMinutes(m); };
  const [progress, setProgress] = useState<ConceptProgress | null>(null);
  const [items, setItems] = useState<ConceptSessionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [staging, setStaging] = useState(false);
  const ownerRef = useRef(userId);
  ownerRef.current = userId;
  const [pendingSave, setPendingSave] = useState(0);
  const [rejectedSave, setRejectedSave] = useState(0);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const [volatileSaveFailure, setVolatileSaveFailure] = useState(false);
  const [stats, setStats] = useState({ tests: 0, aciertos: 0, nuevos: 0, recuerdos: 0, omitidos: 0 });
  const [calibracion, setCalibracion] = useState<string | null>(null);
  const sessionId = useRef<string>(newAttemptKey());
  const sessionFinished = useRef(false);
  const sessionEpoch = useRef(0);
  const [recoveryPending, setRecoveryPending] = useState(false);
  const [recoveryNote, setRecoveryNote] = useState<string | null>(null);

  // Por ítem
  const [revealed, setRevealed] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [answered, setAnswered] = useState(false);
  const [testFeedback, setTestFeedback] = useState<{
    correct: boolean; correct_answer: string; explanation: string | null; concept_respuesta: string | null;
  } | null>(null);
  const [pendingTestChoice, setPendingTestChoice] = useState<string | null>(null);
  const testEventId = useRef(newAttemptKey());
  const testResponseMs = useRef<number | null>(null);
  const testConfidence = useRef<Confidence | null>(null);
  // Tiempo ACTIVO del elemento actual (se pausa con la pestaña oculta); más de 2 min = sin dato (null).
  // Se reinicia a mano al cambiar de elemento (resetItem).
  const timer = useActiveTimer('concepto', { running: true });

  const refreshProgress = async () => {
    const owner = userId;
    try { const data = await loadConceptProgress(topicId, userId); if (ownerRef.current === owner) setProgress(data); } catch { /* se muestra sin progreso */ }
  };

  useEffect(() => {
    let active = true;
    sessionEpoch.current += 1;
    setRecoveryPending(false); setRecoveryNote(null);
    setPhase('inicio'); setItems([]); setProgress(null); setStaging(false);
    setStats({ tests: 0, aciertos: 0, nuevos: 0, recuerdos: 0, omitidos: 0 });
    const retry = async () => {
      const pending = await flushConceptEvents(userId);
      if (!active) return;
      setPendingSave(pending);
      setRejectedSave(rejectedConceptEvents(userId));
    };
    void retry();
    void refreshProgress();
    const changed = (event: StorageEvent) => {
      if (!active || !event.key?.startsWith('bomberopro:concept-events:v1')) return;
      const pending = pendingConceptEvents(userId);
      setPendingSave(pending);
      setRejectedSave(rejectedConceptEvents(userId));
      if (pending === 0) void refreshProgress();
    };
    window.addEventListener('storage', changed);
    window.addEventListener('online', retry);
    const timer = window.setInterval(() => { void retry(); }, 30_000);
    return () => { active = false; sessionEpoch.current += 1; window.clearInterval(timer); window.removeEventListener('online', retry); window.removeEventListener('storage', changed); };
  }, [userId, topicId]);

  const item = items[idx];
  // Solo se baraja al cambiar de elemento: intercalar uno nuevo (escalera) no debe reordenar las opciones visibles.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const options = useMemo(() => (item?.options ? shuffleQuestionOptions({ options: item.options }).options : []), [item?.pos, item?.question_id]);

  const resetItem = () => {
    setRevealed(false); setChosen(null); setConfidence(null); setAnswered(false);
    setRecoveryNote(null);
    setTestFeedback(null); setPendingTestChoice(null); testEventId.current = newAttemptKey();
    testResponseMs.current = null; testConfidence.current = null;
    timer.reset();
  };

  const start = async () => {
    setPhase('cargando'); setError(null);
    try {
      const data = await loadConceptSession(topicId, minutes ?? UNLIMITED_BUDGET, userId);
      if (ownerRef.current !== userId) return;
      if (data.length === 0) {
        setError('Hoy no tienes nada pendiente en este tema. Vuelve mañana.');
        setPhase('inicio');
        return;
      }
      sessionEpoch.current += 1;
      sessionId.current = newAttemptKey();
      sessionFinished.current = false;
      // Registro de la sesión para medir cuántas se terminan (mejor esfuerzo, nunca bloquea).
      void startStudySession(sessionId.current, 'conceptos', topicId == null ? null : [topicId], data.length);
      setItems(data); setIdx(0); setStats({ tests: 0, aciertos: 0, nuevos: 0, recuerdos: 0, omitidos: 0 }); resetItem();
      setPhase('sesion');
    } catch {
      if (ownerRef.current !== userId) return;
      setError('No se ha podido preparar la sesión. Comprueba la conexión e inténtalo de nuevo.');
      setPhase('inicio');
    }
  };

  const save = async (ev: Parameters<typeof recordConceptEvent>[1]): Promise<boolean> => {
    const owner = userId;
    setStaging(true);
    try {
      const r = await recordConceptEvent(owner, { ...ev, p_session_id: sessionId.current, p_response_ms: validResponseMs(timer.getElapsedMs()) });
      if (ownerRef.current !== owner) return false;
      setPendingSave(r.pending);
      setRejectedSave(r.rejected);
      setLimitNotice(r.limitNotice ?? null);
      if (r.storageUnavailable && !r.saved) setVolatileSaveFailure(true);
      if (r.saved) void refreshProgress();
      return r.saved || (!r.storageUnavailable && r.pending > 0);
    } finally {
      if (ownerRef.current === owner) setStaging(false);
    }
  };

  const finish = () => {
    setPhase('fin');
      if (!sessionFinished.current) { sessionFinished.current = true; void finishStudySession(sessionId.current, 'conceptos'); }
      void refreshProgress();
      const owner = userId;
      void loadCalibration(topicId, userId).then(c => { if (ownerRef.current === owner) setCalibracion(calibrationMessage(c)); });
  };

  const next = () => {
    if (recoveryPending || staging) return;
    if (idx + 1 >= items.length) { finish(); return; }
    setIdx(i => i + 1);
    resetItem();
  };

  const onFicha = async () => {
    if (staging) return;
    if (await save({ p_concept_id: item.concept_id, p_kind: 'ficha' })) {
      setStats(s => ({ ...s, nuevos: s.nuevos + 1 })); next();
    }
  };

  const onRecall = async (g: SelfGrade) => {
    if (staging) return;
    if (await save({ p_concept_id: item.concept_id, p_kind: 'recuerdo', p_self_grade: g })) {
      setStats(s => ({ ...s, recuerdos: s.recuerdos + 1 }));
      next();
    }
  };

  /**
   * Envía la respuesta del test. La confianza se elige con el mismo botón que envía (un paso
   * menos por pregunta); en un reintento sin red se reutilizan la opción y la confianza de la
   * primera vez para que el servidor califique una sola vez.
   */
  const onConfirmTest = async (conf: Confidence | null = confidence) => {
    if (!chosen || !conf || staging || item.question_id == null) return;
    if (confidence == null) setConfidence(conf);
    const owner = userId;
    const epoch = sessionEpoch.current;
    const selectedOption = pendingTestChoice ?? chosen;
    if (testResponseMs.current == null) testResponseMs.current = validResponseMs(timer.getElapsedMs());
    if (testConfidence.current == null) testConfidence.current = conf;
    // El mismo ID, opción, confianza y duración en todos los reintentos: el servidor califica UNA vez.
    setPendingTestChoice(selectedOption);
    setStaging(true);
    try {
      const r = await recordConceptEvent(owner, {
        p_client_event_id: testEventId.current,
        p_concept_id: item.concept_id,
        p_kind: 'test',
        p_question_id: item.question_id,
        p_selected_option: selectedOption,
        p_confidence: testConfidence.current,
        p_session_id: sessionId.current,
        p_response_ms: testResponseMs.current,
      });
      if (ownerRef.current !== owner || sessionEpoch.current !== epoch) return;
      setPendingSave(r.pending);
      setRejectedSave(r.rejected);
      setLimitNotice(r.limitNotice ?? null);
      if (r.storageUnavailable && !r.saved) setVolatileSaveFailure(true);
      if (r.saved && isConceptAnswerFeedback(r.data)) {
        setTestFeedback(r.data);
        setAnswered(true);
        setStats(s => ({ ...s, tests: s.tests + 1, aciertos: s.aciertos + (r.data.correct ? 1 : 0) }));
        void refreshProgress();
        // La recuperación debe resolverse antes de poder finalizar la sesión.
        if (!r.data.correct) await intercalarEscalera(item, epoch);
      }
      // Una respuesta sin confirmación/feedback no se presenta como corregida.
      // Permanece fija para reintentar con la misma clave cuando regrese la red.
    } finally {
      if (ownerRef.current === owner && sessionEpoch.current === epoch) setStaging(false);
    }
  };

  /** Otra pregunta del concepto, si existe; el servidor puede devolver igual dificultad. */
  const intercalarEscalera = async (fallado: ConceptSessionItem, epoch: number) => {
    const owner = userId;
    setRecoveryPending(true);
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const step = await Promise.race([
        loadStepQuestion(fallado.concept_id, fallado.question_id, userId),
        new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), ESCALERA_TIMEOUT_MS); }),
      ]);
      if (ownerRef.current !== owner || sessionEpoch.current !== epoch) return;
      if (!step) {
        setRecoveryNote('No se ha podido añadir otra pregunta de este concepto. Puedes continuar; tu respuesta ya está guardada.');
        return;
      }
      setItems(prev => {
        const failedAt = prev.findIndex(x => x.pos === fallado.pos);
        if (failedAt < 0 || prev.some(x => x.question_id === step.question_id && x.motivo === 'ESCALERA')) return prev;
        const at = Math.min(failedAt + 1 + ESCALERA_SEPARACION, prev.length);
        const extra: ConceptSessionItem = {
          ...fallado,
          pos: Math.max(...prev.map(x => x.pos)) + 1,
          motivo: 'ESCALERA',
          question_id: step.question_id,
          question: step.question,
          options: step.options,
          explanation: null,
          concept_respuesta: null,
        };
        return [...prev.slice(0, at), extra, ...prev.slice(at)];
      });
    } catch {
      if (ownerRef.current === owner && sessionEpoch.current === epoch) {
        setRecoveryNote('No se ha podido añadir otra pregunta de este concepto. Puedes continuar; tu respuesta ya está guardada.');
      }
    } finally {
      if (timer) clearTimeout(timer);
      if (ownerRef.current === owner && sessionEpoch.current === epoch) setRecoveryPending(false);
    }
  };

  const exit = () => { sessionEpoch.current += 1; onExit(); };

  // Cada paso nuevo empieza arriba (en el móvil se conservaba el desplazamiento de la pantalla anterior
  // y la ficha se abría con su encabezado fuera de la pantalla). Mismo criterio que App.tsx.
  useEffect(() => {
    if (phase !== 'sesion' || typeof window.scrollTo !== 'function') return;
    try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch { /* entornos sin desplazamiento */ }
  }, [phase, idx]);

  // Atajos de teclado (ordenador). El manejador se renueva en cada render para leer el estado
  // actual; el oyente se registra una sola vez.
  const atajoRef = useRef<(e: KeyboardEvent) => void>(() => {});
  atajoRef.current = (e: KeyboardEvent) => {
    if (phase !== 'sesion' || !item || hayVentanaModal()) return;
    const a = leerAtajo(e, item.formato === 'test' ? options.length : 0);
    if (!a) return;
    if (item.formato === 'ficha') {
      if (a.tipo !== 'principal') return;
      e.preventDefault();
      if (!revealed) setRevealed(true); else void onFicha();
    } else if (item.formato === 'recuerdo') {
      if (!revealed) {
        if (a.tipo === 'principal') { e.preventDefault(); setRevealed(true); }
      } else if (a.tipo === 'fila' && a.indice < NOTAS_RECUERDO.length) {
        e.preventDefault(); void onRecall(NOTAS_RECUERDO[a.indice]);
      }
    } else if (item.formato === 'test') {
      if (answered) {
        if (a.tipo === 'principal') { e.preventDefault(); next(); }
      } else if (pendingTestChoice) {
        if (a.tipo === 'principal') { e.preventDefault(); void onConfirmTest(); }
      } else if (a.tipo === 'opcion') {
        e.preventDefault(); setChosen(options[a.indice]);
      } else if (a.tipo === 'fila' && a.indice < CONFIANZAS.length && chosen) {
        e.preventDefault(); void onConfirmTest(CONFIANZAS[a.indice][0]);
      }
    }
  };
  useEffect(() => {
    const oyente = (e: KeyboardEvent) => atajoRef.current(e);
    window.addEventListener('keydown', oyente);
    return () => window.removeEventListener('keydown', oyente);
  }, []);

  const header = (
    <div className="mb-4 flex items-center justify-between">
      <button type="button" onClick={exit} className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al inicio
      </button>
      {phase === 'sesion' && (minutes === null
        ? (
          <button type="button" onClick={finish} disabled={staging || recoveryPending}
            className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
            Terminar sesión <span className="font-normal text-slate-500">· {idx + 1} de {items.length}</span>
          </button>
        )
        : <span className="text-sm text-slate-500">{idx + 1} de {items.length}</span>)}
    </div>
  );

  const saveNote = (
    <>
      {staging && <p role="status" className="mt-3 text-sm text-slate-600">{recoveryPending ? 'Preparando otra pregunta…' : 'Guardando respuesta…'}</p>}
      {recoveryNote && <p role="status" className="mt-3 text-sm text-slate-600">{recoveryNote}</p>}
      {!supportsCrossTabCoordination() && <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Usa una sola pestaña de estudio en este navegador para mantener tus respuestas sincronizadas.
      </p>}
      {volatileSaveFailure && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-900">
        No se pudo guardar una respuesta ni conservarla en este dispositivo. Comprueba el almacenamiento y la conexión antes de seguir.
      </p>}
      {rejectedSave > 0 && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-900">
        {rejectedSave} respuestas no se pudieron registrar. Se conservan en este dispositivo para revisión.
      </p>}
      {pendingSave > rejectedSave && !volatileSaveFailure && <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
        {limitNotice
          ? <>{limitNotice} Tu respuesta queda guardada en este dispositivo y se corregirá entonces.</>
          : <>{pendingSave - rejectedSave} respuestas pendientes de confirmar. Se reintentará el envío al recuperar la conexión.</>}
      </p>}
    </>
  );

  if (phase === 'inicio' || phase === 'cargando') {
    return (
      <div className="mx-auto max-w-2xl">
        {header}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">{etiqueta}</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">{titulo}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Estudias conceptos, no preguntas sueltas. BomberoPro decide qué toca hoy: primero lo que estás a punto de olvidar, después conceptos nuevos.
          </p>
          {progress && <div className="mt-5"><ProgressBar p={progress} /></div>}
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-slate-800">¿Cuánto tiempo tienes?</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SESSION_TIMES.map(t => (
                <button key={t.label} type="button" aria-pressed={minutes === t.minutes} onClick={() => setMinutes(t.minutes)}
                  className={`min-h-12 rounded-xl border-2 px-2 text-base font-bold ${minutes === t.minutes ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-600" data-testid="tiempo-sesion-detalle">
              {SESSION_TIMES.find(t => t.minutes === minutes)?.hint}
            </p>
          </fieldset>
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
          <button type="button" onClick={start} disabled={phase === 'cargando'}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-base font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
            {phase === 'cargando' ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Preparando…</> : 'Empezar'}
          </button>
          {saveNote}
        </div>
      </div>
    );
  }

  if (phase === 'fin') {
    return (
      <div className="mx-auto max-w-2xl">
        {header}
        <SessionCelebration
          titulo="¡Sesión terminada!"
          mensaje={`${stats.tests > 0 && stats.aciertos / stats.tests >= 0.8 ? '¡Gran trabajo! ' : ''}Lo que has fallado volverá pronto; lo que sabes, más adelante.`}
          stats={[
            { label: 'Nuevos', value: String(stats.nuevos), tone: 'indigo' },
            { label: 'Aciertos', value: `${stats.aciertos}/${stats.tests}`, tone: 'emerald' },
            { label: 'Acierto', value: stats.tests > 0 ? `${Math.round((stats.aciertos / stats.tests) * 100)}%` : '—', tone: 'amber' },
          ]}
          streak={streak}
          primary={{ label: 'Otra sesión', onClick: () => setPhase('inicio') }}
          secondary={{ label: 'Volver al inicio', onClick: exit }}
        >
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700" data-testid="desglose-sesion">
            Has trabajado {stats.nuevos + stats.tests + stats.recuerdos} {stats.nuevos + stats.tests + stats.recuerdos === 1 ? 'paso' : 'pasos'}: {stats.nuevos} {stats.nuevos === 1 ? 'concepto nuevo' : 'conceptos nuevos'}, {stats.tests} {stats.tests === 1 ? 'pregunta de comprobación' : 'preguntas de comprobación'} y {stats.recuerdos} {stats.recuerdos === 1 ? 'ejercicio de recuerdo' : 'ejercicios de recuerdo'}.{stats.omitidos > 0 && <> {stats.omitidos} {stats.omitidos === 1 ? 'paso omitido' : 'pasos omitidos'} tras reportar preguntas sin responder.</>} El porcentaje de aciertos solo cuenta las preguntas de comprobación, no todos los pasos.
          </p>
          <p className="sr-only">{stats.nuevos} conceptos nuevos · {stats.aciertos} de {stats.tests} preguntas bien.</p>
          {calibracion && <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900" data-testid="calibracion">{calibracion}</p>}
          {progress && <div className="text-left"><ProgressBar p={progress} /></div>}
          {saveNote}
        </SessionCelebration>
      </div>
    );
  }

  const source = (
    <p className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Fuente: <FuenteOficial fuente={item.fuente} extra={item.pagina ? `, página ${item.pagina}` : ''} /></span>
    </p>
  );

  return (
    <div className="mx-auto max-w-2xl">
      {header}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-formato={item.formato} data-concept={item.concept_id}>
        {item.formato === 'ficha' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Concepto nuevo</p>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{item.concept_pregunta}</h2>
            {!revealed ? (
              <>
                {/* Pregunta previa: intentar responder antes de leer (aunque se falle) hace que la
                    respuesta se recuerde mejor que leyéndola directamente. Sin nota ni penalización. */}
                <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900" data-testid="pregunta-previa">
                  Antes de leer, intenta responder de memoria o adivina. Aunque falles, así lo recordarás mejor. No cuenta como error.
                </p>
                <button type="button" onClick={() => setRevealed(true)} className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white">Ver respuesta</button>
                <AyudaTeclado>Teclado: <Tecla>Intro</Tecla> ver respuesta.</AyudaTeclado>
              </>
            ) : (
              <>
                <p className="mt-3 text-base text-slate-800">{item.concept_respuesta}</p>
                {source}
                <button type="button" onClick={onFicha} disabled={staging} className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white">Entendido</button>
                <AyudaTeclado>Teclado: <Tecla>Intro</Tecla> entendido.</AyudaTeclado>
              </>
            )}
          </>
        )}

        {item.formato === 'recuerdo' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Recuerda sin mirar</p>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{item.concept_pregunta}</h2>
            {!revealed ? (
              <>
                <button type="button" onClick={() => setRevealed(true)} className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white">
                  Mostrar respuesta
                </button>
                <AyudaTeclado>Teclado: <Tecla>Intro</Tecla> mostrar respuesta.</AyudaTeclado>
              </>
            ) : (
              <>
                <p className="mt-3 text-base text-slate-800">{item.concept_respuesta}</p>
                {source}
                <p className="mt-5 text-sm font-semibold text-slate-700">¿Lo sabías?</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <button type="button" disabled={staging} onClick={() => onRecall('no')} className="rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-700">No lo sabía</button>
                  <button type="button" disabled={staging} onClick={() => onRecall('dude')} className="rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-sm font-semibold text-amber-800">Dudé</button>
                  <button type="button" disabled={staging} onClick={() => onRecall('si')} className="rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-800">Lo sabía</button>
                </div>
                <AyudaTeclado>Teclado: <Tecla>1</Tecla> no lo sabía · <Tecla>2</Tecla> dudé · <Tecla>3</Tecla> lo sabía.</AyudaTeclado>
              </>
            )}
          </>
        )}

        {item.formato === 'test' && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              {item.motivo === 'ESCALERA' ? 'Vuelve a practicar este concepto'
                : item.motivo === 'VERIFICAR' ? 'Dijiste que lo sabías: compruébalo'
                : item.motivo === 'ERROR_RECIENTE' ? 'Lo fallaste hace poco'
                : item.motivo === 'BAJA_NIVEL' ? 'Afianza la base de este apartado'
                : item.motivo === 'REPASO_VENCIDO' ? 'Repaso programado: tocaba volver a verlo'
                : item.motivo === 'NUEVO_RECUPERACION' ? 'Primera recuperación del concepto recién estudiado'
                : 'Comprueba lo aprendido'}
            </p>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{item.question}</h2>
            <div className="mt-2 flex justify-end"><ReportQuestionButton questionId={item.question_id} onReported={() => {
              if (recoveryPending || staging) return;
              if (!answered) setStats(s => ({ ...s, omitidos: s.omitidos + 1 }));
              next();
            }} /></div>
            <div className="mt-4 flex flex-col gap-2" role="radiogroup" aria-label="Opciones">
              {options.map((opt, idx) => {
                const isSel = chosen === opt;
                const isOk = answered && opt === testFeedback?.correct_answer;
                let cls = 'border-slate-200 bg-white';
                if (answered && isOk) cls = 'border-emerald-500 bg-emerald-50';
                else if (answered && isSel) cls = 'border-red-500 bg-red-50';
                else if (isSel) cls = 'border-indigo-600 bg-indigo-50';
                return (
                  <button key={opt} type="button" role="radio" aria-checked={isSel} disabled={answered || !!pendingTestChoice}
                    onClick={() => setChosen(opt)} className={`rounded-xl border p-3 text-left text-sm ${cls}`}>
                    <span className="font-bold mr-1" aria-hidden="true">{optionLetter(idx)})</span>{opt}
                  </button>
                );
              })}
            </div>
            {!answered && chosen && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-700">¿Cómo de seguro estás? <span className="font-normal text-slate-500">Al elegir, se corrige.</span></p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {CONFIANZAS.map(([v, l]) => (
                    <button key={v} type="button" aria-pressed={confidence === v} disabled={!!pendingTestChoice || staging} onClick={() => { void onConfirmTest(v); }}
                      className={`min-h-11 rounded-xl border-2 py-2 text-sm font-bold ${confidence === v ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {answered && (
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-800">
                <p className="flex items-center gap-2 font-bold">
                  {testFeedback?.correct
                    ? <><CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" /> Correcto</>
                    : <><XCircle className="h-5 w-5 text-red-600" aria-hidden="true" /> No es correcto</>}
                </p>
                <p className="mt-2"><strong>Concepto:</strong> {testFeedback?.concept_respuesta}</p>
                {testFeedback?.explanation && <p className="mt-2 text-slate-600">{testFeedback.explanation}</p>}
                {source}
              </div>
            )}
            {!answered ? (
              <>
                {pendingTestChoice && <p role="status" className="mt-3 text-sm text-amber-800">
                  Respuesta pendiente de confirmación. Reintenta cuando tengas conexión; no se cambiará tu elección.
                </p>}
                {pendingTestChoice ? (
                  <button type="button" onClick={() => { void onConfirmTest(); }} disabled={staging}
                    className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white disabled:opacity-50">
                    Reintentar comprobación
                  </button>
                ) : (
                  <AyudaTeclado>Teclado: <Tecla>A</Tecla> <Tecla>B</Tecla> <Tecla>C</Tecla> elegir · <Tecla>1</Tecla> lo sé · <Tecla>2</Tecla> creo que sí · <Tecla>3</Tecla> me la juego.</AyudaTeclado>
                )}
              </>
            ) : (
              <>
                <button type="button" onClick={next} disabled={staging} className="mt-6 w-full rounded-xl bg-slate-900 py-3 font-bold text-white">Siguiente</button>
                <AyudaTeclado>Teclado: <Tecla>Intro</Tecla> siguiente.</AyudaTeclado>
              </>
            )}
          </>
        )}
        {saveNote}
      </div>
    </div>
  );
}
