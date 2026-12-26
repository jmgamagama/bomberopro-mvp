import { getLocalDataOwner, readOwned, writeOwned } from '../utils/localOwner';
import GuestSignupPrompt from './GuestSignupPrompt';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import AvisoGuardadoFichas from './AvisoGuardadoFichas';
import { Flame, Play, Eye, EyeOff, CheckCircle2, ListOrdered, BarChart3, Lock, HelpCircle, CalendarClock } from 'lucide-react';
import {
  loadDailyStreak,
  completeDailySession,
  summarizeSession,
  type DailyStreak,
} from '../utils/dailySession';
import RecallGradeButtons from './RecallGradeButtons';
import RecallStats from './RecallStats';
import { localDayNumber } from '../utils/localDate';
import { GRADE_AGAIN, getCardSrs, loadSrs, RecallSaveError, recordRecallGrade, SRS_STORAGE_KEY, type RecallGrade, type SrsStore } from '../utils/recallSrs';
import type { RecallCard } from '../data/recallCards';
import { getAccessibleDecks, canAccessTopic, getVisibleBloques, getVisibleTopic, getVisibleTopics } from '../data/recallRegistry';
import { getPreferredDeckId, setPreferredDeckId } from '../utils/studyPreferences';
import { loadRecallPool, loadRecallPoolForPlan } from '../data/recallCards';
import { canSeeStats, getDailySessionSize, getPlan } from '../utils/plan';
import { limitesPorPlanActivos } from '../config/features';
import {
  estimateSecondsPerCard,
  getDailyMinutes,
  getExamDate,
  isFinalStretch,
  resolveDailySessionSize,
  setDailyMinutes,
  setExamDate,
} from '../utils/studyPlan';
import { loadReviewLog, measuredElapsedMs } from '../utils/recallReviewLog';
import { useActiveTimer } from '../hooks/useActiveTimer';
import ExamDateField from './ExamDateField';
import DailyMinutesField from './DailyMinutesField';
import FuenteOficial from './FuenteOficial';
import { cardKey, pendingKey, pendingContext, pendingLimit, planHoyDelDispositivo, restorePendingState, reviewCount, temaPreferidoValido } from '../utils/planHoy';
import { resumenSesionHoy } from '../utils/sesionHoy';
import { rachaViva, unidadRacha } from '../utils/racha';
import RecordatorioDiario from './RecordatorioDiario';
import VerEnEsquema from './VerEnEsquema';
import { temaNumero } from '../utils/materialEnContexto';
import { sincronizarRecordatorio } from '../lib/recordatorio';
import { quitarPrioridad } from '../utils/planDiario';
import { INITIAL_QUESTIONS } from '../data/initialData';
import { EXAM_CORRECT_POINTS, EXAM_INCORRECT_POINTS } from '../utils/examScoring';
import { formatPoints } from '../utils/formatNumber';

interface DailySessionProps {
  /** Demo o sin cuenta: cambia el aviso de dónde se guarda el repaso. */
  demo?: boolean;
  onNavigateHome: () => void;
  onOpenOrdenaPasos: () => void;
  /** Empieza directamente en la primera ficha (p. ej. al venir de la bienvenida). */
  autoStart?: boolean;
  firstRecall?: boolean;
  /** Abre la página de planes (solo con VITE_FEATURE_PLANES activado). */
  onOpenPlanes?: () => void;
  /** Invitado sin cuenta: al terminar, ofrecer guardar el progreso creando una cuenta. */
  onGuestSignup?: () => void;
  /** Invitado: al terminar, siguiente paso del recorrido = simulacro de muestra (empieza directo). */
  onTryExam?: () => void;
}

type Phase = 'intro' | 'study' | 'done' | 'stats';

