import { useEffect, useState } from 'react';
import { BookOpenCheck, CalendarClock, Check, FileText, Flame, HelpCircle, Lock, Play } from 'lucide-react';
import { CONVOCATORIA_CPEI_2026 as C } from '../data/convocatoria';
import { canAccessTopic, getVisibleBloques, getVisibleTopic, getVisibleTotalCards, type RecallTopic } from '../data/recallRegistry';
import { getPreferredDeckId, setPreferredDeckId } from '../utils/studyPreferences';
import { completeOnboarding } from '../utils/onboarding';
import {
  estimateSecondsPerCard,
  getDailyMinutes,
  getExamDate,
  resolveDailySessionSize,
  setDailyMinutes,
  setExamDate,
} from '../utils/studyPlan';
import { loadReviewLog } from '../utils/recallReviewLog';
import { isPlanesEnabled, limitesPorPlanActivos } from '../config/features';
import ExamDateField from './ExamDateField';
import DailyMinutesField from './DailyMinutesField';
import TopicSearch from './TopicSearch';
import TemasEnPreparacion from './TemasEnPreparacion';
import { matchesTopic } from '../utils/topicSearch';
import { canAccessDeck, getDailySessionSize, getPlan, planSummary, PLAN_COPY } from '../utils/plan';
import { getTemasEnPreparacion, getVisibleDecks } from '../data/recallRegistry';
import { loadPublishedConceptSummary, type PublishedConceptSummary } from '../lib/publishedConceptSummary';

