// C2, paso 2 (auditoría 2026-10-26): las preguntas del servidor llegan sin clave y se corrigen en él.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { INITIAL_QUESTIONS } from '../data/initialData';
import { checkAnswer, fetchQuestionSession, gradeExam, hasLocalKey, toKeylessQuestion, withRevealedKey } from './secureQuestions';
import { isDeckBundled } from '../data/recallRegistry';

const local = INITIAL_QUESTIONS[0];
const keyless = { ...toKeylessQuestion({ ...local, id: 7, respuesta_correcta: 'x', explicacion: 'y', correcta: 'a' }), delivery_session_id: 'session-1' };

describe('secureQuestions', () => {
  it('toKeylessQuestion quita toda clave y explicación', () => {
    expect(keyless.correct_answer).toBe('');
    expect(keyless.explanation).toBe('');
    expect(keyless.id).toBe('7');
    expect(Object.keys(keyless)).not.toEqual(expect.arrayContaining(['respuesta_correcta', 'explicacion', 'correcta']));
    expect(hasLocalKey(keyless)).toBe(false);
    expect(hasLocalKey(local)).toBe(true);
  });

  it('fetchQuestionSession valida el sobre y adjunta el token emitido por servidor', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: { session_id: 'server-session', questions: [{ ...local, id: 7, correct_answer: 'secreto' }] },
      error: null,
    });
    const [question] = await fetchQuestionSession({ rpc }, 'begin_study_session_v3', { p_limit: 10 });
    expect(rpc).toHaveBeenCalledWith('begin_study_session_v3', { p_limit: 10 });
    expect(question).toMatchObject({ id: '7', delivery_session_id: 'server-session', correct_answer: '' });
    await expect(fetchQuestionSession({ rpc: vi.fn().mockResolvedValue({ data: [], error: null }) }, 'begin_exam_session_v3', {}))
      .rejects.toThrow(/formato válido/);
  });

  it('checkAnswer: muestra local en el navegador, sin clave en el servidor', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { acierto: true, correct_answer: 'A', explanation: 'E' }, error: null });
    const offline = await checkAnswer({ rpc }, local, local.correct_answer);
    expect(offline.correct).toBe(true);
    expect(rpc).not.toHaveBeenCalled();
    const remote = await checkAnswer({ rpc }, keyless, 'A');
    expect(rpc).toHaveBeenCalledWith('submit_question_answer_v3', {
      p_delivery_session_id: 'session-1', p_question_id: '7', p_respuesta: 'A',
    });
    expect(remote).toEqual({ questionId: '7', correct: true, correctAnswer: 'A', explanation: 'E' });
    expect(withRevealedKey(keyless, remote)).toMatchObject({ correct_answer: 'A', explanation: 'E' });
    await expect(checkAnswer(null, keyless, 'A')).rejects.toThrow(/conexión/);
    await expect(checkAnswer({ rpc }, { ...keyless, delivery_session_id: undefined }, 'A')).rejects.toThrow(/sesión segura/);
  });

  it('gradeExam manda solo las preguntas sin clave y exige conexión para ellas', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { detalle: [{ question_id: '7', acierto: false, correct_answer: 'B', explanation: null }] }, error: null });
    const out = await gradeExam({ rpc }, [local, keyless], { [local.id]: local.correct_answer, '7': 'A' });
    expect(rpc).toHaveBeenCalledWith('grade_exam_v3', {
      p_delivery_session_id: 'session-1', p_answers: [{ question_id: '7', respuesta: 'A' }],
    });
    expect(out[local.id].correct).toBe(true);
    expect(out['7']).toMatchObject({ correct: false, correctAnswer: 'B' });
    await expect(gradeExam(null, [keyless], {})).rejects.toThrow(/conexión/);
  });

  it('las pantallas ya no llaman a las RPC que devuelven la clave', () => {
    for (const f of ['../components/MockExam.tsx', '../components/StudyByTopic.tsx', '../components/TrainScreen.tsx', '../App.tsx']) {
      const src = readFileSync(new URL(f, import.meta.url), 'utf8');
      expect(src, f).not.toMatch(/rpc\(\s*'(get_blueprint_exam_questions|get_study_session|get_topic_study_questions)'/);
      expect(src, f).not.toMatch(/rpc\(\s*'(check_answer|grade_exam)'/);
    }
  });
});

