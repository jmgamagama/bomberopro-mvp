/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { Brain, BarChart2, Target, BookOpen, AlertTriangle, HelpCircle, LayoutDashboard, RotateCcw, LogOut, Flame, Layers, Sparkles, ClipboardList, Menu, Users } from 'lucide-react';
import { trackFunnel } from './lib/funnel';
import { getVisibleSupuestos } from './data/supuestos/supuestosRegistry';
import { SUPUESTOS_PRIVADOS_EVENT, contarSupuestosPrivados } from './data/supuestos/supuestosPrivados';

/** Enlace directo a la pantalla de supuestos (p. ej. para importar los privados la primera vez). */
const SUPUESTOS_HASH = '#supuestos';
const isSupuestosHash = () => typeof window !== 'undefined' && window.location.hash === SUPUESTOS_HASH;
import { INITIAL_MICROCONCEPTS, INITIAL_QUESTIONS } from './data/initialData';
import { MemoryState, Question, ConfidenceLevel, Attempt } from './types';
import {
  getMemoryStates,
  getAttempts,
  saveAttempt,
  saveMemoryState,
  resetAllProgress,
  setProgressOwner,
  canImportLegacyProgress,
  importLegacyProgress,
  addTimeOffset,
  getCurrentDate,
  getTimeOffset
} from './utils/db';
import { getAdaptiveQuestion, processAttempt, getAdaptiveDailySession, createNewMemoryState, normalizeSpacedEvidence } from './utils/engine';
import { MAX_VALID_RESPONSE_SECONDS } from './utils/activeTimer';
import { SCREEN_TITLES } from './utils/screenTitles';
import BrandMark from './components/BrandMark';
import { usePlanPorUsuario } from './hooks/usePlanPorUsuario';
import { usePlanActual } from './hooks/usePlanActual';

import type { AccountErrorsState } from './components/AccountErrorPanel';
const AccesoConfirmado = lazy(() => import('./components/AccesoConfirmado'));
import { retornoAuthInicial, limpiarUrlRetornoAuth } from './lib/authRetorno';
import { leerEnlaceInvitacion } from './lib/mensajesAcceso';
import { fetchQuestionSession } from './lib/secureQuestions';
import { loadStudySessionAfterSync } from './lib/loadStudySessionAfterSync';
import { isSecureTrainingQuestion, mustReloadAuthenticatedPool } from './lib/trainingSource';
import { supabase } from './lib/supabase';
import { getEsTutor } from './lib/tutor';
import { saveAttemptToServer, toLevelInt } from './lib/saveAttemptToServer';
import UpdateBanner from './components/UpdateBanner';
import SaveFailureBanner from './components/SaveFailureBanner';
import { hasCompletedOnboarding } from './utils/onboarding';
import { isPlanesEnabled, textoAlta } from './config/features';
import SaveStatus from './components/SaveStatus';
import { useRemoteConceptProgress } from './lib/useRemoteConceptProgress';
import { useAttemptSync } from './lib/useAttemptSync';
import { setRevisionViewer } from './utils/revisionAccess';
import { setLocalDataOwner } from './utils/localOwner';
import { descartarSimulacroEnCurso } from './utils/simulacroEnCurso';
import { cargarSupuestosCuenta } from './lib/privateSupuestos';
import { shuffleAllOptions } from './utils/shuffleOptions';
import { newStudySessionId, startStudySession, finishStudySession } from './lib/studySession';
const TrainCelebration = lazy(() => import('./components/SessionCelebration').then((m) => ({ default: m.TrainCelebration })));
import Dashboard from './components/Dashboard';
// rendimiento-2 (01/11/2026): fuera del JS inicial; ya van dentro de un <Suspense> (o se envuelven aquí).
const TrainScreen = lazy(() => import('./components/TrainScreen'));
import Badajoz2026Card from './components/Badajoz2026Card';
import SesionHoyCard from './components/SesionHoyCard';
import { AbrirMaterialContext, type AbrirMaterial } from './components/abrirMaterial';
import type { DestinoMaterial } from './utils/materialEnContexto';
import { comprobarRecordatorio } from './lib/recordatorio';
import { clearPreferLogin, markGuestSignupIntent, markPreferLogin, transferGuestProgressForSession, prefersLogin } from './utils/guestProgress';
import { precargarTemas } from './lib/temasCache';
import Skeleton from './components/Skeleton';
import AppShell from './components/AppShell';

const GUEST_SIN_BACKEND = import.meta.env.VITE_GUEST_SIN_BACKEND === 'true';

// Normalize only the in-memory view; preserve the original local history for recovery.
const getSafeMemoryStates = (): Record<string, MemoryState> => {
  const now = getCurrentDate();
  return Object.fromEntries(Object.entries(getMemoryStates()).map(([id, state]) => [id, normalizeSpacedEvidence(state, now)]));
};

