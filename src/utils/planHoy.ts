import { DAILY_PENDING_KEY, readOwned } from './localOwner';
import { localDayNumber } from './localDate';
/**
 * Plan de hoy con los datos del dispositivo: lo usan la tarjeta del Inicio y la sesión diaria,
 * para que la tarjeta diga exactamente las fichas con las que empieza la sesión.
 */
import type { RecallCard } from '../data/recallCards';
import { canAccessTopic, getVisibleTopic } from '../data/recallRegistry';
import { INITIAL_QUESTIONS } from '../data/initialData';
import { getAttempts } from './db';
import { getPreferredDeckId } from './studyPreferences';
import { cardsForMinutes, estimateSecondsPerCard, getDailyMinutes, getExamDate, isFinalStretch, MIN_SECONDS_PER_CARD } from './studyPlan';
import { loadReviewLog } from './recallReviewLog';
import { getDailySessionSize, getPlan } from './plan';
import { limitesPorPlanActivos } from '../config/features';
import { GRADE_AGAIN, getCardSrs, type SrsStore } from './recallSrs';
import { construirPlanDiario, fallosRecientesPorTema, loadPrioridad, minutosPlan, type PlanDiario } from './planDiario';

/** Tema prioritario elegido por el alumno, si su plan lo incluye (igual que DailySession). */
export function temaPreferidoValido(id: string | null = getPreferredDeckId()): string | null {
  const t = id ? getVisibleTopic(id) : undefined;
  return t && canAccessTopic(t, getPlan()) ? t.id : null;
}

function intentosSeguros() {
  try {
    return getAttempts();
  } catch {
    return [];
  }
}

export function planHoyDelDispositivo(
  pool: readonly RecallCard[],
  o: { size: number; srs: SrsStore; preferredDeckId?: string | null; preguntasPendientes?: number; date?: Date },
): PlanDiario {
  const date = o.date ?? new Date();
  const preferred = o.preferredDeckId === undefined ? temaPreferidoValido() : o.preferredDeckId;
  return construirPlanDiario(pool, {
    size: o.size,
    srs: o.srs,
    date,
    preferredDeckId: preferred && pool.some(card => (card.topicId ?? card.deckId) === preferred) ? preferred : null,
    finalStretch: isFinalStretch(getExamDate()),
    fallos: fallosRecientesPorTema(pool, o.srs, intentosSeguros(), INITIAL_QUESTIONS, date),
    prioridad: loadPrioridad(),
    preguntasPendientes: o.preguntasPendientes,
  });
}

export const pendingKey = DAILY_PENDING_KEY;
export const cardKey = (card: RecallCard) => JSON.stringify([card.deckId, card.id]);

// Una nota puede persistir aunque falle la siguiente escritura de la posición.
// Los contadores también avanzan en repasos anticipados del mismo día.
export function reviewCount(srs: SrsStore, card: RecallCard): number {
  const state = getCardSrs(srs, card.deckId, card.id);
  return state ? state.correct + state.wrong : 0;
}

export type PendingGrades = [number, number, number];
export interface PendingRecallState {
  cards: RecallCard[];
  grades: PendingGrades;
  total: number;
  partial?: boolean;
}

export function restorePendingState(raw: string | null, pool: readonly RecallCard[], context: string, limit: number, srs: SrsStore, day: number): PendingRecallState | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (saved?.context !== context || !Array.isArray(saved.keys) || saved.keys.length > limit) return null;
    const validGrades = Array.isArray(saved.grades) && saved.grades.length === 3 &&
      saved.grades.every((n: unknown) => Number.isInteger(n) && (n as number) >= 0);
    const grades: PendingGrades = validGrades ? saved.grades : [0, 0, 0];
    const completed = grades[0] + grades[1] + grades[2];
    if (completed + saved.keys.length > limit) return null;
    const available = new Map(pool.map(card => [cardKey(card), card]));
    const cards: RecallCard[] = [];
    const counts = Array.isArray(saved.counts) && saved.counts.length === saved.keys.length ? saved.counts : [];
    let partial = saved.partial === true;
    for (const [index, key] of saved.keys.entries()) {
      const card = available.get(key);
      if (!card?.deckId) continue;
      available.delete(key);
      // Mantener la compatibilidad con las tandas antiguas sin contadores.
      const before = counts[index];
      if (Number.isSafeInteger(before) && before >= 0 && reviewCount(srs, card) > before) {
        // La valoración pudo proceder de otro visor. No inventar su nota en el desglose.
        partial = true;
        continue;
      }
      const state = getCardSrs(srs, card.deckId, card.id);
      if (state?.lastGrade === GRADE_AGAIN && state.due === day + 1) continue;
      cards.push(card);
    }
    // Si todas las pendientes han desaparecido o ya no son elegibles, el
    // checkpoint deja de representar una sesión reanudable. La nueva tanda
    // debe empezar también con un desglose nuevo.
    if (cards.length === 0) return null;
    return { cards, grades, total: completed + cards.length, ...(partial && { partial }) };
  } catch {
    return null;
  }
}

export function restorePending(raw: string | null, pool: readonly RecallCard[], context: string, limit: number, srs: SrsStore, day: number) {
  return restorePendingState(raw, pool, context, limit, srs, day)?.cards ?? [];
}

export function pendingContext(day: number, plan: ReturnType<typeof getPlan>, topic: string | null, minutes: number | null, examDate: string | null) {
  return JSON.stringify([day, plan, topic, minutes, examDate]);
}

// La mediana puede cambiar con cada nota. Para retomar, validar contra el
// máximo posible de los minutos elegidos y mantener el límite del plan.
export function pendingLimit(size: number, minutes: number | null, plan: ReturnType<typeof getPlan>) {
  if (minutes === null) return size;
  const max = cardsForMinutes(minutes, MIN_SECONDS_PER_CARD);
  return limitesPorPlanActivos() && plan === 'free' ? Math.min(max, getDailySessionSize(plan)) : max;
}

/** Inicio muestra únicamente la tanda que se abrirá, sin rellenarla con fichas ya valoradas. */
export function planDesdeInicio(pool: readonly RecallCard[], size: number, srs: SrsStore, preguntasPendientes: number) {
  const date = new Date();
  const day = localDayNumber(date);
  const preferredDeckId = temaPreferidoValido();
  const minutes = getDailyMinutes();
  const tier = getPlan();
  const context = pendingContext(day, tier, preferredDeckId, minutes, getExamDate());
  const pending = restorePending(readOwned(pendingKey), pool, context, pendingLimit(size, minutes, tier), srs, day);
  const plan = planHoyDelDispositivo(pending.length ? pending : pool, {
    size: pending.length || size, srs, preguntasPendientes, preferredDeckId, date,
  });
  // El ritmo actual estima el tiempo restante sin redimensionar la tanda guardada.
  if (minutes !== null) {
    const pace = estimateSecondsPerCard(loadReviewLog());
    plan.minutos = minutosPlan(pending.length || plan.cards.length, plan.preguntas, pace.secondsPerCard);
  }
  return pending.length ? { ...plan, cards: pending, temaPorFallos: null, retomar: true } : plan;
}
