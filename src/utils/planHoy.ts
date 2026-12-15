import { readOwned } from './localOwner';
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
import { getDailyMinutes, getExamDate, isFinalStretch } from './studyPlan';
import { getPlan } from './plan';
import { GRADE_AGAIN, getCardSrs, type SrsStore } from './recallSrs';
import { construirPlanDiario, fallosRecientesPorTema, loadPrioridad, type PlanDiario } from './planDiario';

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
  return construirPlanDiario(pool, {
    size: o.size,
    srs: o.srs,
    date,
    preferredDeckId: o.preferredDeckId === undefined ? temaPreferidoValido() : o.preferredDeckId,
    finalStretch: isFinalStretch(getExamDate()),
    fallos: fallosRecientesPorTema(pool, o.srs, intentosSeguros(), INITIAL_QUESTIONS, date),
    prioridad: loadPrioridad(),
    preguntasPendientes: o.preguntasPendientes,
  });
}

export const pendingKey = 'dailyRecallPending_v1';
export const cardKey = (card: RecallCard) => JSON.stringify([card.deckId, card.id]);

export function restorePending(raw: string | null, pool: readonly RecallCard[], context: string, limit: number, srs: SrsStore, day: number) {
  if (!raw) return [];
  try {
    const saved = JSON.parse(raw);
    if (saved?.context !== context || !Array.isArray(saved.keys) || saved.keys.length > limit) return [];
    const available = new Map(pool.map(card => [cardKey(card), card]));
    const remaining: RecallCard[] = [];
    for (const key of saved.keys) {
      const card = available.get(key);
      if (!card?.deckId) continue;
      available.delete(key);
      const state = getCardSrs(srs, card.deckId, card.id);
      if (state?.lastGrade === GRADE_AGAIN && state.due === day + 1) continue;
      remaining.push(card);
    }
    return remaining;
  } catch {
    return [];
  }
}

export function pendingContext(day: number, plan: ReturnType<typeof getPlan>, topic: string | null, minutes: number | null, examDate: string | null) {
  return JSON.stringify([day, plan, topic, minutes, examDate]);
}

/** Inicio muestra únicamente la tanda que se abrirá, sin rellenarla con fichas ya valoradas. */
export function planDesdeInicio(pool: readonly RecallCard[], size: number, srs: SrsStore, preguntasPendientes: number) {
  const date = new Date();
  const day = localDayNumber(date);
  const preferredDeckId = temaPreferidoValido();
  const context = pendingContext(day, getPlan(), preferredDeckId, getDailyMinutes(), getExamDate());
  const pending = restorePending(readOwned(pendingKey), pool, context, size, srs, day);
  const plan = planHoyDelDispositivo(pending.length ? pending : pool, {
    size, srs, preguntasPendientes, preferredDeckId, date,
  });
  return pending.length ? { ...plan, cards: pending, temaPorFallos: null, retomar: true } : plan;
}