// Pantallas de recuerdo: se cargan bajo demanda para no meter todos los mazos en el bundle inicial.
const TodayTraining = lazy(() => import('./components/TodayTraining'));
const ErrorPanel = lazy(() => import('./components/ErrorPanel'));
const ForgettingCurve = lazy(() => import('./components/ForgettingCurve'));
const MockExam = lazy(() => import('./components/MockExam'));
// Mismo texto que el botón propio del simulacro (MockExam.EXAM_LEAVE_CONFIRM); aquí sin importar el chunk diferido.
const EXAM_LEAVE_CONFIRM = 'El simulacro sigue en curso. Si sales ahora, perderás las respuestas de este intento. ¿Quieres salir?';
const Login = lazy(() => import('./components/Login'));
// Quien abre un enlace de invitación (?invitacion o ?codigo) aterriza en «crear cuenta», no en modo invitado.
const llegaPorInvitacion = typeof window !== 'undefined' && leerEnlaceInvitacion(window.location.search).invitacion;
const StudyByTopic = lazy(() => import('./components/StudyByTopic'));
const MyReports = lazy(() => import('./components/MyReports'));
const MiTutor = lazy(() => import('./components/MiTutor'));
const PanelTutor = lazy(() => import('./components/PanelTutor'));
const AccountErrorPanel = lazy(() => import('./components/AccountErrorPanel'));
const ConceptStudy = lazy(() => import('./components/ConceptStudy'));
const MaterialConstitucion = lazy(() => import('./components/MaterialConstitucion'));
const MaterialTemaPantalla = lazy(() => import('./components/MaterialTema'));
const RecallHub = lazy(() => import('./components/RecallHub'));
const DailySession = lazy(() => import('./components/DailySession'));
const OrdenaPasos = lazy(() => import('./components/OrdenaPasos'));
const SupuestosPracticos = lazy(() => import('./components/SupuestosPracticos'));
import Onboarding from './components/Onboarding';
import { TEMAS_CON_MATERIAL } from './data/materialTemasIndice';
const Planes = lazy(() => import('./components/Planes'));
const TuProgreso = lazy(() => import('./components/TuProgreso'));

  const syncAttemptToSupabase = (userId, questionId, isCorrect, answer, confidence, responseTimeSeconds: number | null, modo: 'adaptativo' | 'simulacro' = 'adaptativo', nivel: unknown = 1, sessionId: string | null = null) => {
      if (!supabase || !userId) return;
      // Postgres usa bigint. Una conversión imprecisa registraría el intento en otra pregunta.
      if (typeof questionId === 'string') {
        if (!/^-?[0-9]+$/.test(questionId)) return;
      } else if (!Number.isSafeInteger(questionId)) return;
      const numericQuestionId = Number(questionId);
      const exactQuestionId = Number.isSafeInteger(numericQuestionId) ? numericQuestionId : questionId;
      // Si falla, saveAttemptToServer muestra el aviso visible (SaveFailureBanner); no se bloquea la UI.
      void saveAttemptToServer({
            p_user_id: userId,
            p_question_id: exactQuestionId,
            p_acierto: isCorrect,
            p_respuesta: answer,
            // null = sin dato fiable: no se guarda un tiempo inventado.
            p_tiempo_ms: responseTimeSeconds === null ? null : Math.round(responseTimeSeconds * 1000),
            p_modo: modo,
            p_session_id: sessionId,
            p_nivel: toLevelInt(nivel),
            p_confidence: confidence
      });
  };

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    'dashboard' | 'train' | 'errors' | 'forgetting_curve' | 'mock_exam' | 'today_training' | 'study_by_topic' | 'concept_t40' | 'constitucion' | 'my_reports' | 'recuerdo' | 'sesion_diaria' | 'ordena_pasos' | 'supuestos' | 'onboarding' | 'planes' | 'mas' | 'progreso' | 'mi_tutor' | 'panel_tutor'
  >(() => (hasCompletedOnboarding() ? (isSupuestosHash() ? 'supuestos' : 'dashboard') : 'onboarding'));
  // Página de planes: solo con VITE_FEATURE_PLANES=true (por defecto no aparece nada).
  const planesEnabled = isPlanesEnabled();
  const openPlanes = planesEnabled ? () => handleNavigate('planes') : undefined;
  // La bienvenida abre la sesión diaria directamente en la primera ficha.
  const [dailyAutoStart, setDailyAutoStart] = useState(false);
  const [firstRecall, setFirstRecall] = useState(false);
  const [mockAutoStart, setMockAutoStart] = useState(false);
  const [recallTarget, setRecallTarget] = useState<string | undefined>(undefined);
  // Material por tema: tema abierto y pantalla a la que vuelve («Estudio por temas» o el inicio).
  const [materialTema, setMaterialTema] = useState<{ tema: number; vuelta: 'dashboard' | 'study_by_topic' }>({ tema: 1, vuelta: 'dashboard' });

  const [memoryStates, setMemoryStates] = useState<Record<string, MemoryState>>({});
  // «Errores críticos» con cuenta: fallos guardados en el servidor (migración 42).
  const [accountErrors, setAccountErrors] = useState<AccountErrorsState>({ status: 'loading' });
  const accountErrorsRequest = useRef(0);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [activeConceptId, setActiveConceptId] = useState<string | null>(null);
  
  // Supabase Auth and Data state
  const [session, setSession] = useState<any>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  // Acceso de tutor: lo decide el servidor (tabla `tutores`); aquí solo se muestra u oculta la opción de menú.
  const [esTutor, setEsTutor] = useState(false);
  const demoFirstAnswerTracked = useRef(false);
  // Reenvía las respuestas pendientes al haber sesión y al recuperar la conexión.
  useAttemptSync(session?.user?.id);
  const conceptOwner = session?.user?.id && !isDemoMode ? session.user.id : null;
  useEffect(() => {
    if (!conceptOwner) { setEsTutor(false); return; }
    let vivo = true;
    // Si falla (sin red o función no disponible) simplemente no se ofrece la opción: nunca bloquea al alumno.
    Promise.resolve(getEsTutor()).then(r => { if (vivo) setEsTutor(r?.es_tutor === true); }).catch(() => { if (vivo) setEsTutor(false); });
    return () => { vivo = false; };
  }, [conceptOwner]);
  // El recuento de repasos se pide en todas las pantallas menos durante el estudio por conceptos:
  // así, al salir del estudio, el botón «Repasar (N)» se recalcula con lo que ya se ha repasado.
  const remoteConcepts = useRemoteConceptProgress(conceptOwner, currentScreen !== 'concept_t40');
  const [dbQuestions, setDbQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [dbQuestionsLoading, setDbQuestionsLoading] = useState(false);
  const [dbQuestionsError, setDbQuestionsError] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  // Plan por usuario (apagado por defecto): el servidor decide; usePlanActual() repinta la app cuando cambia.
  usePlanPorUsuario(supabase, session?.user?.id ?? null, !loadingAuth);
  usePlanActual();
  const [showLegacyImport, setShowLegacyImport] = useState(false);
  const questionsRequest = useRef(0);
  const trainingRequest = useRef(0);
  // La tanda en curso vino de «Errores» (no del selector general): al caducar se recarga desde allí.
  const trainingFromFixedPool = useRef(false);
  const authUserId = useRef<string | null>(null);
  
  // Current active train question and its selection reason
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [activeReason, setActiveReason] = useState<string>('');

  // Number of questions already answered in the current training session (resets each time a
  // fresh session is started), used to render the "Pregunta X de Y" progress indicator.
  const [sessionAnsweredCount, setSessionAnsweredCount] = useState(0);
  // Aciertos de la sesión actual (para la pantalla de celebración final).
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);
  const [sessionQuestionPool, setSessionQuestionPool] = useState<Question[]>([]);
  // Tanda de la sesión en curso, siempre la última: permite saber si una corrección que vuelve tarde
  // pertenece a una sesión que ya se sustituyó.
  const sessionPoolRef = useRef<Question[]>(sessionQuestionPool);
  sessionPoolRef.current = sessionQuestionPool;
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const answeredQuestionIds = useRef<Set<string>>(new Set());
  // true cuando la sesión cargada ya se ha usado (se ha respondido algo): la siguiente sesión se pide de nuevo.
  const sessionCompletedRef = useRef(false);
  // Sesión de entrenamiento en el servidor: el id se crea al empezar, pero la sesión solo se abre
  // con la primera respuesta (abrir la pantalla sin responder no cuenta como sesión).
  const trainingSessionId = useRef<string>(newStudySessionId());
  // Simulacro con un intento a medias (lo avisa MockExam). La navegación general pide confirmación.
  const examInProgress = useRef(false);
  const confirmLeaveExam = (): boolean => {
    if (!examInProgress.current) return true;
    if (!window.confirm(EXAM_LEAVE_CONFIRM)) return false;
    examInProgress.current = false;
    // Otra cuenta puede tener un intento pendiente tras perder la sesión en esta pestaña.
    if (!isDemoMode && session?.user?.id) descartarSimulacroEnCurso(session.user.id);
    return true;
  };
  const trainingSessionOpened = useRef(false);
  const trainingSessionFinished = useRef(false);

  // Material en contexto (01/11/2026): «Ver en el esquema del tema» abre el material ENCIMA de la pantalla
  // actual, que sigue montada (la sesión, el simulacro o «Tu progreso» no se pierden al volver).
  const [materialFoco, setMaterialFoco] = useState<{ d: DestinoMaterial; origen: string; volverA: HTMLElement | null } | null>(null);
  const abrirMaterial = useCallback<AbrirMaterial>((d, origen) => {
    setMaterialFoco({ d, origen, volverA: document.activeElement instanceof HTMLElement ? document.activeElement : null });
  }, []);
  const cerrarMaterial = () => {
    const v = materialFoco?.volverA;
    setMaterialFoco(null);
    window.setTimeout(() => v?.focus(), 0);
  };
  const dialogoMaterial = useRef<HTMLDivElement>(null);
  useEffect(() => { if (materialFoco) dialogoMaterial.current?.focus(); }, [materialFoco]);

  // Recordatorio diario con la app abierta: comprobación cada minuto, sin pedir permisos.
  useEffect(() => {
    void comprobarRecordatorio();
    const t = window.setInterval(() => { void comprobarRecordatorio(); }, 60_000);
    return () => window.clearInterval(t);
  }, []);

  // Las pantallas de entrada conservan el título SEO de index.html: Google ejecuta el JS y, si no,
  // mostraba «Bienvenida | BomberoPro» en vez de «Oposiciones bombero Badajoz 2026…».
  useEffect(() => {
    const entrada = currentScreen === 'onboarding' || currentScreen === 'dashboard';
    const tituloSeo = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content?.trim();
    document.title = entrada && tituloSeo ? tituloSeo : `${SCREEN_TITLES[currentScreen]} | BomberoPro`;
  }, [currentScreen]);

  const [copyFailureOwner, setCopyFailureOwner] = useState<string | null>(null);
  // Initial load
  useEffect(() => {
    const states = getSafeMemoryStates();
    setMemoryStates(states);
    setAttempts(getAttempts());

    if (!supabase) {
      setLoadingAuth(false);
      return;
    }

    let active = true;
    let receivedAuthEvent = false;
    const acceptSession = (nextSession: any) => {
      const nextId = nextSession?.user?.id ?? null;
      if (authUserId.current !== nextId) {
        setCopyFailureOwner(null);
        authUserId.current = nextId;
        questionsRequest.current += 1;
        trainingRequest.current += 1;
      }
      // El propietario local debe coincidir con la sesión antes del render:
      // Recuerdo y la sesión diaria leen el SRS en el useState inicial, y un
      // useLayoutEffect posterior llega tarde si el árbol se remonta con la cuenta nueva.
      if (nextId) {
        markPreferLogin();
        if (transferGuestProgressForSession(nextId, nextSession?.user?.email, () => setCopyFailureOwner(nextId))) {
          trackFunnel('signup_complete');
        }
      }
      setLocalDataOwner(nextId);
      setSession(nextSession);
      setLoadingAuth(false);
    };
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active || receivedAuthEvent) return;
      acceptSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      receivedAuthEvent = true;
      acceptSession(session);
    });

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  // Rendimiento: con la sesión resuelta y la app en reposo, se precargan el código y los datos de «Temas»
  // para que al tocarlo ya estén (sin esperar a que baje el código y después los datos).
  useEffect(() => {
    if (loadingAuth) return;
    const conCuenta = Boolean(session?.user?.id);
    const precargar = () => {
      void import('./components/StudyByTopic');
      precargarTemas(conCuenta);
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(precargar, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(precargar, 1500);
    return () => window.clearTimeout(id);
  }, [loadingAuth, session?.user?.id]);

  // El progreso local pertenece a la cuenta con sesión (o a la demostración si no hay ninguna).
  // Se recarga al resolverse la sesión y al cambiar de cuenta.
  useLayoutEffect(() => {
    if (loadingAuth) return;
    const userId = session?.user?.id ?? null;
    // acceptSession ya resolvió la copia antes de mostrar la cuenta.
    const request = ++questionsRequest.current;
    trainingRequest.current += 1;
    setProgressOwner(userId);
    setRevisionViewer({ id: userId, email: session?.user?.email ?? null });
    setLocalDataOwner(userId);
    // Supuestos privados de la cuenta en Supabase (solo su dueño; si falla, en silencio).
    void cargarSupuestosCuenta(userId);
    setMemoryStates(getSafeMemoryStates());
    setAttempts(getAttempts());
    setShowLegacyImport(canImportLegacyProgress());
    // Los errores de la cuenta anterior no se muestran nunca a la siguiente.
    accountErrorsRequest.current += 1;
    setAccountErrors({ status: 'loading' });
    answeredQuestionIds.current = new Set();
    setActiveQuestion(null);
    setActiveReason('');
    setSessionQuestionPool([]);
    setSessionAnsweredCount(0);
    setSessionCorrectCount(0);
    setSessionCompleted(false);
    sessionCompletedRef.current = false;
    setDbQuestions(userId ? [] : INITIAL_QUESTIONS);
    setDbQuestionsError(null);
    if (userId) void fetchQuestions(request);
    else setDbQuestionsLoading(false);
  }, [loadingAuth, session?.user?.id]);

  // La sesión la decide el servidor: repasos vencidos primero y preguntas nuevas repartidas por
  // tema según el peso en el examen. El orden que devuelve se respeta tal cual.
  const loadServerSession = async (): Promise<Question[]> => {
    if (!supabase) return [];
    const owner = authUserId.current;
    if (!owner) throw new Error('Necesitas una sesión válida para estudiar con el banco completo.');
    // La cola actualiza review_queue; esperar antes de seleccionar evita servir
    // preguntas todavía marcadas como vencidas por respuestas sin confirmar.
    return loadStudySessionAfterSync(owner, async () =>
      shuffleAllOptions(await fetchQuestionSession(supabase, 'begin_study_session_v3', { p_limit: 10 })),
    );
  };

  // Preguntas que el alumno tiene falladas ahora (conceptos y banco), mismo formato que la sesión.
  const loadAccountErrors = async () => {
    const request = ++accountErrorsRequest.current;
    const owner = authUserId.current;
    setAccountErrors({ status: 'loading' });
    try {
      if (!supabase) throw new Error('backend_not_configured');
      if (!owner) throw new Error('missing_error_session_owner');
      // La corrección puede verse antes de que el registro actualice la lista de fallos.
      const questions = await loadStudySessionAfterSync(owner, async () => {
        if (request !== accountErrorsRequest.current || owner !== authUserId.current) return [];
        return fetchQuestionSession(supabase, 'begin_error_session_v3', { p_limit: 50 });
      });
      if (request !== accountErrorsRequest.current || owner !== authUserId.current) return;
      setAccountErrors({ status: 'ready', questions });
    } catch (err) {
      if (request !== accountErrorsRequest.current || owner !== authUserId.current) return;
      console.error('No se pudieron cargar los errores:', err);
      setAccountErrors({ status: 'error' });
    }
  };

  const fetchQuestions = async (request: number) => {
    if (!supabase) return;
    setDbQuestionsLoading(true);
    setDbQuestionsError(null);
    try {
      const questions = await loadServerSession();
      if (request !== questionsRequest.current) return;
      setDbQuestions(questions);
    } catch (err: any) {
      if (request !== questionsRequest.current) return;
      console.error("Error fetching questions:", err);
      setDbQuestionsError(err.message || 'Error de conexión o sesión expirada.');
      setDbQuestions([]);
    } finally {
      if (request === questionsRequest.current) setDbQuestionsLoading(false);
    }
  };

  const handleImportLegacyProgress = () => {
    if (!importLegacyProgress()) return;
    setShowLegacyImport(false);
    setMemoryStates(getSafeMemoryStates());
    setAttempts(getAttempts());
    setDbQuestions([]);
    const request = ++questionsRequest.current;
    void fetchQuestions(request);
  };

  // Sync and recalculate pending reviews count
  const getPendingReviewsCount = () => {
    const now = getCurrentDate();
    const states = Object.keys(memoryStates).map(key => memoryStates[key]);
    return states.filter(state => {
      if (!state.next_review) return true; // never reviewed is pending
      return new Date(state.next_review) <= now;
    }).length;
  };

  const pendingCount = conceptOwner
    ? (remoteConcepts.state.status === 'ready' ? remoteConcepts.state.data?.vencidos ?? 0 : 0)
    : getPendingReviewsCount();

  // Pool of questions backing the current training session (the full adaptive daily session,
  // or the subset for a single targeted microconcept), used to render session progress.
  const sessionTotal = sessionQuestionPool.length;
  const sessionCurrent = sessionTotal > 0
    ? Math.min(sessionAnsweredCount + (activeQuestion && answeredQuestionIds.current.has(activeQuestion.id) ? 0 : 1), sessionTotal)
    : 0;

  // Handle switching screens
  const handleNavigate = (
    screen: 'dashboard' | 'train' | 'errors' | 'forgetting_curve' | 'mock_exam' | 'today_training' | 'study_by_topic' | 'concept_t40' | 'constitucion' | 'my_reports' | 'recuerdo' | 'sesion_diaria' | 'ordena_pasos' | 'supuestos' | 'onboarding' | 'planes' | 'mas' | 'progreso' | 'mi_tutor' | 'panel_tutor'
  ) => {
    // Salir de la pantalla desmonta el simulacro: sin confirmar se perderían todas sus respuestas.
    if (screen !== 'mock_exam' && !confirmLeaveExam()) return;
    if (screen === 'planes') trackFunnel('planes_view');
    setDailyAutoStart(false);
    setFirstRecall(false);
    setMockAutoStart(false);
    setRecallTarget(undefined);
    setCurrentScreen(screen);
    
    // Clear targeted concept constraints when returning to general study or exiting train screen
    if (screen !== 'train') {
      trainingRequest.current += 1;
      setActiveConceptId(null);
    }

    if (screen === 'errors' && session?.user?.id && !isDemoMode) void loadAccountErrors();

    // If entering the general train screen, generate the first adaptive question
    if (screen === 'train') {
      setActiveConceptId(null);
      void startTrainingSession(null);
    }
  };

  const serverMode = Boolean(session?.user?.id) && !isDemoMode;
  // Si la cuenta cambia con «Tus errores» abierto, se cargan los de la cuenta nueva.
  useEffect(() => {
    if (currentScreen === 'errors' && serverMode) void loadAccountErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);
  // Re-render al importar/borrar supuestos privados (también desde otra pestaña) y enlace #supuestos.
  const [, setSupuestosPrivadosVersion] = useState(0);
  useEffect(() => {
    const refrescar = () => setSupuestosPrivadosVersion((v) => v + 1);
    const onHash = () => {
      if (isSupuestosHash() && hasCompletedOnboarding()) setCurrentScreen('supuestos');
    };
    window.addEventListener(SUPUESTOS_PRIVADOS_EVENT, refrescar);
    window.addEventListener('storage', refrescar);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener(SUPUESTOS_PRIVADOS_EVENT, refrescar);
      window.removeEventListener('storage', refrescar);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  // «Supuestos» solo aparece en el menú si hay alguno visible (los pendientes, solo propietario/admin)
  // o si el usuario ha importado supuestos privados en este dispositivo (cuenta actual).
  const supuestosVisibles = getVisibleSupuestos().length > 0 || contarSupuestosPrivados() > 0;
  // Con 9 entradas en la barra móvil (360 px → ~39 px por botón) las etiquetas bajan a 10 px para no solaparse.

  // Auditoría UX móvil (11-oct-2026): al cambiar de pantalla o de pregunta se conservaba el
  // desplazamiento anterior y el test se abría con el enunciado fuera de la pantalla.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    } catch {
      /* entornos sin desplazamiento (pruebas) */
    }
  }, [currentScreen, activeQuestion?.id]);

  const startTrainingSession = async (targetId: string | null, fixedPool?: Question[], forceReload = false) => {
    const request = ++trainingRequest.current;
    const owner = authUserId.current;
    const isCurrentRequest = () => request === trainingRequest.current && owner === authUserId.current;
    let source = dbQuestions;
    trainingFromFixedPool.current = !!fixedPool;
    // Cada sesión nueva pide una sesión nueva al servidor, para no repetir las mismas 20
    // y para incluir los repasos que hayan vencido desde la última vez.
    if (fixedPool) {
      source = fixedPool;
    } else if (serverMode && (forceReload || (!targetId && mustReloadAuthenticatedPool(
      source, sessionCompletedRef.current, dbQuestionsLoading,
    )))) {
      try {
        source = await loadServerSession();
        if (!isCurrentRequest()) return;
        setDbQuestions(source);
      } catch (err) {
        if (!isCurrentRequest()) return;
        console.error('No se pudo pedir una sesión nueva:', err);
        setDbQuestionsError(err instanceof Error ? err.message : 'No se pudo renovar la sesión.');
        // La tanda anterior ya no sirve (completada, caducada o rechazada por el servidor): si se
        // conservara, «Reintentar» podría volver a ella cuando el reloj del navegador no la ve vieja.
        setDbQuestions([]);
        // Evita repetir silenciosamente el banco anterior tras un fallo.
        setSessionQuestionPool([]);
        setActiveQuestion(null);
        setSessionCompleted(false);
        return;
      }
    }
    if (!isCurrentRequest()) return;
    // Fail closed incluso para fixedPool o rutas de acceso futuras. Las
    // respuestas de la demo jamás deben corregirse como estudio autenticado.
    if (serverMode && source.some(q => !isSecureTrainingQuestion(q))) {
      setDbQuestionsError('La sesión no procede del banco seguro. Vuelve a intentarlo para cargar preguntas reales.');
      setSessionQuestionPool([]);
      setActiveQuestion(null);
      setSessionCompleted(false);
      return;
    }
    setDbQuestionsError(null);
    sessionCompletedRef.current = false;
    // Las opciones se barajan al montar cada sesión, venga del servidor o de la demo: las 15
    // preguntas de la demo tienen la correcta siempre en la primera posición y sin barajar el
    // alumno veía la A correcta en todas. La corrección compara por texto, así que el orden no
    // cambia qué respuesta es la buena.
    const pool = shuffleAllOptions<Question>((targetId
      ? source.filter(q => q.microconcept_id === targetId)
      : source).filter((question, index, questions) =>
      questions.findIndex(candidate => candidate.id === question.id) === index
    ));
    answeredQuestionIds.current = new Set();
    trainingSessionId.current = newStudySessionId();
    trainingSessionOpened.current = false;
    trainingSessionFinished.current = false;
    setSessionQuestionPool(pool);
    setSessionAnsweredCount(0);
    setSessionCorrectCount(0);
    setSessionCompleted(false);
    prepareNextAdaptiveQuestion(pool, isDemoMode ? memoryStates : getSafeMemoryStates());
  };

  // Prepares the next question for training, either general or target microconcept
  const prepareNextAdaptiveQuestion = (pool: Question[], states: Record<string, MemoryState>) => {
    const now = getCurrentDate();
    const candidateQuestions = pool.filter(q => !answeredQuestionIds.current.has(q.id));

    // Con cuenta manda el orden del servidor; en la demo, el motor local.
    const selected = serverMode
      ? (candidateQuestions[0]
          ? { question: candidateQuestions[0], reason: (candidateQuestions[0] as any).motivo === 'repaso' ? 'Repaso programado'
              : (candidateQuestions[0] as any).motivo === 'error' ? 'La fallaste: repásala' : 'Pregunta nueva' }
          : null)
      : getAdaptiveQuestion(candidateQuestions, states, now);
    if (selected) {
      setActiveQuestion(selected.question);
      setActiveReason(selected.reason);
    } else {
      setActiveQuestion(null);
      setActiveReason('');
      if (pool.length > 0) {
        setSessionCompleted(true);
        sessionCompletedRef.current = true;
        if (trainingSessionOpened.current && !trainingSessionFinished.current) {
          trainingSessionFinished.current = true;
          void finishStudySession(trainingSessionId.current, 'adaptativo');
        }
      }
    }
  };

  // Handles starting specific study for a single concept
  const handleTrainSpecificConcept = (conceptId: string) => {
    setActiveConceptId(conceptId);
    setCurrentScreen('train');
    void startTrainingSession(conceptId);
  };

  // Primary action when user submits an answer
  const handleAnswerSubmission = (
    questionId: string,
    microconceptId: string,
    answer: string,
    confidence: ConfidenceLevel,
    responseTime: number | null,
    answerChanges: number,
    serverCorrect?: boolean
  ) => {
    const now = getCurrentDate();
    // C2: si la pregunta llegó sin clave, el acierto lo decide el servidor (check_answer).
    const isCorrect = serverCorrect ?? ((sessionQuestionPool.find(q => q.id === questionId)
      ?? dbQuestions.find(q => q.id === questionId))?.correct_answer === answer);
    // La corrección puede volver cuando ya ha entrado otra cuenta (o ninguna). El progreso local y los
    // contadores son de la cuenta actual: esta respuesta no se les aplica. Si era de una cuenta, queda en
    // la cola de envío de ESA cuenta (se manda cuando vuelva a iniciar sesión), sin ligarla a una sesión
    // de estudio que ya puede ser de otra persona.
    const answerOwner = session?.user?.id ?? null;
    if (!isDemoMode && answerOwner !== authUserId.current) {
      const staleQuestion = sessionQuestionPool.find(q => q.id === questionId) ?? dbQuestions.find(q => q.id === questionId);
      syncAttemptToSupabase(answerOwner, questionId, isCorrect, answer, confidence, responseTime, 'adaptativo', staleQuestion?.level, null);
      const untouched = createNewMemoryState(microconceptId);
      const preview = processAttempt(untouched, isCorrect, confidence, responseTime ?? MAX_VALID_RESPONSE_SECONDS, now);
      return {
        feedbackTitle: preview.feedbackTitle,
        feedbackMessage: preview.feedbackMessage,
        feedbackType: preview.feedbackType,
        updatedState: preview.updatedState
      };
    }
    // Misma cuenta, pero la sesión en la que se respondió ya se sustituyó por otra mientras se corregía:
    // la respuesta (confirmada por el servidor) se guarda en el progreso de la cuenta, sin contar en la
    // sesión nueva ni atribuirse a su sesión de estudio.
    const staleSession = !isDemoMode && sessionQuestionPool !== sessionPoolRef.current;
    if (!staleSession) answeredQuestionIds.current.add(questionId);

    // Load current memory state
    const currentStates = isDemoMode ? memoryStates : getSafeMemoryStates();
        const currentState = currentStates[microconceptId] || createNewMemoryState(microconceptId);

    // Compute updated values via core cognitive engine
    // Sin dato fiable de tiempo: el motor lo trata como una respuesta lenta (sin bonus de velocidad ni penalización).
    const engineSeconds = responseTime ?? MAX_VALID_RESPONSE_SECONDS;
    const result = processAttempt(currentState, isCorrect, confidence, engineSeconds, now);

    const newAttempt: Attempt = {
      id: `att-${Date.now()}`,
      user_id: 'user-default',
      question_id: questionId,
      microconcept_id: microconceptId,
      answer_user: answer,
      correct: isCorrect,
      confidence,
      response_time_seconds: engineSeconds,
      response_time_valid: responseTime !== null,
      answer_changes: answerChanges,
      created_at: now.toISOString()
    };

    if (isDemoMode) {
      // In read-only demo mode: update only React state in memory without persistence or network calls
      // (solo se anota, de forma anónima, que el visitante respondió su primera pregunta: migración 22).
      if (!demoFirstAnswerTracked.current && !session) {
        demoFirstAnswerTracked.current = true;
        trackFunnel('demo_first_answer');
      }
      setMemoryStates(prev => ({
        ...prev,
        [microconceptId]: result.updatedState
      }));
      setAttempts(prev => [newAttempt, ...prev]);
      setSessionAnsweredCount(prev => prev + 1);
      if (isCorrect) setSessionCorrectCount(prev => prev + 1);
    } else {
      // Save to local database
      saveMemoryState(result.updatedState);
      saveAttempt(newAttempt);
      if (!staleSession) sessionCompletedRef.current = true;
      const answeredQuestion = sessionQuestionPool.find(q => q.id === questionId) ?? dbQuestions.find(q => q.id === questionId);
      if (session?.user?.id && !trainingSessionOpened.current && !staleSession) {
        trainingSessionOpened.current = true;
        void startStudySession(trainingSessionId.current, 'adaptativo', null, sessionQuestionPool.length || null);
      }
      syncAttemptToSupabase(session?.user?.id, questionId, isCorrect, answer, confidence, responseTime, 'adaptativo', answeredQuestion?.level, staleSession ? null : trainingSessionId.current);

      // Reload state in memory
      const updatedStates = getSafeMemoryStates();
      setMemoryStates(updatedStates);
      setAttempts(getAttempts());
      if (!staleSession) {
        setSessionAnsweredCount(prev => prev + 1);
        if (isCorrect) setSessionCorrectCount(prev => prev + 1);
      }
    }

    return {
      feedbackTitle: result.feedbackTitle,
      feedbackMessage: result.feedbackMessage,
      feedbackType: result.feedbackType,
      updatedState: result.updatedState
    };
  };

  const handleNextQuestion = () => {
    prepareNextAdaptiveQuestion(sessionQuestionPool, isDemoMode ? memoryStates : getSafeMemoryStates());
  };

  // Quick verification from Article Study screen
  const handleQuickVerify = (question: Question, answer: string, confidence: ConfidenceLevel) => {
    handleAnswerSubmission(question.id, question.microconcept_id, answer, confidence, 8, 0);
  };

  // Handles completion of an entire exam block
  const handleFinishExam = (
    results: {
      questionId: string;
      microconceptId: string;
      answer: string;
      correct: boolean;
      confidence: ConfidenceLevel;
      responseTime: number;
      answerChanges: number;
      level: Question['level'] | number;
    }[],
    totalQuestions?: number
  ) => {
    // La sesión puede haber cambiado antes de que React desmonte el examen anterior.
    if ((session?.user?.id ?? null) !== authUserId.current) return;
    const now = getCurrentDate();
    const currentStates = getSafeMemoryStates();
    const examSessionId = newStudySessionId();
    const plannedQuestions = totalQuestions ?? results.length;
    const recordExamSession = Boolean(session?.user?.id) && plannedQuestions > 0;
    if (recordExamSession) {
      void startStudySession(examSessionId, 'simulacro', null, plannedQuestions);
    }

    // Iterate and update states sequentially for all exam attempts
    results.forEach(res => {
            const state = currentStates[res.microconceptId] || createNewMemoryState(res.microconceptId);
      const engineResult = processAttempt(state, res.correct, res.confidence, res.responseTime, now);
      currentStates[res.microconceptId] = engineResult.updatedState;
      saveMemoryState(engineResult.updatedState);

      const attemptRecord: Attempt = {
        id: `att-mock-${Date.now()}-${res.questionId}`,
        user_id: 'user-default',
        question_id: res.questionId,
        microconcept_id: res.microconceptId,
        answer_user: res.answer,
        correct: res.correct,
        confidence: res.confidence,
        response_time_seconds: res.responseTime,
        answer_changes: res.answerChanges,
        created_at: now.toISOString()
      };
      saveAttempt(attemptRecord);
            syncAttemptToSupabase(session?.user?.id, res.questionId, res.correct, res.answer, res.confidence, res.responseTime, 'simulacro', res.level, examSessionId);
    });
    if (recordExamSession) {
      void finishStudySession(examSessionId, 'simulacro');
    }

    // Sync memory state
    setMemoryStates(getSafeMemoryStates());
    setAttempts(getAttempts());
  };

  // Simulates passing of days and recalculates
  const handleSimulateDays = (days: number) => {
    addTimeOffset(days);
    setMemoryStates(getSafeMemoryStates());
    setAttempts(getAttempts());
  };

  // Resets all history
  const handleReset = () => {
    resetAllProgress();
    setMemoryStates(getSafeMemoryStates());
    setAttempts([]);
    setCurrentScreen('dashboard');
    setActiveConceptId(null);
  };

  const resetDemoState = () => {
    trainingRequest.current += 1;
    setAttempts([]);
    setMemoryStates({});
    setSessionAnsweredCount(0);
    setSessionCorrectCount(0);
    setSessionQuestionPool([]);
    setSessionCompleted(false);
    answeredQuestionIds.current = new Set();
    setActiveQuestion(null);
    setActiveReason('');
    setActiveConceptId(null);
  };

  // Primer uso sin cuenta: se entra directamente como invitado (sin muro de registro).
  // La pantalla de acceso solo aparece si el alumno la pide o ya tuvo sesión en este navegador.
  // Build de prueba sin VITE_SUPABASE_* (VITE_GUEST_SIN_BACKEND=true): también entra como invitado (demo local).
  const autoGuestDone = useRef(false);
  const autoGuestPending = !loadingAuth && !session && (!!supabase || GUEST_SIN_BACKEND) && !isDemoMode && !prefersLogin() && !llegaPorInvitacion && !retornoAuthInicial && !autoGuestDone.current;
  useEffect(() => {
    // Decidir una sola vez al terminar la carga. Si ya mostramos el acceso,
    // otra pestaña que quite prefer-login no debe desmontar este formulario.
    if (loadingAuth || autoGuestDone.current) return;
    autoGuestDone.current = true;
    if (!autoGuestPending) return;
    trackFunnel('landing_view');
    handleStartDemo();
  }, [loadingAuth, autoGuestPending]);

  // El invitado entra en la bienvenida salvo que elija la muestra desde el acceso.
  const handleStartDemo = (directo = false) => {
    resetDemoState();
    demoFirstAnswerTracked.current = false;
    if (!session) trackFunnel('demo_start');
    setIsDemoMode(true);
    setDbQuestions(INITIAL_QUESTIONS);
    if (!directo) {
      setCurrentScreen(hasCompletedOnboarding() ? 'dashboard' : 'onboarding');
      return;
    }
    // Abrir directamente el banco anunciado en el acceso.
    setDailyAutoStart(false);
    setCurrentScreen('train');
    void startTrainingSession(null, INITIAL_QUESTIONS);
  };

  // «Seguir sin cuenta con mi progreso» (pantalla de acceso): vuelve al modo invitado sin empezar de cero.
  // Sin sesión, el dueño del progreso local es la demo: se recargan sus respuestas guardadas (test y simulacro).
  // Es una elección explícita: se quita la marca de «prefiere el acceso» para que al volver entre directo a su
  // progreso. En un equipo compartido basta con «Salir» en la franja del modo invitado, que vuelve a poner la marca.
  const handleContinueGuest = () => {
    setLoginMode('entrar');
    handleStartDemo(false);
    if (!session) {
      clearPreferLogin();
      setAttempts(getAttempts());
      setMemoryStates(getSafeMemoryStates());
    }
  };

  // Pantalla de acceso con la que se vuelve de la demo: «crear» si el alumno pulsa el botón de alta (textoAlta()).
  const [loginMode, setLoginMode] = useState<'entrar' | 'crear'>('entrar');
  // Vuelta desde un enlace del correo (cuenta activada, invitación, contraseña o enlace caducado).
  // «Entrar con enlace» no necesita pantalla: el alumno pasa directo a la app.
  const [retornoAuth, setRetornoAuth] = useState(() => (retornoAuthInicial?.tipo === 'enlace' ? null : retornoAuthInicial));
  useEffect(() => {
    if (!loadingAuth && retornoAuthInicial?.tipo === 'enlace') limpiarUrlRetornoAuth();
  }, [loadingAuth]);

  const handleDemoSignup = () => {
    trackFunnel('demo_signup_click');
    markGuestSignupIntent();
    setLoginMode('crear');
    handleExitDemo();
  };

  const handleExitDemo = () => {
    resetDemoState();
    // Quien sale de la demo quiere la pantalla de acceso: no se le vuelve a mandar a invitado.
    if (!session) markPreferLogin();
    // If an authenticated user exists, restore real data from storage
    if (session) {
      setMemoryStates(getSafeMemoryStates());
      setAttempts(getAttempts());
    }
    setIsDemoMode(false);
    setCurrentScreen('dashboard');
  };

  const handleLogout = async () => {
    if (!confirmLeaveExam()) return;
    if (isDemoMode) {
      handleExitDemo();
      return;
    }
    if (supabase) {
      await supabase.auth.signOut();
    }
  };

  if (loadingAuth || autoGuestPending) {
    return (
      <AppShell label="Comprobando tu sesión..." />
    );
  }

  // Navegación única (móvil, tableta y escritorio): 5 secciones. Lo menos usado vive en «Más» para no abrumar al alumno.
  type Screen = typeof currentScreen;
  const estudiarScreen: Screen = conceptOwner ? 'concept_t40' : 'train';
  const MAS_SCREENS: Screen[] = ['mas', 'errors', 'forgetting_curve', 'recuerdo', 'sesion_diaria', 'ordena_pasos', 'today_training', 'supuestos', 'my_reports', 'planes', 'constitucion', 'mi_tutor', 'panel_tutor'];
  const mobileTabs: { key: string; label: string; Icon: typeof LayoutDashboard; target: Screen; active: Screen[] }[] = [
    { key: 'inicio', label: 'Inicio', Icon: LayoutDashboard, target: 'dashboard', active: ['dashboard', 'progreso'] },
    { key: 'estudiar', label: 'Estudiar', Icon: Target, target: estudiarScreen, active: ['concept_t40', 'train'] },
    { key: 'temas', label: 'Temas', Icon: BookOpen, target: 'study_by_topic', active: ['study_by_topic'] },
    { key: 'simulacro', label: 'Simulacro', Icon: HelpCircle, target: 'mock_exam', active: ['mock_exam'] },
    { key: 'mas', label: 'Más', Icon: Menu, target: 'mas', active: MAS_SCREENS },
  ];
  const masItems: { key: string; label: string; detail: string; Icon: typeof LayoutDashboard; target: Screen }[] = [
    { key: 'errors', label: 'Errores críticos', detail: 'Repasa lo que has fallado.', Icon: AlertTriangle, target: 'errors' },
    { key: 'recuerdo', label: 'Tarjetas pro', detail: 'Tarjetas para memorizar datos clave.', Icon: Layers, target: 'recuerdo' },
    { key: 'sesion_diaria', label: 'Sesión diaria', detail: 'Fichas con tiempo fijo al día.', Icon: Flame, target: 'sesion_diaria' },
    { key: 'today_training', label: 'Entrenamiento de hoy', detail: 'Preguntas pendientes de repaso.', Icon: Target, target: 'today_training' },
    { key: 'forgetting_curve', label: 'Curva de olvido', detail: 'Qué se te está olvidando.', Icon: BarChart2, target: 'forgetting_curve' },
    ...(supuestosVisibles ? [{ key: 'supuestos', label: 'Casos prácticos', detail: 'Supuestos del segundo ejercicio.', Icon: ClipboardList, target: 'supuestos' as Screen }] : []),
    ...(!isDemoMode && session?.user?.id ? [{ key: 'my_reports', label: 'Mis reportes', detail: 'Errores que has avisado en preguntas.', Icon: HelpCircle, target: 'my_reports' as Screen }] : []),
    ...(!isDemoMode && session?.user?.id ? [{ key: 'mi_tutor', label: 'Mi tutor', detail: 'Comparte tu progreso con tu profesor.', Icon: Users, target: 'mi_tutor' as Screen }] : []),
    ...(esTutor && !isDemoMode ? [{ key: 'panel_tutor', label: 'Panel de tutor', detail: 'Progreso de tus alumnos.', Icon: BarChart2, target: 'panel_tutor' as Screen }] : []),
    ...(planesEnabled ? [{ key: 'planes', label: 'Planes', detail: 'Opciones de acceso.', Icon: Sparkles, target: 'planes' as Screen }] : []),
  ];

  if (retornoAuth && supabase && !isDemoMode) {
    return (
      <>
        <UpdateBanner />
        <Suspense fallback={<Skeleton label="Cargando…" className="p-6" />}>
          <AccesoConfirmado
            retorno={retornoAuth}
            conSesion={!!session?.user?.id}
            onContinuar={() => { limpiarUrlRetornoAuth(); setLoginMode('entrar'); setRetornoAuth(null); }}
          />
        </Suspense>
      </>
    );
  }

  if (!session && supabase && !isDemoMode) {
    return (
      <>
        {/* Si la sesión caduca a mitad de estudio, aquí se avisa de lo que sigue pendiente. */}
        <UpdateBanner />
        <SaveFailureBanner showIfPending />
        <Suspense fallback={<Skeleton label="Cargando la pantalla de acceso…" className="p-6" />}><Login initialMode={loginMode} onStartDemo={() => { setLoginMode('entrar'); handleStartDemo(true); }} onContinueGuest={handleContinueGuest} /></Suspense>
      </>
    );
  }

  return (
    <AbrirMaterialContext.Provider value={abrirMaterial}>
    <div className="min-h-dvh bg-fondo flex flex-col font-sans text-slate-800 antialiased" id="mira-app-root">
      {materialFoco && (
        <div ref={dialogoMaterial} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Material del tema ${materialFoco.d.tema}`}
          id="material-contexto" className="fixed inset-0 z-[60] overflow-y-auto bg-fondo px-4 pb-8 pt-4 outline-none">
          <Suspense fallback={<Skeleton label="Cargando el material…" />}>
            <MaterialTemaPantalla userId={session?.user?.id ?? 'demo'} tema={materialFoco.d.tema} onExit={cerrarMaterial}
              volverLabel={materialFoco.origen === 'Tu progreso' ? 'Volver a Tu progreso' : materialFoco.origen === 'este fallo' ? 'Volver al resultado' : 'Volver a la ficha'}
              foco={materialFoco.d} origen={materialFoco.origen === 'Tu progreso' ? undefined : materialFoco.origen} />
          </Suspense>
        </div>
      )}
      <div className="contents" inert={materialFoco ? true : undefined}>
      <UpdateBanner />
      <SaveFailureBanner />
      <SaveStatus />
      {copyFailureOwner && session?.user?.id === copyFailureOwner && !isDemoMode && (
        <div role="alert" className="bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p>No se pudo completar la copia. Tu progreso de invitado sigue en este navegador. Comprueba el espacio disponible sin borrar los datos del sitio. Para reintentarlo, cierra sesión y pulsa «Pasarlo a mi cuenta al entrar».</p>
          <button type="button" className="min-h-11 font-bold underline" onClick={() => setCopyFailureOwner(null)}>Entendido</button>
        </div>
      )}
      {session && !isDemoMode && showLegacyImport && (
        <div role="region" aria-label="Progreso antiguo" className="border-b border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-slate-800">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
            <p>Hay progreso antiguo en este navegador sin cuenta identificada. Si es tuyo, puedes copiarlo a esta cuenta; no se borrará el original.</p>
            <button type="button" onClick={handleImportLegacyProgress} className="rounded-lg bg-indigo-700 px-3 py-2 font-semibold text-white">
              Importar mi progreso
            </button>
          </div>
        </div>
      )}
      {isDemoMode && (
        <div
          role="region"
          aria-label="Aviso de modo invitado"
          className="bg-[#1E3A5F] text-white px-3 sm:px-4 py-1 text-sm font-semibold shadow-xs"
        >
          {/* Franja de marca, no de alarma (antes amarilla con punto parpadeante): en el móvil cabe en una
              sola fila y deja ver antes la pregunta; el detalle de dónde se guarda va desde 640 px. */}
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <div className="flex min-w-0 items-center gap-2 text-left">
              <span className="text-xs leading-tight sm:text-sm">
                <strong>Modo invitado</strong>
                <span className="sr-only sm:not-sr-only">: tu progreso se guarda en este dispositivo.</span>
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {supabase && !session && (
                <button
                  type="button"
                  id="btn-demo-signup"
                  onClick={handleDemoSignup}
                  className="min-h-11 px-2 py-1 text-white underline underline-offset-2 text-sm font-semibold cursor-pointer hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {textoAlta()}
                </button>
              )}
              {supabase && !session && (
                <button
                  type="button"
                  id="btn-exit-demo"
                  onClick={handleExitDemo}
                  aria-label="Entrar con tu cuenta"
                  className="min-h-11 px-2 py-1 text-white underline underline-offset-2 text-sm font-semibold cursor-pointer hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-white"
                >
                  Entrar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-indigo-700 focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true" aria-label="Anuncio de pantalla actual">
        Pantalla actual: {SCREEN_TITLES[currentScreen]}
      </p>

      {/* Top Main Navigation Bar */}
      {/* Hasta 1024 px (móvil y tableta) la cabecera no es fija: ya hay barra inferior fija y cada píxel cuenta. */}
      <header className="relative lg:sticky lg:top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm" id="mira-header">
        <div className="max-w-4xl mx-auto px-4 min-h-14 py-1.5 lg:min-h-16 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            aria-label="BomberoPro, ir al inicio"
            className="flex min-h-11 min-w-0 items-center gap-2.5 cursor-pointer text-left"
            onClick={() => handleNavigate('dashboard')}
            id="brand-logo"
          >
            <BrandMark size={36} />
            <div>
              <span className="text-base font-black tracking-tight text-slate-950">
                BomberoPro
              </span>
            </div>
          </button>

          {/* Escritorio: las mismas 5 secciones que la barra inferior del móvil (mobileTabs), con los
              mismos nombres y destinos. Lo demás vive en «Más» en todos los dispositivos. */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-1"
            id="mira-nav-items"
          >
            {mobileTabs.map(({ key, label, Icon, target, active }) => {
              const isActive = active.includes(currentScreen);
              return (
                <button
                  key={key}
                  type="button"
                  id={`nav-btn-${key}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavigate(target)}
                  className={`min-h-11 px-3 py-2 text-sm font-semibold rounded-lg transition flex items-center gap-2 ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {pendingCount > 0 && currentScreen !== 'train' && currentScreen !== 'concept_t40' && currentScreen !== 'onboarding' && (
              <button
                id="btn-quick-train"
                onClick={() => handleNavigate(conceptOwner ? 'concept_t40' : 'train')}
                className="min-h-11 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition flex items-center gap-1 shadow"
              >
                Repasar ({pendingCount})
              </button>
            )}
            {/* En la demo ya está «Salir» en la franja amarilla: no lo repetimos aquí. */}
            {!isDemoMode && (
            <button
              onClick={handleLogout}
              aria-label={isDemoMode ? 'Salir de la demostración' : 'Salir (cerrar sesión)'}
              className="min-h-11 min-w-11 px-2.5 py-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1"
              title={isDemoMode ? 'Salir de la demostración' : 'Cerrar sesión'}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Salir</span>
            </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-4xl w-full mx-auto px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:py-8"
      >
        <Suspense fallback={<Skeleton label="Cargando la pantalla…" />}>
        {currentScreen === 'dashboard' && (
          <>
          <SesionHoyCard
            preguntasPendientes={pendingCount}
            onOpenPreguntas={() => handleNavigate('today_training')}
            onOpen={(directo) => {
              handleNavigate('sesion_diaria');
              setDailyAutoStart(directo);
            }}
          />
          {!isDemoMode && session?.user?.id && supabase && (
            <button
              type="button"
              id="btn-constitucion"
              onClick={() => { setMaterialTema({ tema: 1, vuelta: 'dashboard' }); handleNavigate('constitucion'); }}
              className="mb-6 flex w-full items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-white p-5 text-left shadow-sm hover:bg-indigo-50"
            >
              <span>
                <span className="block text-xs font-bold uppercase tracking-wider text-indigo-600">Material por tema · Temas {TEMAS_CON_MATERIAL.join(', ')}</span>
                <span className="mt-1 block text-lg font-bold text-slate-900">Esquema, texto oficial y fuentes</span>
                <span className="mt-0.5 block text-sm text-slate-600">Elige un tema: verás qué material tiene, el enlace a su norma oficial y sus conceptos para estudiar.</span>
              </span>
              <span className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">Abrir</span>
            </button>
          )}
          {!isDemoMode && session?.user?.id && supabase && (
            <button type="button" id="btn-my-reports" onClick={() => handleNavigate('my_reports')} className="mb-4 text-sm font-semibold text-indigo-700 underline">
              Mis reportes
            </button>
          )}
          <Badajoz2026Card
            onOpenSupuestos={supuestosVisibles ? () => handleNavigate('supuestos') : undefined}
            onOpenProgress={() => handleNavigate('progreso')}
            remoteProgress={conceptOwner ? remoteConcepts.state : undefined}
            onRetryProgress={() => { void remoteConcepts.refresh(); }}
          />
          <Dashboard
            remoteProgress={conceptOwner ? remoteConcepts.state : undefined}
            memoryStates={memoryStates}
            attempts={attempts}
            microconcepts={INITIAL_MICROCONCEPTS}
            pendingCount={pendingCount}
            onNavigate={handleNavigate}
            onReset={handleReset}
            onSimulateDays={handleSimulateDays}
          />
          </>
        )}

        {currentScreen === 'my_reports' && session?.user?.id && !isDemoMode && (
          <MyReports onExit={() => handleNavigate('dashboard')} />
        )}

        {currentScreen === 'mi_tutor' && session?.user?.id && !isDemoMode && (
          <MiTutor onExit={() => handleNavigate('mas')} />
        )}

        {currentScreen === 'panel_tutor' && session?.user?.id && !isDemoMode && esTutor && (
          <PanelTutor onExit={() => handleNavigate('mas')} />
        )}

        {currentScreen === 'constitucion' && session?.user?.id && !isDemoMode && (
          <MaterialConstitucion key={materialTema.tema} userId={session.user.id} tema={materialTema.tema} onExit={() => handleNavigate(materialTema.vuelta)} volverLabel={materialTema.vuelta === 'study_by_topic' ? 'Volver a Estudio por temas' : undefined} />
        )}

        {currentScreen === 'concept_t40' && session?.user?.id && !isDemoMode && (
          <ConceptStudy userId={session.user.id} onExit={() => handleNavigate('dashboard')} />
        )}

        {currentScreen === 'today_training' && (
          <TodayTraining
            questions={dbQuestions}
            isLoading={dbQuestionsLoading}
            error={dbQuestionsError}
            onRetry={() => {
              const request = ++questionsRequest.current;
              void fetchQuestions(request);
            }}
            onStartTraining={() => handleNavigate('train')}
            onNavigateHome={() => handleNavigate('dashboard')}
          />
        )}

        {currentScreen === 'train' && sessionCompleted && (
          <TrainCelebration
            answered={sessionAnsweredCount}
            correct={sessionCorrectCount}
            total={sessionTotal}
            isDemoMode={isDemoMode}
            loggedIn={!!session?.user?.id}
            onSignup={handleDemoSignup}
            onHome={() => handleNavigate(trainingFromFixedPool.current ? 'errors' : 'dashboard')}
            returnLabel={trainingFromFixedPool.current ? 'Ver errores pendientes' : undefined}
          />
        )}

        {currentScreen === 'train' && !sessionCompleted && sessionTotal === 0 && (
          <section className="p-8 text-center bg-white border border-slate-100 rounded-2xl shadow-sm space-y-4" role="status">
            <h2 className="text-lg font-bold text-slate-800">No hay preguntas disponibles</h2>
            <p className="text-sm text-slate-600">{activeConceptId
              ? `No hay preguntas disponibles para el microconcepto ${activeConceptId} en esta sesión.`
              : dbQuestionsError ?? 'No hay preguntas disponibles para esta sesión.'}</p>
            {dbQuestionsError && serverMode && (
              <button type="button" onClick={() => { void startTrainingSession(null); }} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm">
                Reintentar sesión
              </button>
            )}
            <button type="button" onClick={() => handleNavigate('dashboard')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-sm">
              Volver al inicio
            </button>
          </section>
        )}

        {currentScreen === 'train' && !serverMode && sessionTotal === INITIAL_QUESTIONS.length && !sessionCompleted && (
          <aside role="note" id="training-sample-notice" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-bold">Muestra de {sessionTotal} preguntas, no el entrenamiento completo</p>
            <p className="mt-1">
              Esta sesión usa un banco fijo de demostración. Al repetirla encontrarás las mismas preguntas,
              aunque cambie el orden. El entrenamiento con cuenta obtiene preguntas del servidor.
            </p>
            {supabase && !session && (
              <button type="button" onClick={handleExitDemo} className="mt-2 min-h-11 font-semibold underline underline-offset-2">
                Entrar con mi cuenta para estudiar
              </button>
            )}
            {!supabase && (
              <p className="mt-2 font-semibold">El banco completo no está conectado en esta versión de la aplicación.</p>
            )}
          </aside>
        )}
        {currentScreen === 'train' && !sessionCompleted && sessionTotal > 0 && (
          <TrainScreen
            question={activeQuestion}
            selectionReason={activeReason}
            microconcepts={INITIAL_MICROCONCEPTS}
            memoryStates={memoryStates}
            sessionCurrent={sessionCurrent}
            sessionTotal={sessionTotal}
            onAnswer={handleAnswerSubmission}
            onNextQuestion={handleNextQuestion}
            onSkipQuestion={() => {
              if (activeQuestion) answeredQuestionIds.current.add(activeQuestion.id);
              handleNextQuestion();
            }}
            onNavigateHome={() => handleNavigate('dashboard')}
            onSessionExpired={() => {
              // La tanda caducó en el servidor (2 h): se pide otra; reintentar la misma nunca corregiría.
              if (trainingFromFixedPool.current) { handleNavigate('errors'); return; }
              // Se conserva el recorrido en curso. El entrenamiento de un solo concepto solo se abre desde
              // el panel de errores sin cuenta (preguntas locales, sin tandas del servidor), así que con
              // tandas v3 `activeConceptId` es siempre null y esto renueva la sesión general.
              void startTrainingSession(activeConceptId, undefined, true);
            }}
          />
        )}

        {currentScreen === 'errors' && serverMode && (
          <AccountErrorPanel
            state={accountErrors}
            onRetry={() => { void loadAccountErrors(); }}
            onStart={() => {
              if (accountErrors.status !== 'ready' || accountErrors.questions.length === 0) return;
              setDailyAutoStart(false);
              setActiveConceptId(null);
              setCurrentScreen('train');
              void startTrainingSession(null, accountErrors.questions);
            }}
            onStudy={() => handleNavigate(estudiarScreen)}
            onNavigateHome={() => handleNavigate('dashboard')}
          />
        )}

        {currentScreen === 'errors' && !serverMode && (
          <ErrorPanel
            memoryStates={memoryStates}
            microconcepts={INITIAL_MICROCONCEPTS}
            questions={dbQuestions}
            onTrainConcept={handleTrainSpecificConcept}
            onNavigateHome={() => handleNavigate('dashboard')}
          />
        )}

        {currentScreen === 'forgetting_curve' && (
          <ForgettingCurve
            memoryStates={memoryStates}
            microconcepts={INITIAL_MICROCONCEPTS}
            onSimulateDays={handleSimulateDays}
          />
        )}

        {currentScreen === 'mock_exam' && (
          <MockExam
            // Un simulacro pertenece a una cuenta: al cambiar de cuenta se monta otro (A→B nunca hereda el de A).
            key={session?.user?.id ?? 'sin-cuenta'}
            ownerId={!isDemoMode ? session?.user?.id ?? null : null}
            microconcepts={INITIAL_MICROCONCEPTS}
            onFinishExam={handleFinishExam}
            onInProgressChange={(inProgress) => { examInProgress.current = inProgress; }}
            onNavigateHome={() => handleNavigate('dashboard')}
            useServerQuestions={!!session && !isDemoMode}
            onGuestSignup={supabase && !session ? handleDemoSignup : undefined}
            autoStart={mockAutoStart}
            onStudyTopic={(topicId) => { handleNavigate('recuerdo'); setRecallTarget(topicId); }}
          />
        )}

          {currentScreen === 'onboarding' && (
            <Onboarding
              cuenta={Boolean(conceptOwner)}
              onStart={() => {
                // Con cuenta: Tema 1 piloto (revisado, guardado en la cuenta). Sin cuenta: sesión de fichas.
                if (conceptOwner) {
                  handleNavigate('constitucion');
                  return;
                }
                handleNavigate('sesion_diaria');
                setDailyAutoStart(true);
              }}
              onFirstRecall={isDemoMode || !session ? () => {
                handleNavigate('sesion_diaria');
                setDailyAutoStart(true);
                setFirstRecall(true);
              } : undefined}
              onSkip={() => handleNavigate('dashboard')}
              onTryExam={isDemoMode || !session ? () => {
                handleNavigate('mock_exam');
                setMockAutoStart(true);
              } : undefined}
              onOpenPlanes={planesEnabled ? () => handleNavigate('planes') : undefined}
            />
          )}

          {planesEnabled && currentScreen === 'planes' && (
            <Planes onNavigateHome={() => handleNavigate('dashboard')} />
          )}

          {currentScreen === 'recuerdo' && (
            <RecallHub
              key={`${session?.user?.id ?? 'sin-cuenta'}:${recallTarget ?? 'recuerdo'}`}
              initialDeckId={recallTarget}
              demo={isDemoMode || !session}
              onNavigateHome={() => handleNavigate('dashboard')}
              onOpenPlanes={openPlanes}
            />
          )}

          {currentScreen === 'sesion_diaria' && (
            <DailySession
              key={session?.user?.id ?? 'sin-cuenta'}
              demo={isDemoMode || !session}
              autoStart={dailyAutoStart}
              firstRecall={firstRecall}
              onOpenPlanes={openPlanes}
              onNavigateHome={() => handleNavigate('dashboard')}
              onOpenOrdenaPasos={() => handleNavigate('ordena_pasos')}
              onGuestSignup={supabase && !session ? handleDemoSignup : undefined}
              onTryExam={isDemoMode || !session ? () => {
                handleNavigate('mock_exam');
                setMockAutoStart(true);
              } : undefined}
            />
          )}

          {currentScreen === 'progreso' && (
            <TuProgreso
              onNavigateHome={() => handleNavigate('dashboard')}
              onOpenTopic={(topicId) => { handleNavigate('recuerdo'); setRecallTarget(topicId); }}
            />
          )}

          {currentScreen === 'supuestos' && (
            <SupuestosPracticos onNavigateHome={() => handleNavigate('dashboard')} />
          )}

          {currentScreen === 'ordena_pasos' && (
            <OrdenaPasos
              onNavigateHome={() => handleNavigate('dashboard')}
              onBackToDaily={() => handleNavigate('sesion_diaria')}
            />
          )}

        {currentScreen === 'study_by_topic' && (isDemoMode || !supabase) && (
          <section aria-label="Estudiar por temas" className="space-y-3">
            <RecallHub demo onNavigateHome={() => handleNavigate('dashboard')} onOpenPlanes={openPlanes} />
          </section>
        )}
        {currentScreen === 'study_by_topic' && !isDemoMode && !!supabase && (
        <StudyByTopic
          session={session}
          onNavigateHome={() => handleNavigate('dashboard')}
          onOpenMaterial={(tema) => { setMaterialTema({ tema, vuelta: 'study_by_topic' }); handleNavigate('constitucion'); }}
          />
        )}
        {currentScreen === 'mas' && (
          <section aria-labelledby="mas-title" className="mx-auto max-w-lg space-y-3">
            <h2 id="mas-title" className="text-xl font-bold text-slate-900">Más herramientas</h2>
            <ul className="space-y-2">
              {masItems.map(({ key, label, detail, Icon, target }) => (
                <li key={key}>
                  <button
                    type="button"
                    id={`mas-${key}`}
                    onClick={() => handleNavigate(target)}
                    className="flex w-full min-h-14 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left hover:bg-slate-50"
                  >
                    <Icon className="h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
                    <span>
                      <span className="block font-semibold text-slate-900">{label}</span>
                      <span className="block text-sm text-slate-600">{detail}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Suspense>
      </main>

      {currentScreen !== 'onboarding' && (
      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 px-1">
          {mobileTabs.map(({ key, label, Icon, target, active }) => {
            const isActive = active.includes(currentScreen);
            return (
              <button
                key={key}
                type="button"
                id={`mobile-tab-${key}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavigate(target)}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg px-0.5 py-2 text-xs font-semibold tracking-tight whitespace-nowrap ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
      )}

      {/* Footer Branding Area */}
      {/* En móvil y tableta la barra inferior es fija: el pie deja su alto (4 rem + zona segura) para no quedar tapado. */}
      <footer className="border-t border-slate-100 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-6 bg-white text-slate-600 text-xs mt-12" id="mira-footer">
        <div className="max-w-4xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-600">BomberoPro — Oposición CPEI Badajoz</p>
            <p className="text-xs text-slate-600 mt-0.5">Estudio por conceptos, preguntas de test y repaso espaciado.</p>
          </div>
        </div>
      </footer>
      </div>
    </div>
    </AbrirMaterialContext.Provider>
  );
}
