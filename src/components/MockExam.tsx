/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { conceptTopicLabel } from '../utils/conceptLabels';
import { HelpCircle, Clock, CheckCircle2, XCircle, AlertTriangle, Play, RotateCcw, ArrowLeft, ArrowRight, Brain, Sparkles, Award } from 'lucide-react';
import { Question, ConfidenceLevel, Microconcept } from '../types';
import { PREGUNTAS_MUESTRA_SIMULACRO } from '../data/initialData';
import { supabase } from '../lib/supabase';
import { formatDecimal, formatPoints } from '../utils/formatNumber';
import { EXAM_CORRECT_POINTS, EXAM_INCORRECT_POINTS, examScoreBreakdown, isExamPassed, scoreOutOfTen, type ExamScoreBreakdown } from '../utils/examScoring';
import { arrangeBlueprint } from '../utils/examBlueprint';
import { recommendTopic, summarizeByTopic, type TopicSummary } from '../utils/examReport';
import { getVisibleTopic } from '../data/recallRegistry';
import { EXAM_DURATION_SECONDS, examDurationSeconds, formatExamTime, getRemainingExamSeconds } from '../utils/examTimer';
import StudentConsultation from './StudentConsultationModal';
import GuestSignupPrompt from './GuestSignupPrompt';
import FalloFichas from './FalloFichas';
import InformeSimulacro from './InformeSimulacro';
import { loadRecallPoolForPlan, type RecallCard } from '../data/recallCards';
import { fichasRelacionadas } from '../utils/fichasRelacionadas';
import { trackFunnel } from '../lib/funnel';
import { countAnswerChange } from '../utils/attempt';
import { optionLetter, shuffleAllOptions } from '../utils/shuffleOptions';
import { descartarSimulacroEnCurso, guardarSimulacroEnCurso, recuperarSimulacroEnCurso } from '../utils/simulacroEnCurso';
import { describeCheckError, fetchQuestionSession, gradeExam, isAnswerLimitError, isQuestionSessionExpired, withRevealedKey, type AnswerCheck } from '../lib/secureQuestions';

interface MockExamProps {
  microconcepts: Microconcept[];
  onFinishExam: (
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
  ) => void;
  onNavigateHome: () => void;
  /**
   * Solo con una cuenta con sesión se piden preguntas reales al servidor. En demostración
   * (sin sesión) se usan las preguntas de muestra locales: el banco real y sus respuestas no
   * se sirven a usuarios anónimos (tarea 7).
   */
  useServerQuestions?: boolean;
  /** Invitado sin cuenta: tras ver la nota, ofrecer guardar el progreso creando una cuenta. */
  onGuestSignup?: () => void;
  /** Abre el Recuerdo de un tema (`tema35`) desde la recomendación del resultado. */
  onStudyTopic?: (topicId: string) => void;
  /** Empieza el simulacro al montar (atajo «Probar un simulacro de muestra» de la Bienvenida). */
  autoStart?: boolean;
  /**
   * Avisa a la app de si hay un intento a medias, para que la navegación general (barra inferior,
   * logotipo, «Salir») pida la misma confirmación que el botón propio antes de desmontar el simulacro.
   */
  onInProgressChange?: (inProgress: boolean) => void;
  /**
   * Cuenta con sesión. Con ella, un intento a medias se conserva en memoria de la pestaña si la sesión
   * se pierde (y la app desmonta el simulacro) y se recupera al volver a entrar con la MISMA cuenta.
   */
  ownerId?: string | null;
}

/** Confirmación única al abandonar un simulacro a medias (botón propio y navegación general). */
export const EXAM_LEAVE_CONFIRM = 'El simulacro sigue en curso. Si sales ahora, perderás las respuestas de este intento. ¿Quieres salir?';

/** Pregunta fallada con los datos que ya trae (clave revelada al corregir, explicación, cita y fuente). */
interface FailedQuestion {
  id: string;
  question: string;
  answer: string;
  correctAnswer: string;
  explanation: string;
  cita?: string;
  fuente?: string;
  tema?: { numero: number; titulo: string } | null;
}

/** La explicación solo repite la respuesta y la fuente («Ficha: «X» Fuente: …»): no se muestra dos veces. */
function isRedundantExplanation(f: FailedQuestion): boolean {
  const e = f.explanation.trim();
  return /^Ficha:/.test(e) && (!f.correctAnswer || e.includes(f.correctAnswer.replace(/\.$/, '')));
}

/** Preguntas de los temas 35-40 en la muestra sin cuenta (8 de 25 en la build pública). */
const MUESTRA_TEMAS_LOCALES = PREGUNTAS_MUESTRA_SIMULACRO.filter((q) => (q.tema?.numero ?? 0) >= 35).length;

/** Línea de la fórmula de las bases (BOP de Badajoz nº 135, de 17/07/2026). */
export const EXAM_FORMULA_TEXT = `Fórmula de las bases (BOP de Badajoz nº 135, de 17/07/2026): ${formatPoints(EXAM_CORRECT_POINTS)} por acierto, ${formatPoints(EXAM_INCORRECT_POINTS)} por error y 0 en blanco.`;

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** «Fallos por tema: T35 (3), T1 (2).» con los temas del intento (orden de summarizeByTopic); null si no hay fallos. */
export function fallosPorTemaTexto(byTopic: readonly TopicSummary[]): string | null {
  const conFallos = byTopic.filter((t) => t.incorrect > 0);
  if (conFallos.length === 0) return null;
  return `Fallos por tema: ${conFallos.map((t) => `${t.numero != null ? `T${t.numero}` : t.titulo} (${t.incorrect})`).join(', ')}.`;
}