/** Miles con punto también en 4 cifras («2.483»), como en el resto de textos del proyecto. */
const formatMiles = (n: number) => new Intl.NumberFormat('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions).format(n);

interface OnboardingProps {
  /** El opositor pulsó «Empezar sesión diaria»: abrir la sesión ya en la primera ficha. */
  onStart: () => void;
  onFirstRecall?: () => void;
  /** «Saltar»: ir al inicio sin cambiar preferencias. */
  onSkip: () => void;
  /** Invitado: ir directo a la primera pregunta de un simulacro de muestra. */
  onTryExam?: () => void;
  /** Abre la página de planes (solo con VITE_FEATURE_PLANES). */
  onOpenPlanes?: () => void;
  /**
   * Con cuenta, el primer paso es el Tema 1 piloto (material revisado y progreso guardado en la
   * cuenta) en lugar de las fichas de repaso, que solo se guardan en el navegador.
   */
  cuenta?: boolean;
}

const ALL = 'todos';

/**
 * Bienvenida para usuario nuevo: convocatoria + elegir tema (o todos) + empezar.
 * Dos toques hasta la primera ficha: tema → «Empezar sesión diaria».
 */
export default function Onboarding({ onStart, onSkip, onFirstRecall, onTryExam, onOpenPlanes, cuenta = false }: OnboardingProps) {
  const plan = getPlan();
  const [resumen, setResumen] = useState<PublishedConceptSummary | null>(null);
  const [resumenLoading, setResumenLoading] = useState(true);
  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    setResumen(null);
    setResumenLoading(true);
    void loadPublishedConceptSummary(controller.signal).then((result) => {
      if (!disposed) {
        setResumen(controller.signal.aborted ? null : result);
        setResumenLoading(false);
      }
      clearTimeout(timeout);
    });
    return () => { disposed = true; clearTimeout(timeout); controller.abort(); };
  }, [cuenta]);
  const showPlans = isPlanesEnabled() && plan === 'free';
  const planCards = getVisibleDecks().filter((d) => canAccessDeck(d.id, plan)).reduce((n, d) => n + d.count, 0);
  const [choice, setChoice] = useState<string>(() => {
    const stored = getVisibleTopic(getPreferredDeckId() ?? '');
    return stored && canAccessTopic(stored, plan) ? stored.id : ALL;
  });

  const [examDate, setExamDateChoice] = useState<string | null>(() => getExamDate());
  const [minutes, setMinutesChoice] = useState<number | null>(() => getDailyMinutes());
  const [reviewLog] = useState(() => loadReviewLog());
  const planSize = getDailySessionSize(plan);
  const sessionSize = resolveDailySessionSize(planSize, minutes, reviewLog, limitesPorPlanActivos() && plan === 'free');

  /** Guarda tema, minutos y fecha elegidos (tanto al empezar la sesión como al ir al simulacro). */
  const savePreferences = () => {
    setPreferredDeckId(choice === ALL ? null : choice);
    setExamDate(examDate);
    setDailyMinutes(minutes);
    completeOnboarding('started');
  };

  const start = () => {
    if (cuenta) {
      completeOnboarding('started');
      onStart();
      return;
    }
    savePreferences();
    onStart();
  };

  const skip = () => {
    completeOnboarding('skipped');
    onSkip();
  };

  const [query, setQuery] = useState('');
  type Option = { id: string; label: string; detail: string; locked: boolean };
  const toOption = (t: RecallTopic): Option => ({
    id: t.id,
    label: `${t.shortLabel} · ${t.name}`,
    detail: t.decks.length > 1 ? `${t.count} fichas · ${t.decks.length} lotes` : `${t.count} fichas`,
    locked: !canAccessTopic(t, plan),
  });
  // «Todos los temas» y, debajo, los temas agrupados por bloque (parte común / específica).
  const groups: { id: string; label: string | null; options: Option[] }[] = [
    { id: ALL, label: null, options: [{ id: ALL, label: showPlans ? 'Todos los temas de tu plan' : 'Todos los temas', detail: showPlans ? `${planCards} fichas en Gratis` : `${getVisibleTotalCards()} fichas`, locked: false }] },
    ...getVisibleBloques()
      .map((b) => ({ b, topics: b.topics.filter((t) => matchesTopic(query, t.tema, t.name, t.title, t.shortLabel)) }))
      .filter(({ topics }) => topics.length > 0)
      .map(({ b, topics }) => ({ id: b.id, label: `${b.label} · ${b.topics.length} ${b.topics.length === 1 ? 'tema' : 'temas'}`, options: topics.map(toOption) })),
  ];
  const enPreparacion = getTemasEnPreparacion();
  const totalTopics = getVisibleBloques().reduce((n, b) => n + b.topics.length, 0);
  const shownTopics = groups.reduce((n, g) => n + (g.id === ALL ? 0 : g.options.length), 0);

  return (
    <section aria-labelledby="onboarding-title" className="mx-auto max-w-2xl space-y-4 sm:space-y-5 sm:py-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-indigo-700 sm:text-sm">Bienvenida</p>
          <h1 id="onboarding-title" className="mt-0.5 text-xl font-black leading-tight text-slate-900 sm:text-2xl">
            Prepara tu oposición a {C.plaza} del {C.organismo}
          </h1>
          {/* Publicado no acredita revisión humana; sin consulta válida no se anuncian cifras. */}
          <p id="onboarding-valor" aria-busy={resumenLoading} className="mt-1 text-[13px] leading-snug text-slate-700 sm:text-sm">
            <strong className="text-slate-900">{resumen
              ? `${formatMiles(resumen.fichas)} fichas publicadas de ${resumen.temas} temas`
              : 'Fichas por temas'}</strong>, cada una con su fuente oficial, y simulacro con la puntuación del examen.
            {!cuenta && ' Empiezas sin cuenta.'}
          </p>
        </div>
        <button
          type="button"
          onClick={skip}
          className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        >
          Saltar
        </button>
      </div>

      {!cuenta && onFirstRecall && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => { completeOnboarding('started'); onFirstRecall(); }}
            className="min-h-12 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700"
          >
            Probar 5 fichas del Tema 1
          </button>
          <a href="#onboarding-buscar-tema" className="inline-flex min-h-11 items-center px-2 font-semibold text-indigo-700 underline">
            Elegir otro tema
          </a>
        </div>
      )}

      <div className="space-y-2 rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-sm sm:space-y-3 sm:p-5" id="onboarding-convocatoria">
        <p className="text-sm font-bold text-slate-900 sm:text-base">
          Convocatoria {C.organismo} 2026 · {C.plazas} plazas
        </p>
        <ul className="space-y-1.5 text-[13px] leading-snug text-slate-700 sm:text-sm">
          <li className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              {C.plaza}: {C.plazas} plazas ({C.desglosePlazas}).
            </span>
          </li>
          <li className="flex gap-2">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <span>
              Bases en el {C.bases}, anuncio {C.anuncio}.
            </span>
          </li>
          <li className="flex gap-2">
            <Flame className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" aria-hidden="true" />
            <span>
              {C.pesoTemasLocales.texto} <span className="text-slate-500">Fuente: {C.pesoTemasLocales.fuente}.</span>
            </span>
          </li>
          <li className="flex gap-2">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span>{C.fechaExamen ? `Fecha de examen: ${C.fechaExamen}.` : 'Fecha de examen: aún sin publicar.'}</span>
          </li>
        </ul>
      </div>

      {showPlans && (
        <div id="onboarding-planes" className="space-y-1 rounded-2xl border border-slate-200 bg-white p-3.5 text-[13px] leading-snug text-slate-700 sm:text-sm">
          <p><strong className="text-slate-900">{planSummary('free')}</strong></p>
          <p>
            <Lock className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
            {planSummary('pro')}{' '}
            {onOpenPlanes && (
              <button type="button" onClick={onOpenPlanes} className="min-h-11 font-semibold text-indigo-700 underline">
                Ver planes
              </button>
            )}
          </p>
        </div>
      )}

      {cuenta ? (
        <div id="onboarding-tema1" className="space-y-1.5 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <BookOpenCheck className="h-4 w-4" aria-hidden="true" /> Tu primer paso
          </p>
          <p className="text-base font-bold text-slate-900">Tema 1 · Constitución, Título Preliminar</p>
          <p className="text-sm text-slate-700">
            Esquema, desarrollo y texto del BOE, con preguntas que se adaptan a tu nivel. Tu progreso se guarda en tu cuenta.
          </p>
        </div>
      ) : (<>
      <fieldset className="space-y-2">
        <legend className="text-sm font-bold text-slate-800">¿Qué quieres repasar primero?</legend>
        <TopicSearch id="onboarding-buscar-tema" value={query} onChange={setQuery} shown={shownTopics} total={totalTopics} enPreparacion={enPreparacion} />
        <div className="space-y-3" role="radiogroup" aria-label="Tema para la sesión diaria">
          {groups.map((g) => (
            <div key={g.id} role="presentation" id={`onboarding-grupo-${g.id}`} className="space-y-2">
              {g.label && (
                <p aria-hidden="true" className="px-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  {g.label}
                </p>
              )}
              {g.options.map((o) => {
                const selected = choice === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-disabled={o.locked || undefined}
                    disabled={o.locked}
                    id={`onboarding-opcion-${o.id}`}
                    onClick={() => setChoice(o.id)}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition ${
                      selected ? 'border-indigo-300 bg-indigo-50 text-indigo-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug break-words">
                        {o.locked && <Lock className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />}
                        {o.label} <span className="font-normal text-slate-600">· {o.detail}{o.locked ? ` · ${PLAN_COPY.lockedDeck}` : ''}</span>
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <TemasEnPreparacion id="onboarding-en-preparacion" temas={enPreparacion} />
      </fieldset>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
        <DailyMinutesField
          idPrefix="onboarding"
          value={minutes}
          onChange={setMinutesChoice}
          estimate={estimateSecondsPerCard(reviewLog)}
          defaultSize={planSize}
          sessionSize={sessionSize}
        />
        <ExamDateField
          idPrefix="onboarding"
          value={examDate}
          onChange={setExamDateChoice}
          plan={plan}
          minutes={minutes}
          sessionSize={sessionSize}
          cardsAt30={resolveDailySessionSize(planSize, 30, reviewLog, limitesPorPlanActivos() && plan === 'free')}
          preferredTopicId={choice === ALL ? null : choice}
        />
      </div>
      </>)}

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-slate-200 bg-slate-50/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <button
          type="button"
          id="btn-onboarding-empezar"
          onClick={start}
          className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-bold ${!cuenta && onFirstRecall
            ? 'border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
            : 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'}`}
        >
          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
          {cuenta ? 'Empezar por el Tema 1' : 'Empezar sesión diaria'}
        </button>
        {onTryExam && (
          <button
            type="button"
            id="btn-onboarding-simulacro"
            onClick={() => {
              savePreferences();
              onTryExam();
            }}
            className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            Probar un simulacro de muestra
          </button>
        )}
        <p className="mt-1.5 text-center text-xs text-slate-500">{cuenta
          ? 'Después tendrás todos los temas en «Estudiar».'
          : 'Puedes cambiar el tema, el tiempo y la fecha más tarde desde la Sesión diaria.'}</p>
      </div>
    </section>
  );
}
