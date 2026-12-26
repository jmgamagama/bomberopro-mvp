// @vitest-environment jsdom

import '../test/setup';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { INITIAL_MICROCONCEPTS, INITIAL_QUESTIONS, PREGUNTAS_MUESTRA_SIMULACRO } from '../data/initialData';
import MockExam from './MockExam';
import { supabase } from '../lib/supabase';

vi.mock('../lib/supabase', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

describe('MockExam', () => {
  it.each(['respuesta', 'confianza', 'avance'])('cierra a la hora aunque el toque de %s llegue antes del temporizador', async (toque) => {
    const finish = vi.fn();
    const questions = INITIAL_QUESTIONS.slice(0, 2).map(({ correct_answer, explanation, ...q }) => q);
    const grade = vi.fn((args: any) => ({ data: { detalle: args.p_answers.map((a: any) => ({
      ...a, acierto: false,
    })) }, error: null }));
    (supabase.rpc as any).mockImplementation(async (fn: string, args: any) => {
      if (fn === 'begin_exam_session_v3') return { data: { session_id: 'qa-hora', questions }, error: null };
      if (fn === 'grade_exam_v3') return grade(args);
      return { data: null, error: null };
    });
    let now = Date.now();
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    render(<MockExam ownerId="qa-hora" useServerQuestions microconcepts={INITIAL_MICROCONCEPTS}
      onFinishExam={finish} onNavigateHome={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    await screen.findByText(/pregunta 1 de/i);
    now += 3599999;
    if (toque === 'confianza') fireEvent.click(document.querySelector('#mock-option-0')!);
    now += 1;
    const selector = toque === 'respuesta' ? '#mock-option-0'
      : toque === 'confianza' ? '#mock-conf-btn-alta' : '#btn-mock-next';
    fireEvent.click(document.querySelector(selector)!);
    await waitFor(() => expect(finish).toHaveBeenCalledOnce());
    expect(grade).toHaveBeenCalledOnce();
    const answers = grade.mock.calls[0][0].p_answers.map((a: any) => a.respuesta);
    if (toque === 'confianza') {
      expect(answers[0]).not.toBe('');
      expect(answers[1]).toBe('');
      expect(finish.mock.calls[0][0]).toMatchObject([{ confidence: 'media', responseTime: 3600 }]);
    } else {
      expect(answers).toEqual(['', '']);
      expect(finish.mock.calls[0][0]).toEqual([]);
    }
  });

  it.each([
    { code: '42501', message: 'question_session_expired', aviso: /simulacro ha caducado/i, retry: false },
    { code: '23505', message: 'exam_already_submitted', aviso: /ya corrigió este simulacro con otras respuestas/i, retry: false },
    { code: '22023', message: 'answer_not_a_unique_option', aviso: /no puede validar una pregunta/i, retry: true },
    { code: '23505', message: 'otro_conflicto', aviso: /reintentar corrección/i, retry: true },
  ])('gestiona $message sin inventar una nota ni perder entregas recuperables', async ({ code, message, aviso, retry }) => {
    const finish = vi.fn();
    const exam = <MockExam ownerId={`qa-${message}`} useServerQuestions microconcepts={INITIAL_MICROCONCEPTS}
      onFinishExam={finish} onNavigateHome={vi.fn()} />;
    const { correct_answer, explanation, ...q } = INITIAL_QUESTIONS[0];
    const begin = vi.fn(async () => ({ data: { session_id: 'qa-exp', questions: [q] }, error: null }));
    const grade = vi.fn(async () => ({ data: null, error: { code, message } }));
    (supabase.rpc as any).mockImplementation(async (fn: string) => {
      if (fn === 'begin_exam_session_v3') return begin();
      if (fn === 'grade_exam_v3') return grade();
      if (fn === 'log_funnel_event') return { data: null, error: null };
      throw new Error('RPC inesperada: ' + fn);
    });
    const first = render(exam);
    fireEvent.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    await screen.findByText(/pregunta 1 de/i);
    fireEvent.click(document.querySelector('#mock-option-0')!);
    fireEvent.click(document.querySelector('#mock-conf-btn-alta')!);
    fireEvent.click(document.querySelector('#btn-mock-next')!);
    expect(await screen.findByRole('alert')).toHaveTextContent(aviso);
    if (retry) expect(screen.getByRole('button', { name: /reintentar/i })).toHaveFocus();
    else expect(screen.queryByRole('button', { name: /reintentar/i })).toBeNull();
    expect(begin).toHaveBeenCalledOnce();
    expect(grade).toHaveBeenCalledOnce();
    expect(finish).not.toHaveBeenCalled();
    first.unmount();
    render(exam);
    if (retry) {
      expect(screen.getByRole('button', { name: /reintentar/i })).toHaveFocus();
      expect(document.querySelector('#mock-option-0')).toBeDisabled();
      expect(grade).toHaveBeenCalledOnce();
      return;
    }
    expect(screen.getByRole('button', { name: /comenzar simulacro/i })).toBeVisible();
    expect(document.querySelector('#mock-recuperado')).toBeNull();
  });

  it('tras un fallo de red permite reenviar con Enter la entrega bloqueada sin duplicar el resultado', async () => {
    const user = userEvent.setup();
    const finish = vi.fn();
    const { correct_answer, explanation, ...q } = INITIAL_QUESTIONS[0];
    const grade = vi.fn(async (_payload: unknown) => ({
      data: { detalle: [{ question_id: q.id, acierto: true, correct_answer }] }, error: null,
    })).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    (supabase.rpc as any).mockImplementation(async (fn: string, payload: unknown) => {
      if (fn === 'begin_exam_session_v3') return { data: { session_id: 'qa-red', questions: [q] }, error: null };
      if (fn === 'grade_exam_v3') return grade(payload);
      return { data: null, error: null };
    });
    render(<MockExam ownerId="qa-red" useServerQuestions microconcepts={INITIAL_MICROCONCEPTS}
      onFinishExam={finish} onNavigateHome={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    await screen.findByText(/pregunta 1 de/i);
    await user.click(document.querySelector('#mock-option-0')!);
    await user.click(document.querySelector('#mock-conf-btn-alta')!);
    await user.click(document.querySelector('#btn-mock-next')!);
    expect(await screen.findByRole('alert')).toHaveTextContent(/reintentar corrección/i);
    expect(finish).not.toHaveBeenCalled();
    expect(grade).toHaveBeenCalledOnce();
    expect(document.querySelector('#mock-option-1')).toBeDisabled();
    expect(document.querySelector('#mock-conf-btn-alta')).toBeDisabled();
    expect(screen.getByRole('button', { name: /reintentar corrección/i })).toHaveFocus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(finish).toHaveBeenCalledOnce());
    expect(grade).toHaveBeenCalledTimes(2);
    expect(grade.mock.calls[1]).toEqual(grade.mock.calls[0]);
    expect(finish.mock.calls[0][0]).toHaveLength(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('ignora la corrección de A si ya está montado el simulacro de B', async () => {
    const finish = vi.fn();
    const exam = (owner: string) => (
      <div key={owner}>
        <MockExam ownerId={owner} useServerQuestions
          microconcepts={INITIAL_MICROCONCEPTS} onFinishExam={finish} onNavigateHome={vi.fn()} />
      </div>
    );
    const { correct_answer, explanation, ...q } = INITIAL_QUESTIONS[0];
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const grade = vi.fn(async (_payload: unknown) => {
      await pending;
      return { data: { detalle: [{ question_id: q.id, acierto: true, correct_answer }] }, error: null };
    });
    (supabase.rpc as any).mockImplementation((fn: string, payload: unknown) => fn === 'grade_exam_v3'
      ? grade(payload) : Promise.resolve({ data: { session_id: 'qa-tardia', questions: [q] }, error: null }));
    const view = render(exam('qa-a'));
    fireEvent.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    await screen.findByText(/pregunta 1 de/i);
    fireEvent.click(document.querySelector('#mock-option-0')!);
    fireEvent.click(document.querySelector('#mock-conf-btn-alta')!);
    fireEvent.click(document.querySelector('#btn-mock-next')!);
    expect(grade).toHaveBeenCalledOnce();
    expect(document.querySelector('#mock-option-1')).toBeDisabled();
    expect(document.querySelector('#mock-conf-btn-alta')).toBeDisabled();
    expect(document.querySelector('#btn-mock-next')).toBeDisabled();
    view.rerender(exam('qa-b'));
    await act(async () => { release(); await pending; });
    expect(finish).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /comenzar simulacro/i })).toBeVisible();

    view.rerender(exam('qa-a'));
    expect(screen.getByRole('button', { name: /reintentar corrección/i })).toHaveFocus();
    expect(document.querySelector('#mock-option-1')).toBeDisabled();
    expect(document.querySelector('#mock-conf-btn-alta')).toBeDisabled();
    fireEvent.click(document.querySelector('#mock-option-1')!);
    fireEvent.click(screen.getByRole('button', { name: /reintentar corrección/i }));
    await waitFor(() => expect(finish).toHaveBeenCalledOnce());
    expect(grade).toHaveBeenCalledTimes(2);
    expect(grade.mock.calls[1]).toEqual(grade.mock.calls[0]);
  });

  it('conserva cero segundos y el reloj de la pregunta recuperada sin sumar la espera del servidor', async () => {
    const onFinishExam = vi.fn();
    const exam = <MockExam microconcepts={INITIAL_MICROCONCEPTS} onFinishExam={onFinishExam}
      onNavigateHome={vi.fn()} useServerQuestions ownerId="qa-reloj" />;
    const questions = INITIAL_QUESTIONS.slice(0, 2).map(({ correct_answer, explanation, ...q }) => q);
    let now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    try {
      (supabase.rpc as any).mockImplementation(async (fn: string, args: any) => {
        if (fn === 'begin_exam_session_v3') return { data: { session_id: 'qa-reloj', questions }, error: null };
        now += 10000;
        return { data: { detalle: args.p_answers.map((a: any) => ({
          question_id: a.question_id, acierto: true, correct_answer: a.respuesta,
        })) }, error: null };
      });
      const first = render(exam);
      fireEvent.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
      await screen.findByText(/pregunta 1 de/i);
      expect(document.querySelector('#mock-question-text')).toHaveFocus();
      const answer = () => {
        fireEvent.click(document.querySelector('#mock-option-0')!);
        fireEvent.click(document.querySelector('#mock-conf-btn-alta')!);
      };
      answer();
      document.querySelector<HTMLButtonElement>('#btn-mock-next')!.focus();
      fireEvent.click(document.querySelector('#btn-mock-next')!);
      expect(document.querySelector('#mock-question-text')).toHaveFocus();
      now += 3000;
      answer();
      first.unmount();
      now += 1000;
      render(exam);
      expect(screen.getByText(/pregunta 2 de/i)).toBeInTheDocument();
      expect(document.querySelector('#mock-question-text')).toHaveFocus();
      fireEvent.click(document.querySelector('#btn-mock-next')!);
      await waitFor(() => expect(onFinishExam).toHaveBeenCalledOnce());
      expect(onFinishExam.mock.calls[0][0].map((r: { responseTime: number }) => r.responseTime)).toEqual([0, 4]);
    } finally {
      clock.mockRestore();
    }
  });

  it('permite iniciar, responder y avanzar una pregunta', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const user = userEvent.setup();
    const onNavigateHome = vi.fn();
    
    // Mock window.confirm para simular el click de aceptar abandonar el simulacro
    const confirmSpy = vi.spyOn(window, 'confirm').mockImplementation(() => true);

    const { container } = render(
      <MockExam
        microconcepts={INITIAL_MICROCONCEPTS}
        useServerQuestions
        onFinishExam={vi.fn()}
        onNavigateHome={onNavigateHome}
      />,
    );

    // Mock the RPC call to return INITIAL_QUESTIONS
    (supabase.rpc as any).mockResolvedValue({
      data: INITIAL_QUESTIONS.slice(0, 10),
      error: null
    });

    expect(container.querySelector('#exam-intro-card')).toHaveClass('p-5', 'sm:p-8');
    expect(screen.getByText(/siguiendo la estructura indicada en las bases de CPEI Badajoz/i)).toBeInTheDocument();
    expect(screen.getByText(/no son preguntas oficiales de exámenes anteriores/i)).toBeInTheDocument();
    expect(screen.queryByText(/Blueprint oficial/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    
    // Esperar a que pase el loading state
    expect(await screen.findByText(/pregunta 1 de/i)).toBeInTheDocument();

    const answer = screen.getAllByRole('button', { pressed: false }).find(button => button.id.startsWith('mock-option-'))!;
    await user.click(answer);
    await user.click(screen.getByRole('button', { name: /confianza media/i }));
    await user.click(screen.getByRole('button', { name: /^siguiente/i }));
    expect(screen.getByText(/pregunta 2 de/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Volver al inicio/i }));
    expect(onNavigateHome).toHaveBeenCalledOnce();
  });

  it('anuncia y enfoca el resumen al finalizar', async () => {
    const onFinishExam = vi.fn();
    const { container } = render(
      <MockExam
        microconcepts={INITIAL_MICROCONCEPTS}
        useServerQuestions
        onFinishExam={onFinishExam}
        onNavigateHome={vi.fn()}
      />,
    );

    // El selector seguro entrega las preguntas sin clave ligadas a una sesión emitida por el servidor.
    const served = INITIAL_QUESTIONS.slice(0, 10);
    const keyless = served.map(({ correct_answer: _c, explanation: _e, ...q }, i) =>
      i === 0 ? { ...q, level: 'N2' } : { ...q, level: undefined, nivel: i % 3 + 1 });
    (supabase.rpc as any).mockImplementation((fn: string, args: any) => Promise.resolve(fn === 'grade_exam_v3'
      ? { data: { detalle: args.p_answers.map((a: any) => {
          const q = served.find(x => x.id === a.question_id)!;
          return { question_id: a.question_id, acierto: a.respuesta === q.correct_answer, correct_answer: q.correct_answer, explanation: q.explanation };
        }) }, error: null }
      : { data: { session_id: 'server-exam-1', questions: keyless }, error: null }));

    fireEvent.click(screen.getByRole('button', { name: /comenzar simulacro/i }));

    // Wait for questions to load
    await screen.findByText(/pregunta 1 de/i);

    // The first selection is free; switching A -> B -> A counts as two changes.
    fireEvent.click(container.querySelector<HTMLButtonElement>('#mock-option-0')!);
    fireEvent.click(container.querySelector<HTMLButtonElement>('#mock-option-1')!);
    fireEvent.click(container.querySelector<HTMLButtonElement>('#mock-option-0')!);

    for (let index = 0; index < 10; index += 1) {
      fireEvent.click(container.querySelector<HTMLButtonElement>('#mock-option-0')!);
      fireEvent.click(screen.getByRole('button', { name: /confianza media/i }));
      fireEvent.click(screen.getByRole('button', { name: index === 9 ? /finalizar examen/i : /^siguiente/i }));
    }

    const summary = await screen.findByRole('status');
    await waitFor(() => expect(summary).toHaveFocus());
    expect(summary).toHaveAccessibleName(/simulacro terminado/i);
    expect(summary).toHaveAccessibleDescription(/nota .* acierto .* tiempo medio/i);
    expect(onFinishExam).toHaveBeenCalledOnce();
    expect(onFinishExam.mock.calls[0][0][0]).toMatchObject({ answerChanges: 2 });
    expect(onFinishExam.mock.calls[0][0][1]).toMatchObject({ answerChanges: 0 });

    for (const result of onFinishExam.mock.calls[0][0]) {
      const index = served.findIndex(q => q.id === result.questionId);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(result.level).toBe(index === 0 ? 'N2' : index % 3 + 1);
    }

    // Nota en español (coma, ≤ 2 decimales), fórmula de las bases y fallos con su clave, explicación y fuente.
    expect(summary).not.toHaveAccessibleDescription(/\d\.\d/);
    expect(container.querySelector('#mock-formula')).toHaveTextContent('BOP de Badajoz nº 135, de 17/07/2026): +0,200 por acierto, −0,066 por error y 0 en blanco.');
    const fallos = container.querySelectorAll('#mock-fallos > ol > li');
    const falladas = onFinishExam.mock.calls[0][0].filter((r: any) => !r.correct);
    expect(fallos).toHaveLength(falladas.length);
    if (falladas.length > 0) {
      const q = served.find(x => x.id === falladas[0].questionId)!;
      expect(fallos[0]).toHaveTextContent(`Correcta: ${q.correct_answer}`);
      if (!q.explanation.startsWith('Ficha:')) expect(fallos[0]).toHaveTextContent(q.explanation);
      if (q.fuente) expect(fallos[0]).toHaveTextContent(`Fuente: ${q.fuente}`);
    }
  });

  it('sin sesión (demo) no pide el banco real al servidor: usa la muestra local y lo dice', async () => {
    const user = userEvent.setup();
    (supabase.rpc as any).mockClear();
    render(<MockExam microconcepts={INITIAL_MICROCONCEPTS} onFinishExam={vi.fn()} onNavigateHome={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    expect(await screen.findByText(new RegExp(`pregunta 1 de ${PREGUNTAS_MUESTRA_SIMULACRO.length}`, "i"))).toBeInTheDocument();
    // Solo la medición anónima del embudo (migración 37); nunca el banco real.
    expect((supabase.rpc as any).mock.calls.every((c: unknown[]) => c[0] === 'log_funnel_event')).toBe(true);
    expect(screen.getByRole('note').textContent).toMatch(/muestra/i);
  });

  it('si el servidor falla con sesión, no se queda bloqueado: usa la muestra y lo indica', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (supabase.rpc as any).mockResolvedValue({ data: null, error: { code: '42501', message: 'permission denied' } });
    render(<MockExam microconcepts={INITIAL_MICROCONCEPTS} onFinishExam={vi.fn()} onNavigateHome={vi.fn()} useServerQuestions />);
    await user.click(screen.getByRole('button', { name: /comenzar simulacro/i }));
    expect(await screen.findByText(new RegExp(`pregunta 1 de ${PREGUNTAS_MUESTRA_SIMULACRO.length}`, "i"))).toBeInTheDocument();
    expect(screen.getByRole('note').textContent).toMatch(/muestra/i);
  });
});