/**
 * Cómo sale la nota (01-nov-2026): aciertos × +0,200 y fallos × −0,066, con las cifras del intento y
 * la fórmula de examScoring.ts. Si la suma es negativa, se explica por qué la nota es 0.
 */
function NotaDesglose({ breakdown, correct, incorrect, blank, byTopic }: {
  breakdown: ExamScoreBreakdown; correct: number; incorrect: number; blank: number; byTopic: readonly TopicSummary[];
}) {
  const fallos = fallosPorTemaTexto(byTopic);
  return (
    <section aria-labelledby="mock-desglose-title" id="mock-desglose" className="mx-auto max-w-md space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-sm text-slate-800">
      <h4 id="mock-desglose-title" className="font-bold text-slate-900">Cómo sale tu nota</h4>
      <ul className="space-y-0.5">
        <li>{plural(correct, 'acierto', 'aciertos')} × {formatPoints(EXAM_CORRECT_POINTS)} = <strong>{formatPoints(breakdown.correctPoints)}</strong></li>
        <li>{plural(incorrect, 'fallo', 'fallos')} × {formatPoints(EXAM_INCORRECT_POINTS)} = <strong>{formatPoints(breakdown.incorrectPoints)}</strong></li>
        {blank > 0 && <li>{blank} en blanco = 0 (no restan)</li>}
      </ul>
      <p id="mock-desglose-total">
        {breakdown.clampedToZero
          ? <>Total: <strong>{formatPoints(breakdown.raw)}</strong>. Los fallos restan más de lo que suman los aciertos y la nota no baja de 0.</>
          : <>Total: <strong>{formatDecimal(breakdown.raw, 3)}</strong> puntos.</>}
      </p>
      {fallos && <p id="mock-desglose-fallos" className="text-slate-700">{fallos}</p>}
    </section>
  );
}

