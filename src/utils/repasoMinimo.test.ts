import { expect, it } from 'vitest';
import { pickDailyRecallSession } from './dailySession';
import { localDayNumber } from './localDate';
import { learningState } from './recallLearning';
import { GRADE_AGAIN, GRADE_GOOD, GRADE_HARD, scheduleReview } from './recallSrs';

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
