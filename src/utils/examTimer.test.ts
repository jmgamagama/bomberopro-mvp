import { describe, expect, it } from 'vitest';

import { EXAM_DURATION_SECONDS, examDurationSeconds, formatExamTime, getRemainingExamSeconds } from './examTimer';

describe('exam timer', () => {
  it('starts at sixty minutes', () => {
    expect(getRemainingExamSeconds(1_000, 1_000)).toBe(EXAM_DURATION_SECONDS);
    expect(formatExamTime(EXAM_DURATION_SECONDS)).toBe('60:00');
  });

  it('counts down using elapsed wall-clock time', () => {
    expect(getRemainingExamSeconds(1_000, 62_000)).toBe(3_539);
    expect(formatExamTime(3_539)).toBe('58:59');
  });

  it('never returns a negative remaining time', () => {
    expect(getRemainingExamSeconds(0, 3_700_000)).toBe(0);
    expect(formatExamTime(0)).toBe('00:00');
  });
});

describe('examDurationSeconds', () => {
  it('el simulacro oficial dura 60 minutos', () => {
    expect(examDurationSeconds(55, false)).toBe(EXAM_DURATION_SECONDS);
  });
  it('la muestra lleva el ritmo del examen (9 preguntas ≈ 10 min) y no baja de un minuto', () => {
    expect(examDurationSeconds(9, true)).toBe(589);
    expect(formatExamTime(examDurationSeconds(9, true))).toBe('09:49');
    expect(examDurationSeconds(0, true)).toBe(60);
    expect(examDurationSeconds(200, true)).toBe(EXAM_DURATION_SECONDS);
  });
  it('cuenta hacia atrás con la duración indicada', () => {
    expect(getRemainingExamSeconds(0, 100_000, 589)).toBe(489);
  });
});