export default function MockExam({
  microconcepts,
  onFinishExam,
  onNavigateHome,
  useServerQuestions = false,
  onGuestSignup,
  autoStart = false,
  onStudyTopic,
  onInProgressChange,
  ownerId = null
}: MockExamProps) {
  // Intento a medias de esta cuenta que se quedó sin sesión (solo con preguntas del servidor).
  const [recuperado, setRecuperado] = useState(() => (ownerId && useServerQuestions ? recuperarSimulacroEnCurso(ownerId) : null));
  const [examStarted, setExamStarted] = useState(() => recuperado !== null);
  const [examFinished, setExamFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>(() => recuperado?.questions ?? []);
  // grade_exam_v3 solo admite reintentos con las mismas respuestas.
  const [submission, setSubmission] = useState<'editing' | 'grading' | 'retry'>(
    recuperado?.submitted ? 'retry' : 'editing'
  );
  const submitted = submission !== 'editing';
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [sampleMode, setSampleMode] = useState(() => recuperado?.sampleMode ?? false);
  const [blueprintWarning, setBlueprintWarning] = useState<string | null>(() => recuperado?.blueprintWarning ?? null);
  const [currentIdx, setCurrentIdx] = useState(() => recuperado?.currentIdx ?? 0);
  const [examSeed, setExamSeed] = useState<number | null>(() => recuperado?.examSeed ?? null);
  
  // User states
  const [answers, setAnswers] = useState<Record<string, string>>(() => recuperado?.answers ?? {});
  const [confidences, setConfidences] = useState<Record<string, ConfidenceLevel>>(() => recuperado?.confidences ?? {});
  const [responseTimes, setResponseTimes] = useState<Record<string, number>>(() => recuperado?.responseTimes ?? {});
  
  // Time keeping
  const [startTime, setStartTime] = useState<number>(() => recuperado?.startTime ?? 0);
  const [currentQuestionStart, setCurrentQuestionStart] = useState<number>(() => (recuperado?.currentQuestionStart ?? (recuperado ? Date.now() : 0)));
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [remainingTime, setRemainingTime] = useState(EXAM_DURATION_SECONDS);
  // Tiempo agotado: se congelan las respuestas y la corrección automática se intenta una sola vez.
  const [timeUp, setTimeUp] = useState(false);
  const autoFinishTriedRef = useRef(false);
  const hasExamInProgress = examStarted && !examFinished;
  const onInProgressChangeRef = useRef(onInProgressChange);
  onInProgressChangeRef.current = onInProgressChange;
  useEffect(() => {
    onInProgressChangeRef.current?.(hasExamInProgress);
  }, [hasExamInProgress]);
  useEffect(() => () => onInProgressChangeRef.current?.(false), []);
  // Copia en memoria del intento a medias (por cuenta) para recuperarlo si la sesión se pierde.
  useEffect(() => {
    if (!ownerId || !useServerQuestions) return;
    if (!hasExamInProgress) {
      if (examFinished) descartarSimulacroEnCurso(ownerId);
      return;
    }
    guardarSimulacroEnCurso(ownerId, {
      questions, answers, confidences, responseTimes, answerChanges: { ...answerChangesRef.current },
      submitted, currentIdx, startTime, currentQuestionStart, sampleMode, blueprintWarning, examSeed,
    });
  }, [ownerId, useServerQuestions, hasExamInProgress, examFinished, questions, answers, confidences, responseTimes, submitted, currentIdx, startTime, currentQuestionStart, sampleMode, blueprintWarning, examSeed]);
  // Fichas para enlazar cada fallo con las suyas (se cargan al ver el resultado).
  const [recallPool, setRecallPool] = useState<RecallCard[]>([]);
  useEffect(() => {
    if (!examFinished) return;
    let alive = true;
    loadRecallPoolForPlan().then((p) => alive && setRecallPool(p), () => undefined);
    return () => { alive = false; };
  }, [examFinished]);
  const finishStartedRef = useRef(false);
  // Una corrección puede llegar después de abandonar el examen o cambiar de cuenta.
  const mountedRef = useRef(false);
  React.useLayoutEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  const answerChangesRef = useRef<Record<string, number>>(recuperado?.answerChanges ?? {});
  const resultsSummaryRef = useRef<HTMLDivElement>(null);
  const retryButtonRef = useRef<HTMLButtonElement>(null);
  // Tras volver a entrar o fallar la entrega, las respuestas ya están cerradas.
  React.useLayoutEffect(() => {
    if (submission === 'retry') retryButtonRef.current?.focus();
  }, [submission]);

  const questionTitleRef = useRef<HTMLHeadingElement>(null);
  // Al volver a entrar en la misma pestaña, la pregunta ya está montada
  // sin pasar por el inicio de examen. No enfocar intentos ya enviados.
  const focusQuestionRef = useRef(recuperado !== null && !recuperado.submitted);

  React.useLayoutEffect(() => {
    if (!focusQuestionRef.current) return;
    focusQuestionRef.current = false;
    const title = questionTitleRef.current;
    if (!title) return;
    title.focus({ preventScroll: true });
    // Al avanzar desde opciones largas, recuperar el inicio sin moverlo en cada tick.
    const top = title.getBoundingClientRect().top;
    const header = document.getElementById('mira-header');
    const inset = header && getComputedStyle(header).position === 'sticky'
      ? header.getBoundingClientRect().bottom : 0;
    if (top < inset || top >= window.innerHeight) {
      title.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    }
  }, [examStarted, currentIdx]);

  // Results cache for the local review screen
  const [testResults, setTestResults] = useState<{
    score: number;
    maxScore: number;
    breakdown: ExamScoreBreakdown;
    passed: boolean;
    pct: number;
    avgTime: number;
    correctCount: number;
    incorrectCount: number;
    blankCount: number;
    generalStats: { correct: number; incorrect: number; blank: number };
    specificStats: { correct: number; incorrect: number; blank: number };
    failedConcepts: string[];
    falseDomains: string[];
    byTopic: TopicSummary[];
    failedQuestions: FailedQuestion[];
  } | null>(null);

  // Generate 10 random mixed questions from the database
  const startNewExam = async () => {
    setIsLoading(true);
    try {
      // Intentar obtener de Supabase
      let selected: Question[] = [];
      const generatedSeed = (Math.random() * 2) - 1;
      let esMuestra = false;
      setExamSeed(generatedSeed);

      if (supabase && useServerQuestions) {
        // C2: la sesión del servidor limita el conjunto que grade_exam_v3 puede corregir.
        try {
          selected = await fetchQuestionSession(supabase, 'begin_exam_session_v3', { p_seed: generatedSeed });
        } catch (error) {
          console.error('No se pudo obtener el simulacro del servidor; se usa la muestra local:', error);
        }
      }
      
      // Fallback a las iniciales si falla o no hay datos suficientes
      if (!selected || selected.length === 0) {
        // Sin cuenta: la muestra pública (25 en el build público; el banco real de 55 requiere cuenta).
        console.warn(`Usando la muestra pública local (${PREGUNTAS_MUESTRA_SIMULACRO.length} preguntas)`);
        selected = [...PREGUNTAS_MUESTRA_SIMULACRO].sort(() => 0.5 - Math.random());
        esMuestra = true;
        setSampleMode(true);
        setBlueprintWarning(null);
      } else {
        setSampleMode(false);
        // Bases: 50 puntuables + 5 de reserva y el 30 % de T35-40 entre las puntuables.
        const bp = arrangeBlueprint(selected);
        selected = bp.questions;
        setBlueprintWarning(bp.complete ? null : `El banco solo permite ${selected.length} preguntas y ${bp.localScored} de los temas 35-40 entre las puntuables (las bases piden ${bp.localRequired}).`);
      }

      setRecuperado(null);
      setQuestions(shuffleAllOptions(selected));
      trackFunnel('exam_start');
      setCurrentIdx(0);
      setAnswers({});
      setConfidences({});
      setResponseTimes({});
      answerChangesRef.current = {};
      finishStartedRef.current = false;
      autoFinishTriedRef.current = false;
      setSubmission('editing');
      setGradeError(null);
      setTimeUp(false);
      focusQuestionRef.current = true;
      setExamStarted(true);
      setExamFinished(false);
      setTestResults(null);
      setStartTime(Date.now());
      setCurrentQuestionStart(Date.now());
      setRemainingTime(examDurationSeconds(selected.length, esMuestra));
    } catch (err) {
      console.error("Error iniciando el simulacro:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Al volver de segundo plano puede llegar un toque antes del siguiente intervalo.
  const duracion = examDurationSeconds(questions.length, sampleMode);
  const tick = () => {
    const remaining = getRemainingExamSeconds(startTime, Date.now(), duracion);
    setRemainingTime(remaining);
    if (remaining > 0) return false;
    setTimeUp(true);
    if (!autoFinishTriedRef.current) {
      autoFinishTriedRef.current = true;
      finishAndEvaluate();
    }
    return true;
  };

  const handleSelectAnswer = (option: string) => {
    if (timeUp || submitted || finishStartedRef.current || tick()) return;
    const questionId = questions[currentIdx].id;
    answerChangesRef.current[questionId] = (answerChangesRef.current[questionId] || 0)
      + countAnswerChange(answers[questionId] ?? null, option);
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleSelectConfidence = (conf: ConfidenceLevel) => {
    if (timeUp || submitted || finishStartedRef.current || tick()) return;
    setConfidences(prev => ({ ...prev, [questions[currentIdx].id]: conf }));
  };

  const handleNavigateHome = () => {
    if (
      hasExamInProgress
      && !window.confirm(EXAM_LEAVE_CONFIRM)
    ) {
      return;
    }

    // Ya confirmado aquí: la app no debe volver a preguntar al navegar.
    if (ownerId) descartarSimulacroEnCurso(ownerId);
    onInProgressChangeRef.current?.(false);
    onNavigateHome();
  };

  // El reloj del examen sigue corriendo al recuperar la sesión, hasta el límite oficial.
  const elapsedForCurrent = () => {
    const end = Math.min(Date.now(), startTime + duracion * 1000);
    return Math.max(0, Math.round((end - currentQuestionStart) / 1000));
  };

  const handleNext = () => {
    if (timeUp || submitted) {
      finishAndEvaluate();
      return;
    }
    if (finishStartedRef.current || tick()) return;
    if (currentIdx < questions.length - 1) {
      const elapsed = elapsedForCurrent();
      setResponseTimes(prev => ({ ...prev, [questions[currentIdx].id]: elapsed }));
      focusQuestionRef.current = true;
      setCurrentIdx(prev => prev + 1);
      setCurrentQuestionStart(Date.now());
    } else {
      // Calculate total time
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      setTotalElapsedTime(totalTime);
      finishAndEvaluate();
    }
  };

  const finishAndEvaluate = async () => {
    if (finishStartedRef.current) return;
    finishStartedRef.current = true;
    setSubmission('grading');
    setGradeError(null);

    // Congelar antes de esperar al servidor. Un reintento conserva incluso un tiempo de 0 s.
    const currentId = questions[currentIdx].id;
    const times = { ...responseTimes, [currentId]: responseTimes[currentId] ?? elapsedForCurrent() };
    setResponseTimes(times);

    // C2: corrección en el servidor (grade_exam); la muestra local se corrige en el navegador.
    let checks: Record<string, AnswerCheck>;
    try {
      checks = await gradeExam(supabase, questions, answers);
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('No se pudo corregir el simulacro:', err);
      finishStartedRef.current = false;
      // grade_exam_v3 devuelve duplicate para la misma entrega, incluso caducada.
      // Si ya corrigió otras respuestas, reenviar estas nunca podrá sustituirlas.
      const rpc = err as { code?: string; message?: string } | null;
      const conflict = rpc?.code === '23505' && rpc.message === 'exam_already_submitted';
      if (conflict || isQuestionSessionExpired(err)) {
        if (ownerId) descartarSimulacroEnCurso(ownerId);
        setRecuperado(null);
        setExamStarted(false);
        setSubmission('editing');
        setGradeError(conflict
          ? 'El servidor ya corrigió este simulacro con otras respuestas. No podemos sustituirlas ni mostrar aquí su nota. Puedes comenzar uno nuevo.'
          : 'Este simulacro ha caducado y no se ha podido calcular la nota. Puedes comenzar uno nuevo.');
        return;
      }
      setSubmission('retry');
      if (rpc?.code === '22023' && rpc.message === 'answer_not_a_unique_option') {
        setGradeError('El servidor no puede validar una pregunta o su respuesta. Puedes conservar la entrega y reintentar más tarde o elegir «Volver al inicio» para abandonar este intento.');
        return;
      }
      setGradeError(isAnswerLimitError(err) ? describeCheckError(err) : 'No se pudo corregir el simulacro. Revisa la conexión y pulsa «Reintentar corrección». Se enviarán las mismas respuestas.');
      return;
    }
    if (!mountedRef.current) return;
    setGradeError(null);
    setQuestions(prev => prev.map(q => (checks[q.id] ? withRevealedKey(q, checks[q.id]) : q)));

    // Evaluate results
    const submissionResults = questions.map((q: Question & { nivel?: number }, index) => {
      const ans = answers[q.id] || '';
      const correct = ans !== '' && Boolean(checks[q.id]?.correct);
      // If blank, confidence doesn't really matter, but default to 'media' if absent to avoid type errors
      const confidence = confidences[q.id] || 'media';
      const rTime = times[q.id] ?? 0;
      const isSpecific = q.tema ? q.tema.numero >= 35 : false;
      const isReserve = index >= 50; // questions 51-55 are reserve

      return {
        questionId: q.id,
        microconceptId: q.microconcept_id,
        // El selector de simulacro devuelve nivel numérico y la muestra local usa level.
        level: q.nivel ?? q.level,
        answered: ans !== '',
        answer: ans,
        correct,
        confidence,
        responseTime: rTime,
        answerChanges: answerChangesRef.current[q.id] || 0,
        isSpecific,
        isReserve,
        tema: q.tema ?? null
      };
    });

    // Score only the official (first 50) questions
    const officialResults = submissionResults.filter(r => !r.isReserve);
    const officialCount = officialResults.length;

    const correctCount = officialResults.filter(r => r.correct).length;
    const incorrectCount = officialResults.filter(r => r.answered && !r.correct).length;
    const blankCount = officialCount - correctCount - incorrectCount;
    
    const breakdown = examScoreBreakdown({ correct: correctCount, incorrect: incorrectCount });
    const score = breakdown.score; // la nota no baja de 0
    const maxScore = Math.round(officialCount * EXAM_CORRECT_POINTS * 1000) / 1000;
    const passed = isExamPassed(score, maxScore);
    const pct = Math.round((correctCount / officialCount) * 100);
    const avgTime = officialCount > 0 ? Math.round(officialResults.reduce((acc, r) => acc + r.responseTime, 0) / officialCount) : 0;

    const failedConcepts = Array.from(new Set(
      officialResults.filter(r => r.answered && !r.correct).map(r => r.microconceptId)
    ));

    const falseDomains = Array.from(new Set(
      officialResults.filter(r => r.answered && !r.correct && r.confidence === 'alta').map(r => r.microconceptId)
    ));

    const generalResults = officialResults.filter(r => !r.isSpecific);
    const specificResults = officialResults.filter(r => r.isSpecific);

    setTestResults({
      score,
      maxScore,
      breakdown,
      passed,
      pct,
      avgTime,
      correctCount,
      incorrectCount,
      blankCount,
      generalStats: {
        correct: generalResults.filter(r => r.correct).length,
        incorrect: generalResults.filter(r => r.answered && !r.correct).length,
        blank: generalResults.filter(r => !r.answered).length
      },
      specificStats: {
        correct: specificResults.filter(r => r.correct).length,
        incorrect: specificResults.filter(r => r.answered && !r.correct).length,
        blank: specificResults.filter(r => !r.answered).length
      },
      failedConcepts,
      falseDomains,
      byTopic: summarizeByTopic(officialResults),
      failedQuestions: questions
        .map((q, index) => ({ q, index, ans: answers[q.id] || '' }))
        .filter(({ q, index, ans }) => index < 50 && ans !== '' && !checks[q.id]?.correct)
        .map(({ q, ans }) => ({
          id: q.id,
          question: q.question,
          answer: ans,
          correctAnswer: checks[q.id]?.correctAnswer ?? q.correct_answer ?? '',
          explanation: checks[q.id]?.explanation ?? q.explanation ?? '',
          cita: q.cita,
          fuente: q.fuente,
          tema: q.tema ?? null,
        })),
    } as any);

    setExamFinished(true);
    trackFunnel('exam_finish');
    
    // Save attempts in the primary database (only for answered questions, including reserve if answered)
    onFinishExam(submissionResults.filter(r => r.answered), submissionResults.length);
  };

  useEffect(() => {
    if (!examStarted || examFinished || submitted || startTime === 0) return;

    const timerId = window.setInterval(tick, 1_000);
    tick();
    return () => window.clearInterval(timerId);
  }, [examStarted, examFinished, submitted, startTime, answers, confidences, responseTimes, questions, currentQuestionStart, duracion]);

  useEffect(() => {
    if (!hasExamInProgress) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasExamInProgress]);

  useEffect(() => {
    if (examFinished && testResults) resultsSummaryRef.current?.focus();
  }, [examFinished, testResults]);

  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (autoStart && !autoStartedRef.current && !examStarted) {
      autoStartedRef.current = true;
      void startNewExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const getConceptText = (id: string) => {
    return microconcepts.find(mc => mc.id === id)?.text || id;
  };

  return (
    <div className="space-y-6" id="mock-exam-root">
      {/* Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-2" id="mock-exam-nav">
        <button
          id="btn-back-home-mock"
          onClick={handleNavigateHome}
          className="flex min-h-11 items-center gap-1 -ml-1 px-1 text-sm font-semibold text-slate-600 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </button>
        <StudentConsultation
          variant="button"
          context="Simulacro de Examen"
          defaultReason="Tests y simulacros"
        />
      </div>

      {gradeError && !examFinished && (
        <div role="alert" id="mock-exam-grade-error" className="p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-sm">
          {gradeError}
        </div>
      )}

      {/* BEFORE START SCREEN */}
      {!examStarted && (
        <div className="max-w-2xl mx-auto p-5 sm:p-8 bg-white border border-slate-100 rounded-2xl sm:rounded-3xl shadow-sm text-center space-y-6" id="exam-intro-card">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <HelpCircle className="w-8 h-8 animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-800">Simulacro</h2>
            <p className="text-base text-slate-600 max-w-md mx-auto">
              {useServerQuestions ? 'Practica con 55 preguntas (50 + 5 de reserva)' : 'Practica con una muestra de preguntas'} siguiendo la estructura indicada en las bases de CPEI Badajoz. Las preguntas pertenecen al banco de BomberoPro y no son preguntas oficiales de exámenes anteriores.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left text-sm text-slate-700 space-y-3 max-w-md mx-auto">
            <p className="font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-500" />
              Reglas del simulacro:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-1 leading-normal">
              <li>Fórmula oficial: <strong>{formatPoints(EXAM_CORRECT_POINTS)}</strong> por acierto, <strong>{formatPoints(EXAM_INCORRECT_POINTS)}</strong> por error y 0 en blanco.</li>
              {useServerQuestions ? (
                <>
                  <li>Consta de <strong>55 preguntas (50 + 5 reserva)</strong>.</li>
                  <li>Proporción oficial: <strong>30% de preguntas de temas 35-40</strong> garantizado.</li>
                </>
              ) : (
                <>
                <li>Sin cuenta es un <strong>simulacro de muestra de {PREGUNTAS_MUESTRA_SIMULACRO.length} preguntas</strong> con {MUESTRA_TEMAS_LOCALES} de los temas 35-40, cerca del 30 % de las bases. El completo de 55 preguntas se hace con cuenta.</li>
                <li>Tiempo: <strong>{Math.round(examDurationSeconds(PREGUNTAS_MUESTRA_SIMULACRO.length, true) / 60)} minutos</strong>, el mismo ritmo que el examen real (60 minutos para 55 preguntas).</li>
                </>
              )}
              <li>Preguntas en orden aleatorio, como en el examen.</li>
              <li>Al terminar verás tu nota, cada fallo con la respuesta correcta y su fuente, y qué tema repasar primero.</li>
            </ul>
          </div>

          <button
            id="btn-start-exam"
            onClick={startNewExam}
            disabled={isLoading}
            className="w-full max-w-md py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition text-base flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                Preparando...
              </span>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Comenzar simulacro
              </>
            )}
          </button>
        </div>
      )}

      {/* ACTIVE EXAM RUNNING */}
      {recuperado && examStarted && !examFinished && !submitted && (
        <p role="status" id="mock-recuperado" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          Se cerró tu sesión durante el simulacro. Hemos recuperado tu simulacro en curso con tus respuestas; el tiempo ha seguido corriendo.
        </p>
      )}

      {examStarted && !examFinished && questions.length > 0 && sampleMode && (
        <p role="note" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {useServerQuestions
            ? `Simulacro de muestra con las ${questions.length} preguntas públicas: no se pudo cargar el banco completo.`
            : `Simulacro de muestra: ${questions.length} preguntas con el reparto de las bases. El completo de 55 preguntas se hace con cuenta.`}
        </p>
      )}
      {examStarted && !examFinished && blueprintWarning && (
        <p role="note" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{blueprintWarning}</p>
      )}
      {examStarted && !examFinished && questions.length > 0 && (
        <div className="max-w-3xl mx-auto space-y-4" id="active-exam-container">
          {/* Progress bar and counter */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-sm text-slate-600">
            <span>Pregunta {currentIdx + 1} de {questions.length}</span>
            {submitted && !timeUp ? (
              <span aria-live="polite">{submission === 'grading' ? 'Corrigiendo el simulacro…' : 'Respuestas cerradas. Falta confirmar la corrección.'}</span>
            ) : <span
              role="timer"
              aria-live={remainingTime <= 300 ? 'polite' : 'off'}
              aria-atomic="true"
              className={remainingTime <= 300 ? 'font-bold text-rose-600' : ''}
            >
              Tiempo restante: {formatExamTime(remainingTime)}
            </span>}
          </div>
          <div
            className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden"
            role="progressbar"
            aria-label="Progreso del simulacro"
            aria-valuemin={1}
            aria-valuemax={questions.length}
            aria-valuenow={currentIdx + 1}
          >
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question layout */}
          <div className="p-4 sm:p-6 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-6">
            <h3 ref={questionTitleRef} tabIndex={-1} id="mock-question-text" className="scroll-mt-28 text-lg font-bold text-slate-900 leading-snug">
              {questions[currentIdx].question}
            </h3>

            {/* Answer options */}
            <div className="space-y-2.5" role="group" aria-labelledby="mock-question-text">
              {questions[currentIdx].options?.map((option, idx) => {
                const isSelected = answers[questions[currentIdx].id] === option;
                return (
                  <button
                    key={idx}
                    id={`mock-option-${idx}`}
                    onClick={() => handleSelectAnswer(option)}
                    disabled={timeUp || submitted}
                    aria-pressed={isSelected}
                    className={`w-full min-h-12 text-left px-4 py-3 text-base rounded-xl border transition flex items-center justify-between leading-snug ${
                      isSelected
                        ? 'border-indigo-600 border-2 bg-indigo-50 text-indigo-900 font-semibold'
                        : 'border-slate-500 bg-white hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span><span className="font-bold mr-1" aria-hidden="true">{optionLetter(idx)})</span>{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Confidence Widget */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <span id="mock-confidence-label" className="text-sm font-semibold text-slate-600 block">
                ¿Cómo de seguro estás?
              </span>
              
              <div className="grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-labelledby="mock-confidence-label">
                {['baja', 'media', 'alta'].map(lvl => {
                  const isSelected = confidences[questions[currentIdx].id] === lvl;
                  let selectedStyle = 'border-slate-500 bg-white hover:bg-slate-50 text-slate-700';
                  if (isSelected) {
                    if (lvl === 'baja') selectedStyle = 'border-amber-500 bg-amber-50 text-amber-700';
                    if (lvl === 'media') selectedStyle = 'border-indigo-500 bg-indigo-50 text-indigo-700';
                    if (lvl === 'alta') selectedStyle = 'border-emerald-500 bg-emerald-50 text-emerald-700';
                  }

                  return (
                    <button
                      key={lvl}
                      id={`mock-conf-btn-${lvl}`}
                      onClick={() => handleSelectConfidence(lvl as ConfidenceLevel)}
                      disabled={timeUp || submitted}
                      aria-pressed={isSelected}
                      aria-label={`Confianza ${lvl}`}
                      className={`min-h-12 p-3 text-base font-semibold rounded-xl border transition text-center capitalize ${selectedStyle}`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next Button */}
            <button
              ref={retryButtonRef}
              id="btn-mock-next"
              disabled={submission === 'grading' || (!submitted && !timeUp && !!answers[questions[currentIdx].id] && !confidences[questions[currentIdx].id])}
              onClick={handleNext}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-500 rounded-xl font-semibold text-base transition shadow-sm text-center flex items-center justify-center gap-1"
            >
              {submission === 'grading' ? 'Corrigiendo…' : submitted ? 'Reintentar corrección'
                : timeUp || currentIdx === questions.length - 1 ? 'Finalizar Examen' : 'Siguiente'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* EXAM REPORT SCREEN */}
      {examFinished && testResults && (
        <div className="max-w-3xl mx-auto space-y-6" id="exam-finished-container">
          {/* Congrats banner card */}
          <div
            ref={resultsSummaryRef}
            className="p-5 sm:p-6 bg-white text-slate-900 rounded-2xl sm:rounded-3xl shadow-sm text-center space-y-4 border border-slate-200"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            aria-labelledby="mock-result-title"
            aria-describedby="mock-result-summary"
            tabIndex={-1}
          >
            <Award className="w-12 h-12 text-amber-500 mx-auto" aria-hidden="true" />
            <div>
              <h3 id="mock-result-title" className="text-xl font-bold text-slate-900">Simulacro terminado</h3>
              <p className="text-sm text-slate-600">Tu resultado y qué repasar ahora.</p>
              <p id="mock-result-summary" className="sr-only">
                Nota {formatDecimal(testResults.score)} de {formatDecimal(testResults.maxScore)}. Acierto {testResults.pct} por ciento. Tiempo medio {testResults.avgTime} {testResults.avgTime === 1 ? 'segundo' : 'segundos'}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-3 max-w-md mx-auto pt-4 border-t border-slate-200">
              <div>
                <span className="block text-xs uppercase text-slate-600">Nota</span>
                <strong className={`text-2xl sm:text-3xl font-extrabold ${testResults.passed ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {formatDecimal(testResults.score)}
                </strong>
                <span className="text-sm text-slate-600"> de {formatDecimal(testResults.maxScore)}</span>
                {testResults.maxScore !== 10 && (
                  <span className="block text-xs text-slate-600 mt-0.5">Equivale a {formatDecimal(scoreOutOfTen(testResults.score, testResults.maxScore), 1)} sobre 10</span>
                )}
                <span className={`block text-sm uppercase font-bold mt-0.5 ${testResults.passed ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {testResults.passed ? '✓ Aprobado' : '✗ Suspenso'}
                </span>
              </div>
              <div>
                <span className="block text-xs uppercase text-slate-600">Aciertos / Fallos / Blancos</span>
                <div className="text-xl sm:text-2xl font-bold flex items-center justify-center gap-1.5 mt-1">
                  <span className="text-emerald-700" title="Aciertos">{testResults.correctCount}</span>
                  <span className="text-slate-500 font-normal">/</span>
                  <span className="text-rose-600" title="Fallos">{testResults.incorrectCount}</span>
                  <span className="text-slate-500 font-normal">/</span>
                  <span className="text-slate-500" title="En blanco">{testResults.blankCount}</span>
                </div>
              </div>
              <div>
                <span className="block text-xs uppercase text-slate-600">Tiempo medio</span>
                <strong className="text-2xl sm:text-3xl font-extrabold text-indigo-600">{testResults.avgTime} s</strong>
              </div>
            </div>

            <NotaDesglose
              breakdown={testResults.breakdown}
              correct={testResults.correctCount}
              incorrect={testResults.incorrectCount}
              blank={testResults.blankCount}
              byTopic={testResults.byTopic}
            />

            <p id="mock-formula" className="mx-auto max-w-md text-xs text-slate-600">{EXAM_FORMULA_TEXT}</p>

            {(() => {
              const rec = recommendTopic(testResults.byTopic);
              const recTopic = rec?.numero != null ? getVisibleTopic(`tema${rec.numero}`) : undefined;
              return (
                <section aria-labelledby="mock-recomendacion-title" id="mock-recomendacion" className="mx-auto max-w-md space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left">
                  <h4 id="mock-recomendacion-title" className="text-base font-bold text-slate-900">Qué estudiar ahora</h4>
                  {rec ? (
                    <p className="text-sm text-slate-800">
                      Empieza por {rec.numero != null ? <strong>el tema {rec.numero} ({rec.titulo})</strong> : <strong>{rec.titulo.toLowerCase()}</strong>}:
                      {' '}no acertaste {rec.incorrect + rec.blank} de {rec.total} {rec.total === 1 ? 'pregunta' : 'preguntas'}
                      {rec.incorrect > 0 && rec.blank > 0 ? ` (${rec.incorrect} ${rec.incorrect === 1 ? 'fallo' : 'fallos'} y ${rec.blank} en blanco)` : ''}.
                    </p>
                  ) : (
                    <p className="text-sm text-slate-800">Has acertado todas las preguntas puntuables. Repite el simulacro en unos días para comprobar que lo recuerdas.</p>
                  )}
                  {rec && recTopic && onStudyTopic && (
                    <button type="button" id="btn-mock-study-topic" onClick={() => onStudyTopic(recTopic.id)}
                      className="min-h-11 w-full rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-100">
                      Estudiar ahora las fichas del tema {rec.numero}
                    </button>
                  )}
                </section>
              );
            })()}

            {onGuestSignup && <GuestSignupPrompt what="el simulacro" onSignup={onGuestSignup} />}

            <details className="mx-auto max-w-md text-left" id="mock-fallos-por-tema" open>
              <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-slate-800">Resultado por tema</summary>
              <table className="w-full text-sm">
                <caption className="sr-only">Aciertos, fallos y blancos por tema</caption>
                <thead>
                  <tr className="text-xs text-slate-600"><th scope="col" className="py-1 text-left font-semibold">Tema</th><th scope="col" className="w-10 font-semibold"><span aria-hidden="true">✓</span><span className="sr-only">Aciertos</span></th><th scope="col" className="w-10 font-semibold"><span aria-hidden="true">✗</span><span className="sr-only">Fallos</span></th><th scope="col" className="w-10 font-semibold"><span aria-hidden="true">—</span><span className="sr-only">En blanco</span></th></tr>
                </thead>
                <tbody>
                  {testResults.byTopic.map((t) => (
                    <tr key={t.numero ?? 'otras'} className="border-t border-slate-200">
                      <th scope="row" className="py-1.5 pr-2 text-left font-normal text-slate-800">{t.numero != null ? `T${t.numero} · ${t.titulo}` : t.titulo}</th>
                      <td className="text-center text-emerald-700">{t.correct}</td>
                      <td className="text-center text-rose-700">{t.incorrect}</td>
                      <td className="text-center text-slate-700">{t.blank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>


            {testResults.failedQuestions.length > 0 && (
              <section aria-labelledby="mock-fallos-title" id="mock-fallos" className="mx-auto max-w-md space-y-3 text-left">
                <h4 id="mock-fallos-title" className="text-base font-bold text-slate-900">
                  Tus fallos, con la respuesta correcta ({testResults.failedQuestions.length})
                </h4>
                <ol className="space-y-3">
                  {testResults.failedQuestions.map((f, i) => (
                    <li key={f.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 space-y-1.5">
                      {f.tema && <p className="text-xs font-semibold text-slate-600">T{f.tema.numero} · {f.tema.titulo}</p>}
                      <p className="font-semibold text-slate-900">{i + 1}. {f.question}</p>
                      <p><span className="text-rose-700 font-semibold">Tu respuesta:</span> {f.answer}</p>
                      {f.correctAnswer && <p><span className="text-emerald-700 font-semibold">Correcta:</span> {f.correctAnswer}</p>}
                      {f.explanation && !isRedundantExplanation(f) && <p className="text-slate-700">{f.explanation}</p>}
                      {f.cita && <blockquote className="border-l-4 border-indigo-600 bg-slate-50 px-2 py-1 text-slate-700">«{f.cita}»</blockquote>}
                      {f.fuente && <p className="text-xs text-slate-600">Fuente: {f.fuente}</p>}
                      <FalloFichas id={f.id} tema={f.tema?.numero} fuente={f.fuente} fichas={fichasRelacionadas(f, recallPool)} onOpenFichas={onStudyTopic} />
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <InformeSimulacro byTopic={testResults.byTopic} fallos={testResults.failedQuestions} pool={recallPool} />

            {/* Topic Breakdown */}
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto pt-4 border-t border-slate-200 text-xs text-slate-600">
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                <span className="block text-xs uppercase text-slate-600 mb-1">Temas 1-34</span>
                <div className="flex justify-between items-center px-1">
                  <span className="text-emerald-700">{testResults.generalStats.correct} <CheckCircle2 className="w-3 h-3 inline" /></span>
                  <span className="text-rose-700">{testResults.generalStats.incorrect} <XCircle className="w-3 h-3 inline" /></span>
                  <span className="text-slate-600">{testResults.generalStats.blank} <span className="inline-block w-3 h-3 text-center">-</span></span>
                </div>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                <span className="block text-xs uppercase text-slate-600 mb-1">Temas 35-40</span>
                <div className="flex justify-between items-center px-1">
                  <span className="text-emerald-700">{testResults.specificStats.correct} <CheckCircle2 className="w-3 h-3 inline" /></span>
                  <span className="text-rose-700">{testResults.specificStats.incorrect} <XCircle className="w-3 h-3 inline" /></span>
                  <span className="text-slate-600">{testResults.specificStats.blank} <span className="inline-block w-3 h-3 text-center">-</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Diagnostics Column */}
          <div className="grid grid-cols-1 gap-6" id="diagnostics-columns">
            {/* Meta Data */}
            {/* La semilla se conserva (examSeed) para reproducir el examen, pero no se muestra al alumno. */}
            
            {/* False Domains (Severe Risk) */}
            <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-3">
              <h4 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500" aria-hidden="true" />
                Fallos con mucha seguridad ({testResults.falseDomains.length})
              </h4>
              
              {testResults.falseDomains.length === 0 ? (
                <p className="text-sm text-slate-700 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/30">
                  ¡Excelente! No se detectó exceso de confianza sobre respuestas incorrectas. Tu autocalibración es alta.
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Cometiste fallos en preguntas que marcaste con alta confianza. Estos son los errores más peligrosos de la oposición:
                  </p>
                  {testResults.falseDomains.map(id => (
                    <div key={id} className="p-2.5 bg-rose-50 rounded-lg text-sm text-rose-800 break-words font-serif leading-relaxed border border-rose-100">
                      <strong>{conceptTopicLabel(id, questions)}:</strong> «{getConceptText(id)}»
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Footer Navigation */}
          <div className="flex flex-wrap justify-center gap-3 pt-2" id="exam-report-footer">
            <button
              id="btn-re-test"
              onClick={startNewExam}
              className="min-h-11 px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-500 rounded-xl font-semibold text-sm transition flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Repetir simulacro
            </button>
            <button
              id="btn-nav-home-mock-finish"
              onClick={onNavigateHome}
              className="min-h-11 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm transition shadow"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