describe('C1: mazos empaquetados', () => {
  it('sin la bandera se empaqueta todo; con ella, solo los gratis', () => {
    expect(isDeckBundled('tema1', false)).toBe(true);
    expect(isDeckBundled('tema1', true)).toBe(true);
    expect(isDeckBundled('tema40', true)).toBe(false);
    expect(isDeckBundled('tema36-lote01', true)).toBe(false);
  });
});

describe('límite de correcciones (migración 39)', () => {
  it('traduce cada rechazo P0429 a un aviso claro', async () => {
    const { describeCheckError, isAnswerLimitError } = await import('./secureQuestions');
    expect(isAnswerLimitError({ code: 'P0429', message: 'rate_limited_hour' })).toBe(true);
    expect(isAnswerLimitError({ message: 'daily_question_limit' })).toBe(true);
    expect(isAnswerLimitError({ code: '08006', message: 'network' })).toBe(false);
    expect(describeCheckError({ code: 'P0429', message: 'rate_limited_hour' })).toMatch(/300 correcciones por hora/);
    expect(describeCheckError({ code: 'P0429', message: 'rate_limited_day' })).toMatch(/600 correcciones en 24 horas/);
    expect(describeCheckError({ code: 'P0429', message: 'daily_question_limit' })).toMatch(/plan gratis .*150 preguntas distintas/);
    expect(describeCheckError(new Error('x'))).toMatch(/conexión/);
  });

  it('los límites del cliente coinciden con los de la migración 47', async () => {
    const { ANSWER_CHECK_LIMITS } = await import('./secureQuestions');
    const sql = readFileSync(new URL('../../supabase/migrations/47_limite_correcciones_conceptos.sql', import.meta.url), 'utf8');
    expect(sql).toContain(`'per_hour', ${ANSWER_CHECK_LIMITS.perHour}, 'per_day', ${ANSWER_CHECK_LIMITS.perDay}, 'free_distinct_per_day', ${ANSWER_CHECK_LIMITS.freeDistinctPerDay}`);
  });
});

describe('integridad de la corrección del simulacro', () => {
  const questions = [keyless, { ...keyless, id: '9007199254740993' }];
  const answers = { '7': 'A', '9007199254740993': '' };
  const first = { question_id: '7', respuesta: 'A', acierto: true, correct_answer: 'A' };
  const blank = { question_id: '9007199254740993', respuesta: '', acierto: false, correct_answer: 'B' };
  const grade = (detalle: unknown) => gradeExam({
    rpc: vi.fn().mockResolvedValue({ data: { detalle }, error: null }),
  }, questions, answers);

  it.each([
    ['sin detalle', undefined],
    ['parcial', [first]],
    ['duplicada', [first, first]],
    ['otra pregunta', [first, { ...blank, question_id: '9007199254740992' }]],
    ['otra respuesta', [{ ...first, respuesta: 'B' }, blank]],
    ['acierto ambiguo', [{ ...first, acierto: 'false' }, blank]],
    ['explicación inválida', [{ ...first, explanation: {} }, blank]],
  ])('rechaza el caso «%s» antes de puntuar', async (_, detalle) => {
    await expect(grade(detalle)).rejects.toThrow(/corrección del simulacro/i);
  });

  it('admite blancos y detalle completo en otro orden sin redondear ids', async () => {
    const result = await grade([blank, first]);
    expect(result['7'].correct).toBe(true);
    expect(result[blank.question_id].correct).toBe(false);
  });
});
