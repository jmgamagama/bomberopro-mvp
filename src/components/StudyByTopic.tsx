/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Play, CheckCircle2, XCircle } from 'lucide-react';
import { Question } from '../types';
import { materialDeTema } from '../data/materialTemas';
import { supabase } from '../lib/supabase';
import { saveAttemptToServer, toLevelInt } from '../lib/saveAttemptToServer';
import StudentConsultation from './StudentConsultationModal';
import ReportQuestionButton from './ReportQuestionButton';
import { shuffleAllOptions } from '../utils/shuffleOptions';
import { hayVentanaModal, leerAtajo } from '../utils/atajosEstudio';
import { checkAnswer, describeCheckError, fetchQuestionSession, needsNewQuestionSession, withRevealedKey } from '../lib/secureQuestions';
import { useActiveTimer } from '../hooks/useActiveTimer';
import { validResponseMs } from '../utils/activeTimer';
import { newStudySessionId, startStudySession, finishStudySession } from '../lib/studySession';
import TopicSearch from './TopicSearch';
import { matchesTopic } from '../utils/topicSearch';
import ConceptOutline, { ConceptCountBadge, useConceptSummary, useTopicTotals } from './ConceptOutline';
import { pedirTemas, temasEnCache } from '../lib/temasCache';
import Skeleton from './Skeleton';
import EsquemaTema from './EsquemaTema';

interface TopicOption {
  id: number;
  numero: number;
  nombre: string;
}

/** Tamaños de tanda (el servidor admite hasta 50, migración 59). ~30 s por pregunta. */
export const TAMANOS_TANDA = [
  { n: 10, etiqueta: '10', tiempo: '≈5 min' },
  { n: 25, etiqueta: '25', tiempo: '≈12 min' },
  { n: 50, etiqueta: '50', tiempo: '≈25 min' },
] as const;

interface StudyByTopicProps {
  session: any;
  onNavigateHome: () => void;
  /** Abre «Material por tema» en ese tema (solo se muestra el botón si el tema tiene material). */
  onOpenMaterial?: (tema: number) => void;
}