// WebKit puede entregar el Web Lock antes de propagar localStorage a otra
// pestaña. Este contador transaccional solo identifica cambios de turno.
// No almacena usuarios, preguntas, respuestas ni tiempos.
function dailyRevision(scope: string, expected?: number): Promise<number | null> {
  return new Promise(resolve => {
    let ended = false;
    const finish = (value: number | null) => {
      ended = true;
      window.clearTimeout(timeout);
      resolve(value);
    };
    const timeout = window.setTimeout(() => finish(null), 1500);
    try {
      const open = indexedDB.open('mira-daily-revision', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('revision');
      open.onerror = open.onblocked = () => finish(null);
      open.onsuccess = () => {
        const db = open.result;
        try {
          if (ended) return;
          const tx = db.transaction('revision', expected === undefined ? 'readonly' : 'readwrite');
          const store = tx.objectStore('revision');
          const read = store.get(scope);
          let result: number | null = null;
          read.onsuccess = () => {
            if (ended) return;
            const current = read.result ?? 0;
            if (expected === undefined) result = current;
            else if (current !== expected) result = -1;
            else {
              result = current + 1;
              store.put(result, scope);
            }
          };
          tx.oncomplete = () => finish(result);
          tx.onabort = () => finish(null);
        } catch {
          finish(null);
        } finally {
          db.close();
        }
      };
    } catch {
      finish(null);
    }
  });
}

export default function DailySession({ onNavigateHome, onOpenOrdenaPasos, autoStart = false, firstRecall = false, onOpenPlanes, demo = true, onGuestSignup, onTryExam }: DailySessionProps) {
  const plan = getPlan();
  const planesOn = limitesPorPlanActivos();
  const planSessionSize = getDailySessionSize(plan);
  // Ritmo propio (registro local) leído al abrir: la sesión de hoy no cambia mientras se estudia.
  const [reviewLog] = useState(() => loadReviewLog());
  const paceEstimate = useMemo(() => estimateSecondsPerCard(reviewLog), [reviewLog]);
  const [minutes, setMinutesState] = useState<number | null>(() => getDailyMinutes());
  const changeMinutes = (value: number | null) => {
    if (!ensureOwner()) return;
    setDailyMinutes(value);
    setMinutesState(getDailyMinutes());
  };
  const sessionSize = resolveDailySessionSize(planSessionSize, minutes, reviewLog, planesOn && plan === 'free');
  const [requestedPhase, setPhase] = useState<Phase | 'auto'>(autoStart ? 'auto' : 'intro');
  const [preferredDeckId, setPreferred] = useState<string | null>(() => getPreferredDeckId());
  const [examDate, setExamDateState] = useState<string | null>(() => getExamDate());
  const changeExamDate = (value: string | null) => {
    if (!ensureOwner()) return;
    setExamDate(value);
    setExamDateState(getExamDate());
  };
  const finalStretch = isFinalStretch(examDate);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState<DailyStreak>(() => loadDailyStreak());
  // Estado de repaso al abrir la pantalla: fija la selección de hoy aunque se autoevalúe durante la sesión.
  const [srsSnapshot] = useState<SrsStore>(() => loadSrs());
  const [liveSrs, setLiveSrs] = useState<SrsStore>(srsSnapshot);
  const [returnPhase, setReturnPhase] = useState<Phase>('intro');
  const today = localDayNumber();

  // Fichas de los mazos del plan, cargadas bajo demanda (un módulo por mazo).
  const [pool, setPool] = useState<RecallCard[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    let alive = true;
    const cardsForSession = firstRecall
      ? loadRecallPool(getAccessibleDecks(plan).filter((deck) => deck.topicId === 'tema1'))
      : loadRecallPoolForPlan(plan);
    cardsForSession.then(
      (cards) => alive && setPool(cards),
      () => {
        if (!alive) return;
        setLoadError(true);
        setPool([]);
      },
    );
    return () => {
      alive = false;
    };
  }, [firstRecall, plan]);

  // Un tema prioritario que el plan no incluye se ignora (reparto equilibrado).
  const preferredTopicRaw = preferredDeckId ? getVisibleTopic(preferredDeckId) : undefined;
  const allowedTopic = preferredTopicRaw && canAccessTopic(preferredTopicRaw, plan) ? preferredTopicRaw : undefined;
  const loadedTopics = useMemo(() => pool && new Set(pool.map(card => card.topicId ?? card.deckId)), [pool]);
  const preferredTopic = allowedTopic && loadedTopics?.has(allowedTopic.id) ? allowedTopic : undefined;
  const effectivePreferred = preferredTopic?.id ?? null;
  // Mantener estable la cola durante el estudio, incluso al cruzar medianoche.
  const [opening] = useState(() => ({
    day: localDayNumber(), owner: getLocalDataOwner(), raw: firstRecall ? null : readOwned(pendingKey),
    srs: readOwned(SRS_STORAGE_KEY),
  }));
  // La posición puede volver a null cuando otra pestaña completa la tanda.
  const expectedSrs = useRef(opening.srs);
  const expectedPending = useRef(opening.raw);
  const [stale, setStale] = useState<string | null>(null);
  function progressIsCurrent() {
    if (!ensureOwner()) return false;
    if (readOwned(SRS_STORAGE_KEY) === expectedSrs.current &&
        (firstRecall || readOwned(pendingKey) === expectedPending.current)) return true;
    setStale('El progreso ha cambiado.');
    return false;
  }
  // Puede llegar un evento de la pantalla anterior antes de que React la desmonte.
  function ensureOwner() {
    if (opening.owner === getLocalDataOwner()) return true;
    onNavigateHome();
    return false;
  }
  // La disponibilidad de red no cambia la preferencia que identifica la tanda guardada.
  const contextFor = (day: number) => pendingContext(day, plan, allowedTopic?.id ?? null, minutes, examDate);
  const context = contextFor(opening.day);
  // Otra pestaña puede cambiar el plan sin tocar la posición ni las notas.
  function planIsCurrent(grading: boolean) {
    if (!progressIsCurrent()) return false;
    if (firstRecall || context === pendingContext(opening.day, getPlan(), temaPreferidoValido(), getDailyMinutes(), getExamDate())) return true;
    setStale(grading ? 'Las preferencias han cambiado. No se guardó esta respuesta.' : 'Las preferencias han cambiado.');
    return false;
  }
  const resumeLimit = pendingLimit(sessionSize, minutes, plan);
  const pendingState = useMemo(() => pool && !firstRecall && opening.owner === getLocalDataOwner()
    ? restorePendingState(opening.raw, pool, context, resumeLimit, srsSnapshot, opening.day)
    : null, [context, firstRecall, opening, pool, resumeLimit, srsSnapshot]);
  const [grades, setGrades] = useState<[number, number, number]>([0, 0, 0]);
  useEffect(() => {
    setGrades(pendingState?.grades ?? [0, 0, 0]);
  }, [pendingState]);
  // Misma selección que «Tu plan de hoy» del Inicio (src/utils/planHoy.ts): prioridades de mañana,
  // tema con más fallos recientes si no se eligió uno, y el reparto de pickDailyRecallSession.
  const session = useMemo(
    () => {
      if (!pool) return [];
      if (firstRecall) return pool.slice(0, 5);
      if (pendingState) return pendingState.cards;
      return planHoyDelDispositivo(pool, { size: sessionSize, srs: srsSnapshot, preferredDeckId: effectivePreferred }).cards;
    },
    // Solo una elección explícita en la portada debe recalcular la tanda. Un array
    // vacío nuevo en cada render la reordenaba al consumir prioridades o cambiar de día.
    [pendingState, effectivePreferred, examDate, firstRecall, pool, sessionSize, srsSnapshot],
  );
  const mix = useMemo(() => summarizeSession(session, srsSnapshot), [session, srsSnapshot]);
  const loading = pool === null;
  // Desde bienvenida, confirmar la alternativa antes de abrir una tanda de otros temas.
  const needsChoice = !firstRecall && !pendingState && !loadError && !loading && allowedTopic && !preferredTopic;
  const phase: Phase = requestedPhase === 'auto' ? (needsChoice ? 'intro' : 'study') : requestedPhase;
  const waitingUntilTomorrow = !loadError && !firstRecall && session.length === 0 &&
    pool !== null && pool.length > 0 && pool.every((card) => {
      const state = getCardSrs(srsSnapshot, card.deckId, card.id);
      return state?.lastGrade === GRADE_AGAIN && state.due === today + 1;
    });
  const emptyMessage = waitingUntilTomorrow
    ? 'Las fichas que has fallado vuelven mañana. Vuelve a abrir la sesión entonces.'
    : 'No hay fichas disponibles para la sesión de hoy.';
  const loadFailure = 'No se han podido cargar las fichas. Comprueba la conexión y vuelve a intentarlo.';

  const changePreferredDeck = (id: string) => {
    if (!ensureOwner()) return;
    setPhase('intro');
    const next = id === 'todos' ? null : id;
    setPreferredDeckId(next);
    setPreferred(next);
  };
  const current: RecallCard | undefined = session[index];
  const sessionTopics = useMemo(
    () => getVisibleTopics().filter((topic) => session.some((card) => card.topicId === topic.id)),
    [session],
  );
  // Fin de sesión: cuántas fichas de hoy vuelven mañana (solo lectura del estado guardado).
  // Misma cifra que «Tu plan de hoy» del Inicio (resumenSesionHoy: todo lo que toca mañana, incluidas las prioridades).
  const dueTomorrow = useMemo(() => resumenSesionHoy(new Date(), liveSrs).manana, [liveSrs]);
  const progressLabel = session.length === 0 ? '0 / 0' : `${index + 1} / ${session.length}`;
  const completedSessionTotal = pendingState?.total ?? session.length;

  const startSession = () => {
    if (!planIsCurrent(false)) return;
    setPhase('study');
    setIndex(0);
    setRevealed(false);
  };

  const openStats = (from: Phase) => {
    setReturnPhase(from);
    setPhase('stats');
  };

  // El ritmo por ficha excluye la carga inicial y el tiempo en segundo plano.
  const activeTimer = useActiveTimer(current, { running: phase === 'study' && !!current });

  // Si el guardado local falla, la ficha se queda y se puede reintentar (recordRecallGrade lanza RecallSaveError).
  const [failedGrade, setFailedGrade] = useState<RecallGrade | null>(null);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);
  // undefined = sin reintento. null = falta borrar la posición al terminar.
  const [unsavedPosition, setUnsavedPosition] = useState<string | null>();
  const savePosition = (value: string | null) => {
    if (!progressIsCurrent()) return;
    // Un segundo intento de posición nunca vuelve a escribir la nota.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        writeOwned(pendingKey, value);
        if (readOwned(pendingKey) !== value) {
          setStale('El progreso ha cambiado.');
          return;
        }
        expectedPending.current = value;
        setUnsavedPosition(undefined);
        return true;
      } catch {
        if (!progressIsCurrent()) return;
      }
    }
    // Conservar la cola anterior si sus contadores permiten descartar lo ya valorado.
    // Una posición antigua sin contadores podría volver a ofrecer la misma ficha.
    if (value !== null && expectedPending.current) {
      try {
        const previous = JSON.parse(expectedPending.current);
        if (previous?.context === JSON.parse(value).context && Array.isArray(previous.counts) &&
            previous.counts.length === previous.keys?.length && previous.counts.every(Number.isSafeInteger)) {
          setUnsavedPosition(value);
          return;
        }
      } catch { /* posición ilegible */ }
      try {
        writeOwned(pendingKey, null);
        if (readOwned(pendingKey) === null) expectedPending.current = null;
      } catch { /* almacenamiento inaccesible */ }
      if (!progressIsCurrent()) return;
    }
    setUnsavedPosition(value === null && expectedPending.current === null ? undefined : value);
  };
  const writing = useRef(false);
  const pendingLock = useRef<AbortController | null>(null);
  const answerTime = useRef<number | undefined>(undefined);
  const revision = useRef<Promise<number | null> | null>(null);
  const canSave = useRef<Promise<boolean> | null>(null);
  const scope = demo ? 'demo' : 'account';
  const mounted = useRef(false);
  const [saving, setSaving] = useState(false);
  const [writeFailed, setWriteFailed] = useState(false);
  React.useLayoutEffect(() => {
    mounted.current = true;
    const lifetime = new AbortController();
    // Incluso leer window.indexedDB puede lanzar SecurityError. Acceder solo dentro de dailyRevision.
    if (typeof navigator.locks?.request === 'function') {
      revision.current = dailyRevision(scope);
      // Si una vista no puede comparar revisiones, no debe compartir la tanda
      // con otra vista. Esta reserva no bloquea la cola de escrituras.
      canSave.current = revision.current.then(version => new Promise<boolean>(resolve => {
        const { signal } = lifetime;
        if (signal.aborted) return resolve(false);
        void navigator.locks.request('mira:daily-view:' + scope, {
          mode: version === null ? 'exclusive' : 'shared', ifAvailable: true,
        }, lock => {
          if (!lock || signal.aborted) return resolve(false);
          resolve(true);
          return new Promise<void>(release => {
            signal.addEventListener('abort', () => release(), { once: true });
          });
        }).catch(() => resolve(false));
      }));
    }
    return () => {
      mounted.current = false;
      lifetime.abort();
      pendingLock.current?.abort();
    };
  }, [scope]);

  // La comprobación de la versión y todas las escrituras deben compartir el turno.
  // Sin Web Locks se conserva la detección de progreso ya guardado.
  const withSessionLock = async (write: () => void, grade?: RecallGrade) => {
    if (writing.current || !ensureOwner()) return;
    if (grade !== undefined && failedGrade === null) answerTime.current = measuredElapsedMs(0, activeTimer.getElapsedMs());
    writing.current = true;
    const controller = new AbortController();
    let timer: number | undefined;
    try {
      if (!navigator.locks?.request) return write();
      pendingLock.current = controller;
      setSaving(true);
      timer = window.setTimeout(() => controller.abort(), 5000);
      await navigator.locks.request('mira:daily-recall', { signal: controller.signal }, async () => {
        window.clearTimeout(timer);
        if (revision.current) {
          const expected = await revision.current;
          if (!mounted.current || controller.signal.aborted || !progressIsCurrent()) return;
          const reserved = await canSave.current;
          if (!mounted.current || controller.signal.aborted || !ensureOwner()) return;
          if (!reserved) {
            setStale('El progreso ha cambiado o hay otro repaso abierto. No se guardó este cambio. Cierra las demás pestañas de repaso.');
            return;
          }
          if (expected !== null) {
            const next = await dailyRevision(scope, expected);
            if (!mounted.current || controller.signal.aborted || !ensureOwner()) return;
            if (next === -1) {
              setStale('El progreso ha cambiado.');
              return;
            }
            if (next === null) {
              setWriteFailed(true);
              return;
            }
            revision.current = Promise.resolve(next);
          }
        }
        if (mounted.current && !controller.signal.aborted) write();
      });
    } catch {
      if (!mounted.current) return;
      // Solo se cancela la espera previa a escribir. La posición ya tiene su propio reintento.
      if (controller.signal.aborted) {
        if (grade !== undefined && progressIsCurrent()) {
          setFailedGrade(grade);
          setSaveErrorMessage('La respuesta sigue sin guardarse. Cierra las otras pestañas de repaso y vuelve a intentarlo.');
        }
        return;
      }
      // No repetir una nota si la escritura pudo empezar antes del error.
      setWriteFailed(true);
    } finally {
      window.clearTimeout(timer);
      pendingLock.current = null;
      writing.current = false;
      if (mounted.current) setSaving(false);
    }
  };
  const handleGrade = (grade: RecallGrade) => withSessionLock(() => {
    // También cubre el reintento de una nota que no se pudo guardar.
    if (!planIsCurrent(true)) return;
    if (current?.deckId) {
      const reviewedAt = new Date();
      try {
        recordRecallGrade(current.deckId, current.id, grade, reviewedAt, answerTime.current);
        expectedSrs.current = readOwned(SRS_STORAGE_KEY);
        quitarPrioridad(current.deckId, current.id);
      } catch (err) {
        if (!(err instanceof RecallSaveError)) throw err;
        setFailedGrade(grade);
        setSaveErrorMessage(err.message);
        return;
      }
      if (!firstRecall && opening.owner === getLocalDataOwner()) {
        const remaining = session.slice(index + 1);
        const nextGrades: [number, number, number] = [grades[0], grades[1], grades[2]];
        nextGrades[grade] += 1;
        savePosition(remaining.length ? JSON.stringify({
          // La cola en pantalla permanece estable, pero Inicio retoma la tanda del día de la última nota.
          context: contextFor(localDayNumber(reviewedAt)),
          keys: remaining.map(cardKey), counts: remaining.map(card => reviewCount(srsSnapshot, card)),
          grades: nextGrades, partial: pendingState?.partial, total: pendingState?.total ?? session.length,
        }) : null);
      }
      setLiveSrs(loadSrs());
    }
    setFailedGrade(null);
    setSaveErrorMessage(null);
    setGrades((g) => {
      const next: [number, number, number] = [g[0], g[1], g[2]];
      next[grade] += 1;
      return next;
    });
    handleNext();
  }, grade);

  const handleNext = () => {
    if (index + 1 >= session.length) {
      if (!firstRecall) {
        setStreak(completeDailySession());
        sincronizarRecordatorio();
      }
      setPhase('done');
      return;
    }
    setIndex((i) => i + 1);
    setRevealed(false);
  };

  if (stale || writeFailed) return (
    <section id="daily-session-root" className="mx-auto max-w-md space-y-4 p-5 text-center">
      <p role="alert">{writeFailed ? 'No se pudo confirmar el guardado.' : stale} Vuelve a Inicio y abre de nuevo el repaso para continuar con los datos actuales.</p>
      <button type="button" className="min-h-11 px-4 font-bold text-indigo-700" onClick={onNavigateHome}>Volver a Inicio</button>
    </section>
  );
  return (
    <div className="mx-auto mt-2 max-w-3xl space-y-6 sm:mt-8" id="daily-session-root">
      <AvisoGuardadoFichas demo={demo} />
      {phase === 'intro' && (
        <section className="space-y-6 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm sm:rounded-3xl sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 shadow-inner">
            <Flame className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black tracking-tight text-slate-800">Sesión diaria</h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-500">
              {pendingState
                ? 'Retoma la tanda donde la dejaste. La estimación de tiempo y fichas se aplica a las tandas nuevas.'
                : `Hasta ${sessionSize} fichas de repaso de todos los temas disponibles. Sin opciones de examen: intenta recordar y revela la respuesta.`}
            </p>
            {planesOn && plan === 'free' && (
              <p className="mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900" id="daily-session-plan">
                Plan Gratis: {planSessionSize} fichas al día del tema 1 (Constitución). Con Pro, sesión completa de 30 fichas de todos los temas.
                {onOpenPlanes && (
                  <>
                    {' '}
                    <button type="button" onClick={onOpenPlanes} className="min-h-11 font-semibold text-indigo-700 underline">
                      Ver planes
                    </button>
                  </>
                )}
              </p>
            )}
            <div className="mx-auto max-w-sm pt-2 text-left">
              <label htmlFor="daily-session-preferred" className="block text-xs font-semibold text-slate-600">
                Tema prioritario
              </label>
              <select
                id="daily-session-preferred"
                disabled={loading}
                value={effectivePreferred ?? 'todos'}
                onChange={(e) => changePreferredDeck(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800"
              >
                <option value="todos">Todos los temas (reparto equilibrado)</option>
                {getVisibleBloques().map((b) => (
                  <optgroup key={b.id} label={b.label}>
                    {b.topics.map((topic) => {
                      const isLocked = !canAccessTopic(topic, plan);
                      const unavailable = loadedTopics !== null && !loadedTopics.has(topic.id);
                      const lotes = topic.decks.length > 1 ? ` (${topic.decks.length} lotes)` : '';
                      return (
                        <option key={topic.id} value={topic.id} disabled={isLocked || unavailable}>
                          {topic.shortLabel} · {topic.name}
                          {lotes}
                          {isLocked ? ' (Pro)' : unavailable ? ' (sin fichas disponibles)' : ''}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
              {allowedTopic && !preferredTopic && !loading && !loadError && (
                <p className="mt-1 text-xs text-slate-500">
                  El tema {allowedTopic.tema} no tiene fichas disponibles en esta sesión. Guardamos tu preferencia para cuando vuelva a estar disponible.
                </p>
              )}
              {preferredTopic && (
                <p className="mt-1 text-xs text-slate-500">
                  La sesión prioriza el tema {preferredTopic.tema}
                  {preferredTopic.decks.length > 1 ? ' (todos sus lotes)' : ''} y mezcla fichas del resto de temas.
                </p>
              )}
            </div>
            <div className="mx-auto max-w-sm space-y-4 pt-2">
              <DailyMinutesField
                idPrefix="daily-session"
                value={minutes}
                onChange={changeMinutes}
                estimate={paceEstimate}
                defaultSize={planSessionSize}
                sessionSize={sessionSize}
              />
              <ExamDateField
                idPrefix="daily-session"
                value={examDate}
                onChange={changeExamDate}
                plan={plan}
                minutes={minutes}
                sessionSize={sessionSize}
                cardsAt30={resolveDailySessionSize(planSessionSize, 30, reviewLog, planesOn && plan === 'free')}
                preferredTopicId={effectivePreferred}
              />
              {finalStretch && (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-left text-xs text-amber-900" id="daily-session-tramo-final">
                  Queda poco para tu fecha: la sesión da prioridad a repasar lo que ya has visto. Como mucho, una de cada cuatro
                  fichas será nueva.
                </p>
              )}
            </div>
            {loading && (
              <p role="status" className="mx-auto max-w-md text-xs text-slate-500" id="daily-session-loading">
                Preparando tu sesión…
              </p>
            )}
            {loadError && (
              <p role="alert" className="mx-auto max-w-md text-xs text-red-700">
                {loadFailure}
              </p>
            )}
            {!loading && !loadError && session.length === 0 && (
              <p role="status" className="mx-auto max-w-md text-sm text-slate-700">{emptyMessage}</p>
            )}
            {sessionTopics.length > 0 && (
              <p className="mx-auto max-w-md text-xs text-slate-500" id="daily-session-decks">
                Hoy: {sessionTopics.map((topic) => topic.shortLabel).join(' · ')}
              </p>
            )}
            {!loading && session.length > 0 && (
              <p className="mx-auto max-w-md text-xs font-semibold text-slate-600" id="daily-session-mix">
                {[
                  mix.due > 0 ? `${mix.due} para repasar` : null,
                  mix.failed > 0 ? `${mix.failed} falladas` : null,
                  mix.new > 0 ? `${mix.new} nuevas` : null,
                  mix.scheduled > 0 ? `${mix.scheduled} de repaso adelantado` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          <div className="mx-auto my-6 grid max-w-sm grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Fichas hoy</span>
              <span className="text-3xl font-extrabold text-indigo-600" id="daily-session-count">{session.length}</span>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Racha</span>
              <span className="text-3xl font-extrabold text-orange-600" id="daily-session-racha-intro">{rachaViva(streak)}</span>
              <span className="mt-1 block text-[10px] text-slate-500">{unidadRacha(rachaViva(streak))}</span>
            </div>
          </div>

          <button
            type="button"
            id="btn-start-daily-session"
            onClick={startSession}
            disabled={session.length === 0}
            className="mx-auto flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:bg-slate-300 sm:w-auto"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            {pendingState ? 'Retomar sesión de recuerdo' : 'Empezar sesión de recuerdo'}
          </button>

          <button
            type="button"
            id="btn-open-stats"
            onClick={() => openStats('intro')}
            className="mx-auto flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {canSeeStats(plan) ? <BarChart3 className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            Tu progreso{canSeeStats(plan) ? '' : ' (Pro)'}
          </button>

          <button
            type="button"
            id="btn-open-ordena-pasos"
            onClick={onOpenOrdenaPasos}
            className="mx-auto flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ListOrdered className="h-4 w-4" aria-hidden="true" />
            Ordena los pasos
          </button>

          <button type="button" onClick={onNavigateHome} className="mx-auto min-h-11 px-4 text-xs font-semibold text-slate-500 transition hover:text-slate-700">
            Volver al inicio
          </button>
        </section>
      )}

      {phase === 'study' && loading && (
        <p role="status" className="rounded-2xl border border-slate-100 bg-white p-6 text-center text-sm text-slate-600 shadow-sm">
          Preparando tu sesión…
        </p>
      )}

      {phase === 'study' && !loading && !current && (
        <section role={loadError ? 'alert' : 'status'} className="space-y-3 rounded-2xl border border-slate-100 bg-white p-6 text-center text-sm text-slate-600 shadow-sm">
          <p>{loadError ? loadFailure : emptyMessage}</p>
          <button type="button" onClick={onNavigateHome} className="min-h-11 rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700">
            Volver al inicio
          </button>
        </section>
      )}

      {phase === 'study' && current && (
        <section className="space-y-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Recuerdo · {progressLabel}</p>
            <button type="button" disabled={saving && !!unsavedPosition} onClick={() => {
              if (!unsavedPosition) return onNavigateHome();
              void withSessionLock(() => {
                if (savePosition(unsavedPosition)) onNavigateHome();
              });
            }} className="-mr-2 min-h-11 min-w-11 px-3 text-xs font-semibold text-slate-500 hover:text-slate-700">
              Salir
            </button>
          </div>

          {saving && <p role="status">Guardando… {unsavedPosition ? 'Espera a que termine el guardado.' : 'Si sales ahora, se cancelará la espera.'}</p>}
          {unsavedPosition && (
            <div role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <p>Tu respuesta se guardó. Si sales ahora, podrías perder el punto de la sesión. Libera espacio y vuelve a intentarlo.</p>
              <button type="button" className="min-h-11 font-bold" disabled={saving} onClick={() => withSessionLock(() => savePosition(unsavedPosition))}>
                Reintentar guardar la posición
              </button>
              <button type="button" className="block min-h-11 underline" disabled={saving} onClick={onNavigateHome}>
                Salir sin guardar la posición
              </button>
            </div>
          )}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">{current.prompt}</h2>
            <p className="break-words text-xs text-slate-500">
              {current.deckLabel && (
                <span className="mr-2 rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">{current.deckLabel}</span>
              )}
              Fuente: <FuenteOficial fuente={current.fuente} />
            </p>
          </div>

          {!revealed ? (
            <button
              type="button"
              id="btn-reveal-recall"
              onClick={() => setRevealed(true)}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1b365d] px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-[#152b4d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b365d] focus-visible:ring-offset-2"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              Mostrar respuesta
            </button>
          ) : (
            <div className="space-y-4">
              <div className="break-words rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-[17px] leading-relaxed text-emerald-950">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Respuesta
                </p>
                {current.answer}
              </div>
              <VerEnEsquema tema={temaNumero(current.topicId)} fuente={current.fuente} origen="esta ficha" />
              {failedGrade !== null && (
                <div role="alert" id="recall-save-error" className="space-y-2 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">
                  <p>{saveErrorMessage ?? 'No se pudo guardar tu respuesta en este dispositivo. La ficha sigue aquí.'}</p>
                  <button type="button" disabled={saving} onClick={() => handleGrade(failedGrade)} className="min-h-11 rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white">
                    Reintentar guardado
                  </button>
                </div>
              )}
              <RecallGradeButtons state={getCardSrs(liveSrs, current.deckId, current.id)} today={today} onGrade={handleGrade} disabled={saving || failedGrade !== null} />
            </div>
          )}
        </section>
      )}

      {phase === 'stats' && <RecallStats onBack={() => setPhase(returnPhase)} onOpenPlanes={onOpenPlanes} />}

      {phase === 'done' && (
        firstRecall ? (
          <section
            className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 text-center shadow-sm"
            aria-labelledby="first-recall-done"
            role="status"
            aria-live="polite"
          >
            <h2 id="first-recall-done" className="text-xl font-bold text-slate-800">Primer repaso completado</h2>
            <p>Has repasado {session.length} fichas de la Constitución.</p>
            <p>La sabías: {grades[2]} · Dudosas: {grades[1]} · No la sabías: {grades[0]}</p>
            <p className="text-sm text-slate-600">En Inicio puedes ver tu próximo repaso y seguir estudiando.</p>
            <button type="button" onClick={onNavigateHome} className="min-h-11 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
              Ir a mi plan de estudio
            </button>
          </section>
        ) : (
        <section className="space-y-5 rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm" role="status" aria-live="polite">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Sesión completada</h2>
          {unsavedPosition === null && (
            <div role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <p>Tu respuesta se guardó, pero la última ficha podría volver a aparecer como pendiente. Reintenta el cierre antes de salir.</p>
              <button type="button" className="min-h-11 font-bold" disabled={saving} onClick={() => withSessionLock(() => savePosition(null))}>
                Reintentar cierre
              </button>
            </div>
          )}
          {pendingState?.partial ? (
            <p className="text-sm text-slate-600">Resumen parcial. Algunas fichas ya estaban valoradas al retomar y no se incluyen en este desglose.</p>
          ) : (
            <p className="text-sm text-slate-600">Has repasado {completedSessionTotal} fichas de recuerdo.</p>
          )}
          <p className="text-xs text-slate-500" id="daily-session-grades">
            La sabías: {grades[2]} · Dudosas: {grades[1]} · No la sabías: {grades[0]}
          </p>
          <div className="mx-auto max-w-xs rounded-2xl border border-orange-100 bg-orange-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-orange-700">Racha</p>
            <p className="text-4xl font-black text-orange-600" id="daily-session-racha">{rachaViva(streak)}</p>
            <p className="text-xs text-orange-700">{unidadRacha(rachaViva(streak))}</p>
          </div>
          <p className="mx-auto flex max-w-md items-start justify-center gap-2 text-sm text-slate-700" id="daily-session-manana">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
            <span>
              {dueTomorrow > 0
                ? <>Mañana te tocan <strong>{dueTomorrow} {dueTomorrow === 1 ? 'ficha' : 'fichas'}</strong>. Vuelve para que no se te olviden y sume tu racha.</>
                : 'Vuelve mañana para que sume tu racha.'}
            </span>
          </p>
          <RecordatorioDiario idPrefix="recordatorio-fin" />
          {onTryExam && (
            <aside aria-labelledby="daily-session-siguiente-titulo" id="daily-session-siguiente" className="mx-auto max-w-md space-y-2 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-left">
              <h3 id="daily-session-siguiente-titulo" className="text-base font-bold text-slate-900">Siguiente paso: ponte a prueba</h3>
              <p className="text-sm text-slate-700">
                Simulacro de muestra con {INITIAL_QUESTIONS.length} preguntas de 3 opciones y la puntuación del examen
                ({formatPoints(EXAM_CORRECT_POINTS)} por acierto, {formatPoints(EXAM_INCORRECT_POINTS)} por fallo). Sin cuenta.
              </p>
              <button type="button" id="btn-daily-simulacro" onClick={onTryExam}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-4 py-2 text-sm font-bold text-white hover:bg-orange-800">
                <HelpCircle className="h-4 w-4" aria-hidden="true" /> Hacer el simulacro de muestra
              </button>
            </aside>
          )}
          {onGuestSignup && <GuestSignupPrompt what="tu sesión de fichas" onSignup={onGuestSignup} />}
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => openStats('done')}
              className="min-h-11 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Ver tu progreso
            </button>
            <button
              type="button"
              onClick={onOpenOrdenaPasos}
              className="min-h-11 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Probar «Ordena los pasos»
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="min-h-11 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Volver al inicio
            </button>
          </div>
        </section>
        )
      )}
    </div>
  );
}
