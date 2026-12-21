import { expect, it } from 'vitest';
import { pickDailyRecallSession } from './dailySession';
import { construirPlanDiario } from './planDiario';
import { localDayNumber } from './localDate';
import { learningState } from './recallLearning';
import { GRADE_AGAIN, GRADE_GOOD, GRADE_HARD, isMastered, scheduleReview } from './recallSrs';

it('una única plaza conserva la fallida vencida y respeta el día de espera', () => {
  const date = new Date(2026, 11, 15, 12);
  const day = localDayNumber(date);
  const pool = ['fallo', 'nueva'].map(id => ({ id, deckId: 'x', prompt: id, answer: 'a', fuente: 'f' }));
  const choose = (last: number) => pickDailyRecallSession(pool, 1, date, {
    srs: { x: { fallo: scheduleReview(undefined, GRADE_AGAIN, last) } },
  });
  expect(choose(day - 1)).toEqual([pool[0]]);
  expect(choose(day)).toEqual([pool[1]]);
});

it('dos respuestas dudosas dejan la ficha en progreso sin modificar el intervalo', () => {
  const first = scheduleReview(undefined, GRADE_HARD, 100);
  const second = scheduleReview(first, GRADE_HARD, first.due);
  expect(learningState(second)).toBe('EN_PROGRESO');
  expect(second.interval).toBe(2);
  expect(learningState(scheduleReview(second, GRADE_GOOD, second.due))).toBe('CONSOLIDADO');
});

it('una duda en una ficha madura retira el dominio sin reiniciar su calendario', () => {
  const first = scheduleReview(undefined, GRADE_GOOD, 100);
  const second = scheduleReview(first, GRADE_GOOD, first.due);
  const mature = scheduleReview(second, GRADE_GOOD, second.due);
  expect(isMastered(mature)).toBe(true);
  for (const day of [mature.due - 1, mature.due]) {
    const hard = scheduleReview(mature, GRADE_HARD, day);
    expect(learningState(hard)).toBe('EN_PROGRESO');
    expect(isMastered(hard)).toBe(false);
    expect(hard.interval >= mature.interval).toBe(true);
    const immediate = scheduleReview(hard, GRADE_GOOD, day);
    expect(immediate).toMatchObject({ correct: hard.correct + 1, due: hard.due, reps: hard.reps });
    expect(isMastered(immediate)).toBe(false);
    expect(learningState(immediate)).toBe('EN_PROGRESO');
    const early = scheduleReview(immediate, GRADE_GOOD, hard.due - 1);
    expect(isMastered(early)).toBe(false);
    expect(isMastered(scheduleReview(early, GRADE_GOOD, hard.due))).toBe(true);
    expect(isMastered(scheduleReview(hard, GRADE_GOOD, hard.due))).toBe(true);
  }
});

it('no adelanta una fallida de hoy ni al rellenar plazas ni en tramo final', () => {
  const date = new Date(2026, 11, 15, 12);
  const day = localDayNumber(date);
  const pool = ['fallo', 'nueva'].map(id => ({ id, deckId: 'x', prompt: id, answer: 'a', fuente: 'f' }));
  const srs = { x: { fallo: scheduleReview(undefined, GRADE_AGAIN, day) } };
  for (const finalStretch of [false, true]) {
    const options = { srs, finalStretch };
    expect(pickDailyRecallSession(pool, 2, date, options)).toEqual([pool[1]]);
    expect(pickDailyRecallSession(pool.slice(0, 1), 1, date, options)).toEqual([]);
    expect(pickDailyRecallSession(pool.slice(0, 1), 1, new Date(2026, 11, 16, 12), options)).toEqual([pool[0]]);
  }
});

it('una prioridad pendiente no adelanta el fallo de hoy y recupera su plaza mañana', () => {
  const date = new Date(2026, 11, 15, 12);
  const day = localDayNumber(date);
  const pool = ['fallo', 'otra'].map(id => ({ id, deckId: 'x', prompt: id, answer: 'a', fuente: 'f' }));
  const srs = { x: { fallo: scheduleReview(undefined, GRADE_AGAIN, day) } };
  const prioridad = { 'x|fallo': day - 1, 'x|otra': day };
  for (const finalStretch of [false, true]) {
    const options = { size: 1, srs, prioridad, finalStretch };
    const today = construirPlanDiario(pool, { ...options, date });
    expect(today.cards).toEqual([pool[1]]);
    const empty = construirPlanDiario(pool.slice(0, 1), { ...options, date });
    expect(empty.cards).toEqual([]);
    expect(empty.pendientes).toBe(0);
    const tomorrow = construirPlanDiario(pool, { ...options, date: new Date(2026, 11, 16, 12) });
    expect(tomorrow.cards).toEqual([pool[0]]);
    expect(tomorrow.pendientes).toBe(1);
  }
});

it.each([false, true])('el último hueco tras las prioridades conserva un fallo vencido aunque se prefiera otro tema (tramo final %s)', finalStretch => {
  const date = new Date(2026, 11, 21, 12);
  const day = localDayNumber(date);
  const pool = ['prioridad', 'vencida', 'fallo'].map(id => ({
    id, deckId: id === 'fallo' ? 'tema1' : 'tema2', prompt: id, answer: 'a', fuente: 'f',
  }));
  const options = {
    date, size: 2, finalStretch, preferredDeckId: 'tema2', prioridad: { 'tema2|prioridad': day },
    srs: {
      tema1: { fallo: scheduleReview(undefined, GRADE_AGAIN, day - 1) },
      tema2: { vencida: scheduleReview(undefined, GRADE_GOOD, day - 10) },
    },
  };
  expect(construirPlanDiario(pool, options).cards).toEqual([pool[0], pool[2]]);
  options.srs.tema1.fallo = scheduleReview(undefined, GRADE_AGAIN, day);
  expect(construirPlanDiario(pool, options).cards).toEqual([pool[0], pool[1]]);
});