export default function StudyByTopic({ session, onNavigateHome, onOpenMaterial }: StudyByTopicProps) {
  const [topics, setTopics] = useState<TopicOption[]>(() => (temasEnCache() ?? []) as TopicOption[]);
  const [selected, setSelected] = useState<number[]>([]);
  const [tanda, setTanda] = useState<number>(10);
  const [topicQuery, setTopicQuery] = useState('');
  const [loadingTopics, setLoadingTopics] = useState(() => temasEnCache() === null);
  // Recuentos reales de conceptos por tema y mapa de conceptos desplegable (migración 23).
  const { resumen: conceptSummary, listo: conceptSummaryListo } = useConceptSummary();
  const totales = useTopicTotals();
  const [outlineTema, setOutlineTema] = useState<number | null>(null);
  // Esquema por conceptos (migración 70). Sin la función en la base de datos o sin cuenta, no hay botón.
  const [conEsquema, setConEsquema] = useState<number[]>([]);
  const [esquemaTema, setEsquemaTema] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [started, setStarted] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answered, setAnswered] = useState(false);
  // Tiempo ACTIVO de la pregunta (se pausa con la pestaña oculta y al responder; ver utils/activeTimer).
  // La tanda forma parte de la clave: al renovarla en la misma posición, el tiempo empieza de cero.
  const timer = useActiveTimer(`${started}-${idx}-${questions[idx]?.delivery_session_id ?? ''}`, { running: started && !answered });
  const [correctCount, setCorrectCount] = useState(0);
  // Sesión de estudio en curso (para medir sesiones terminadas). null si no hay cuenta.
  const sessionIdRef = useRef<string | null>(null);
  const finishedRef = useRef(false);
  const answeringRef = useRef(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  // La tanda caducó en el servidor (2 h): se ofrece cargar otra con los mismos temas.
  const [sessionExpired, setSessionExpired] = useState(false);
  // Cambia con cada tanda cargada: una corrección que vuelve tarde de la tanda anterior no toca la nueva.
  const batchRef = useRef(0);

useEffect(() => {
  // Con lista guardada se pinta al instante; se actualiza por detrás (lib/temasCache).
  let vivo = true;
  void pedirTemas().then((data) => {
    if (!vivo) return;
    if (data) setTopics(data as TopicOption[]);
    setLoadingTopics(false);
  });
  return () => { vivo = false; };
}, []);

const cuenta = session?.user?.id ?? null;
useEffect(() => {
  let vivo = true;
  setConEsquema([]);
  setEsquemaTema(null);
  if (!cuenta || !supabase) return;
  Promise.resolve(supabase.rpc('get_temas_con_esquema'))
    .then((res) => { if (vivo && Array.isArray(res?.data)) setConEsquema(res.data as number[]); })
    .catch(() => { /* sin esquema: la pantalla sigue igual */ });
  return () => { vivo = false; };
}, [cuenta]);

const toggleTopic = (id: number) => {
  setSelected(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
};

const startStudy = async () => {
  if (selected.length === 0) return;
  setLoadingQuestions(true);
  // C2: preguntas sin clave; la sesión devuelta por el servidor limita las correcciones.
  let data: Question[] | null = null;
  try {
    data = await fetchQuestionSession(supabase, 'begin_topic_session_v3', { p_topic_ids: selected, p_limit: tanda });
  } catch (err) {
    console.error('No se pudieron cargar las preguntas del tema:', err);
    // Solo al renovar una tanda caducada: sin aviso, el botón parecería no hacer nada.
    if (started) setCheckError('No se pudieron cargar preguntas nuevas. Revisa la conexión y vuelve a intentarlo.');
  }
  if (data) {
    batchRef.current += 1;
    setCheckError(null);
    setSessionExpired(false);
    answeringRef.current = false;
    setAnswer('');
    setAnswered(false);
    setQuestions(shuffleAllOptions(data as Question[]));
    finishedRef.current = false;
    answeringRef.current = false;
    sessionIdRef.current = session?.user?.id ? newStudySessionId() : null;
    if (sessionIdRef.current) {
      void startStudySession(sessionIdRef.current, 'estudio_por_temas', selected, (data as Question[]).length);
    }
    setStarted(true);
    setIdx(0);
    setCorrectCount(0);
  }
  setLoadingQuestions(false);
};

const currentQuestion = questions[idx];

// Al llegar a la pantalla de resultados, la sesión queda terminada (una sola vez).
useEffect(() => {
  if (started && questions.length > 0 && idx >= questions.length && sessionIdRef.current && !finishedRef.current) {
    finishedRef.current = true;
    void finishStudySession(sessionIdRef.current, 'estudio_por_temas');
  }
}, [started, idx, questions.length]);

const confirmAnswer = async (chosen: string) => {
  // Un toque responde. El ref evita guardar dos veces si se pulsa rápido dos opciones.
  if (!currentQuestion || !chosen || answered || answeringRef.current) return;
  answeringRef.current = true;
  setAnswer(chosen);
  // Se mide antes de esperar al servidor; más de 2 min activos = sin dato (null).
  const responseMs = validResponseMs(timer.getElapsedMs());
  let isCorrect = false;
  const batch = batchRef.current;
  try {
    const check = await checkAnswer(supabase, currentQuestion, chosen);
    isCorrect = check.correct;
    const answeredIdx = idx;
    if (batchRef.current === batch) {
      setQuestions(prev => prev.map((q, i) => (i === answeredIdx ? withRevealedKey(q, check) : q)));
    }
  } catch (err) {
    console.error('No se pudo corregir la respuesta:', err);
    // Respuesta tardía de una tanda ya sustituida: su error no pertenece a las preguntas en pantalla.
    if (batchRef.current !== batch) return;
    setCheckError(describeCheckError(err));
    setSessionExpired(needsNewQuestionSession(err));
    setAnswer('');
    answeringRef.current = false;
    return;
  }
  // Si la tanda cambió mientras se corregía, la respuesta confirmada se guarda igual, sin tocar la pantalla.
  if (batchRef.current === batch) {
    setCheckError(null);
    if (isCorrect) setCorrectCount(c => c + 1);
    setAnswered(true);
  }
  if (supabase && session?.user?.id) {
    await saveAttemptToServer({
      p_user_id: session.user.id,
      p_question_id: Number(currentQuestion.id),
      p_acierto: isCorrect,
      p_respuesta: chosen,
      p_tiempo_ms: responseMs,
      p_modo: 'estudio_por_temas',
      p_session_id: sessionIdRef.current,
      p_nivel: toLevelInt(currentQuestion.level),
      p_confidence: null
    });
  }
};

const nextQuestion = () => {
  answeringRef.current = false;
  setAnswer('');
  setAnswered(false);
  setIdx(i => i + 1);
};

const restart = () => {
  setStarted(false);
  setQuestions([]);
  setIdx(0);
  setSelected([]);
};

// Las tandas se emiten para una cuenta. Si entra otra (o se cierra la sesión) con la pantalla abierta,
// la tanda anterior se descarta: ni se muestra a la cuenta nueva ni recibe correcciones tardías.
const userId = session?.user?.id ?? null;
const lastUserId = useRef(userId);
useEffect(() => {
  if (lastUserId.current === userId) return;
  lastUserId.current = userId;
  batchRef.current += 1;
  answeringRef.current = false;
  sessionIdRef.current = null;
  setCheckError(null);
  setSessionExpired(false);
  setAnswer('');
  setAnswered(false);
  setCorrectCount(0);
  restart();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [userId]);

// Atajos de teclado en ordenador (../utils/atajosEstudio): A/B/C responden (como un toque) e Intro pasa
// a la siguiente. El oyente se registra una vez y lee el estado actual por la referencia.
const atajoRef = useRef<(e: KeyboardEvent) => void>(() => {});
atajoRef.current = (e: KeyboardEvent) => {
  if (!started || !currentQuestion || esquemaTema !== null || hayVentanaModal()) return;
  const opciones = currentQuestion.options || [];
  const a = leerAtajo(e, opciones.length);
  if (!a) return;
  if (answered) {
    if (a.tipo === 'principal') { e.preventDefault(); nextQuestion(); }
  } else if (a.tipo === 'opcion' && !answeringRef.current) {
    e.preventDefault();
    void confirmAnswer(opciones[a.indice]);
  }
};
useEffect(() => {
  const oyente = (e: KeyboardEvent) => atajoRef.current(e);
  window.addEventListener('keydown', oyente);
  return () => window.removeEventListener('keydown', oyente);
}, []);

const h = React.createElement;

if (esquemaTema !== null && cuenta) {
  return h(EsquemaTema, {
    tema: esquemaTema,
    nombre: topics.find(t => t.numero === esquemaTema)?.nombre ?? '',
    userId: cuenta,
    onVolver: () => setEsquemaTema(null),
  });
}

if (!started) {
  return h('div', { className: 'min-h-screen bg-fondo p-4' },
           h('div', { className: 'max-w-2xl mx-auto' },
             h('div', { className: 'flex items-center justify-between mb-4' },
               h('button', { onClick: onNavigateHome, className: 'flex items-center gap-2 text-slate-600' },
                 h(ArrowLeft, { size: 20 }), ' Volver'
               ),
               h(StudentConsultation, {
                 variant: 'button',
                 context: 'Estudio por Temas',
                 defaultReason: 'Temario y estudio',
               })
             ),
             h('h1', { className: 'text-2xl font-bold text-slate-900 mb-2' }, 'Temas'),
             h('p', { className: 'text-slate-600 mb-6' }, 'Elige uno o varios temas para practicar preguntas centradas en ese contenido.'),
             loadingTopics
             ? h(Skeleton, { label: 'Cargando temas...', block: false, lines: 5 })
             : h('div', { className: 'mb-3' },
                 h(TopicSearch, { id: 'por-temas-buscar-tema', value: topicQuery, onChange: setTopicQuery, shown: topics.filter(t => matchesTopic(topicQuery, t.numero, t.nombre)).length, total: topics.length })
               ),
             loadingTopics
             ? null
             : h('div', { className: 'grid grid-cols-1 gap-2 mb-6' },
                 topics.filter(t => matchesTopic(topicQuery, t.numero, t.nombre)).map(t => h('div', { key: t.id, className: 'space-y-2' },
                   h('div', {
                     // Móvil: título a todo el ancho y acciones debajo, igual en los 40 temas. Pantalla ancha: en una fila.
                     className: 'flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-lg border ' + (selected.includes(t.id) ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-white')
                   },
                     h('label', { className: 'flex flex-1 items-center gap-3 cursor-pointer' },
                       h('input', {
                         type: 'checkbox',
                         checked: selected.includes(t.id),
                         onChange: () => toggleTopic(t.id),
                         className: 'w-4 h-4 shrink-0'
                       }),
                       h('span', { className: 'flex min-w-0 flex-col' },
                         h('span', { className: 'text-sm text-slate-800' }, 'T' + t.numero + ' · ' + t.nombre),
                         h(ConceptCountBadge, { tema: conceptSummary[t.numero], listo: conceptSummaryListo, preguntas: totales[t.numero] })
                       )
                     ),
                     (onOpenMaterial && materialDeTema(t.numero)) || conceptSummary[t.numero] || conEsquema.includes(t.numero) ? h('div', { className: 'flex items-center gap-2 pl-7 sm:pl-0' },
                       conEsquema.includes(t.numero) ? h('button', {
                         type: 'button',
                         onClick: () => setEsquemaTema(t.numero),
                         'aria-label': 'Esquema del tema ' + t.numero,
                         className: 'shrink-0 min-h-11 rounded-lg border border-orange-300 px-3 text-xs font-semibold text-orange-700 hover:bg-orange-50'
                       }, 'Esquema') : null,
                       onOpenMaterial && materialDeTema(t.numero) ? h('button', {
                         type: 'button',
                         onClick: () => onOpenMaterial(t.numero),
                         'aria-label': 'Material del tema ' + t.numero,
                         className: 'shrink-0 min-h-11 rounded-lg border border-orange-300 px-3 text-xs font-semibold text-orange-700 hover:bg-orange-50'
                       }, 'Material') : null,
                       // El esquema ya incluye todos los conceptos: no se ofrecen dos listas de lo mismo.
                       conceptSummary[t.numero] && !conEsquema.includes(t.numero) ? h('button', {
                         type: 'button',
                         'aria-expanded': outlineTema === t.numero,
                         onClick: () => setOutlineTema(outlineTema === t.numero ? null : t.numero),
                         className: 'shrink-0 min-h-11 px-3 text-xs font-semibold text-indigo-700 underline'
                       }, outlineTema === t.numero ? 'Ocultar' : 'Ver conceptos') : null
                     ) : null
                   ),
                   outlineTema === t.numero && !conEsquema.includes(t.numero) ? h(ConceptOutline, { tema: t.numero }) : null
                 ))
                 ),
             h('fieldset', { className: 'mb-4' },
               h('legend', { className: 'text-sm font-semibold text-slate-800 mb-2' }, '¿Cuántas preguntas?'),
               h('div', { className: 'grid grid-cols-3 gap-2', role: 'radiogroup' },
                 TAMANOS_TANDA.map(o => h('button', {
                   key: o.n,
                   type: 'button',
                   role: 'radio',
                   'aria-checked': tanda === o.n,
                   'aria-label': o.n + ' preguntas, ' + o.tiempo.replace('≈', 'unos '),
                   onClick: () => setTanda(o.n),
                   className: 'min-h-11 rounded-lg border px-2 py-2 text-sm font-semibold ' +
                     (tanda === o.n ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-slate-200 bg-white text-slate-700')
                 }, o.etiqueta, h('span', { className: 'block text-xs font-normal text-slate-500' }, o.tiempo)))
               ),
               h('p', { className: 'mt-2 text-xs text-slate-500' }, 'Primero tus repasos pendientes y después preguntas que aún no has visto. Al terminar puedes pedir otra tanda.')
             ),
             h('button', {
               onClick: startStudy,
               disabled: selected.length === 0 || loadingQuestions,
               className: 'w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold disabled:opacity-50'
             },
               h(Play, { size: 18 }), ' ' + (loadingQuestions ? 'Cargando...' : 'Empezar (' + selected.length + ' tema' + (selected.length === 1 ? '' : 's') + ')')
               )
             )
           );
}

if (started && questions.length === 0) {
  return h('div', { className: 'min-h-screen bg-fondo p-4 flex items-center justify-center' },
           h('div', { className: 'text-center' },
             h('p', { className: 'text-slate-600 mb-4' }, 'No hay preguntas disponibles para los temas seleccionados.'),
             h('button', { onClick: restart, className: 'text-indigo-700 font-semibold' }, 'Volver a elegir temas')
             )
           );
}

if (idx >= questions.length) {
  return h('div', { className: 'min-h-screen bg-fondo p-4 flex items-center justify-center' },
           h('div', { className: 'max-w-md w-full text-center bg-white rounded-xl p-6 shadow' },
             h('h2', { className: 'text-xl font-bold text-slate-900 mb-2' }, 'Sesión completada'),
             h('p', { className: 'text-slate-600 mb-4' }, 'Acertaste ' + correctCount + ' de ' + questions.length + ' preguntas.'),
             questions.length < tanda
             ? h('p', { className: 'text-sm text-slate-500 mb-4', 'data-testid': 'banco-corto' },
                 'Estos temas tienen ' + questions.length + ' pregunta' + (questions.length === 1 ? '' : 's') + ' disponible' + (questions.length === 1 ? '' : 's') + ' por ahora.')
             : null,
             checkError ? h('p', { role: 'alert', className: 'mb-3 text-sm text-rose-800' }, checkError) : null,
             h('button', {
               type: 'button',
               id: 'topic-next-batch',
               onClick: () => { void startStudy(); },
               disabled: loadingQuestions,
               className: 'w-full mb-2 min-h-11 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-semibold disabled:opacity-60'
             }, loadingQuestions ? 'Cargando…' : 'Otras ' + tanda + ' preguntas de estos temas'),
             h('div', { className: 'flex gap-2' },
               h('button', { onClick: restart, className: 'flex-1 bg-slate-200 text-slate-800 py-2 rounded-lg font-semibold' }, 'Elegir otros temas'),
               h('button', { onClick: onNavigateHome, className: 'flex-1 bg-slate-200 text-slate-800 py-2 rounded-lg font-semibold' }, 'Inicio')
               )
             )
           );
}

return h('div', { className: 'min-h-screen bg-fondo p-4' },
         h('div', { className: 'max-w-2xl mx-auto' },
           h('div', { className: 'flex items-center justify-between mb-4' },
             h('button', { onClick: onNavigateHome, className: 'flex items-center gap-2 text-slate-600' },
               h(ArrowLeft, { size: 20 }), ' Salir'
             ),
             h('div', { className: 'flex items-center gap-3' },
               h('span', { className: 'text-sm text-slate-500' }, 'Pregunta ' + (idx + 1) + '/' + questions.length),
               h(StudentConsultation, {
                 variant: 'button',
                 context: 'Estudio por Temas: Pregunta ' + (idx + 1),
                 defaultReason: 'Temario y estudio',
               }),
               h(ReportQuestionButton, { questionId: currentQuestion.id, onReported: nextQuestion })
             )
           ),
           checkError
           ? h('p', { role: 'alert', id: 'topic-check-error', className: 'mb-3 p-3 rounded-lg border border-rose-300 bg-rose-50 text-rose-900 text-sm' }, checkError)
           : null,
           checkError && sessionExpired
           ? h('button', {
               type: 'button',
               id: 'topic-renew-session',
               onClick: () => { void startStudy(); },
               disabled: loadingQuestions,
               className: 'mb-3 w-full min-h-[44px] px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-sm disabled:opacity-60'
             }, loadingQuestions ? 'Cargando…' : 'Cargar preguntas nuevas')
           : null,
           h('div', { className: 'bg-white rounded-xl p-5 shadow mb-4' },
             h('p', { className: 'text-slate-900 font-medium mb-4' }, currentQuestion.question),
             h('div', { className: 'flex flex-col gap-2' },
               (currentQuestion.options || []).map((opt, i) => {
                 const isSelected = answer === opt;
                 const isCorrectOpt = opt === currentQuestion.correct_answer;
                 let cls = 'border-slate-200 bg-white';
                 if (answered) {
                   if (isCorrectOpt) cls = 'border-green-500 bg-green-50';
                   else if (isSelected) cls = 'border-red-500 bg-red-50';
                 } else if (isSelected) {
                   cls = 'border-indigo-600 bg-indigo-50';
                 }
                 return h('button', {
                   key: i,
                   onClick: () => { void confirmAnswer(opt); },
                   disabled: answered,
                   className: 'text-left p-3 rounded-lg border ' + cls
                 }, h('span', { className: 'font-bold mr-1', 'aria-hidden': 'true' }, String.fromCharCode(65 + i) + ')'), h('span', null, opt));
               })
               ),
             !answered
             ? h('p', { className: 'mt-3 hidden text-xs text-slate-500 pointer-fine:block', 'data-testid': 'ayuda-teclado' },
                 'Teclado: A, B o C para responder · Intro para seguir.')
             : null,
             answered && currentQuestion.explanation
             ? h('div', { className: 'mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-700 flex gap-2' },
                 answer === currentQuestion.correct_answer
                 ? h(CheckCircle2, { className: 'text-green-500 shrink-0', size: 18 })
                 : h(XCircle, { className: 'text-red-500 shrink-0', size: 18 }),
                 h('span', null, currentQuestion.explanation,
                   currentQuestion.cita ? h('span', { className: 'block mt-1 text-slate-500', 'data-testid': 'cita-literal' }, `Cita literal: «${currentQuestion.cita}»`) : null)
                 )
             : null
             ),
           answered
           ? h('button', {
             onClick: nextQuestion,
             className: 'w-full bg-slate-900 text-white py-3 rounded-lg font-semibold'
           }, idx + 1 >= questions.length ? 'Ver resultado' : 'Siguiente')
           : null
           )
         );
}
