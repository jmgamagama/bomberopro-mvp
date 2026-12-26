export const EXAM_DURATION_SECONDS = 60 * 60;

/** Preguntas del examen oficial (50 + 5 de reserva) en {@link EXAM_DURATION_SECONDS}. */
export const EXAM_QUESTIONS = 55;

/**
 * Duración del simulacro. El oficial dura 60 min; la muestra sin cuenta (pocas preguntas) lleva el
 * mismo ritmo del examen (60 min / 55 ≈ 65 s por pregunta) en vez de 60 min para 9 preguntas,
 * que no entrena el ritmo real. Mínimo, un minuto.
 */
export function examDurationSeconds(questionCount: number, sample: boolean): number {
  if (!sample) return EXAM_DURATION_SECONDS;
  const n = Math.max(0, Math.min(questionCount, EXAM_QUESTIONS));
  return Math.max(60, Math.round((n * EXAM_DURATION_SECONDS) / EXAM_QUESTIONS));
}

export function getRemainingExamSeconds(startTimeMs: number, nowMs: number, durationSeconds: number = EXAM_DURATION_SECONDS): number {
  const elapsedSeconds = Math.floor(Math.max(0, nowMs - startTimeMs) / 1000);
  return Math.max(0, durationSeconds - elapsedSeconds);
}

export function formatExamTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
