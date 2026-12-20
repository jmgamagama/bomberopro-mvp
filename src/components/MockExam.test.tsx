// @vitest-environment jsdom

import '../test/setup';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { INITIAL_MICROCONCEPTS, INITIAL_QUESTIONS } from '../data/initialData';
import MockExam from './MockExam';
import { supabase } from '../lib/supabase';

vi.mock('../lib/supabase', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}));

describe('MockExam', () => {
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
    expect(await screen.findByText(new RegExp(`pregunta 1 de ${INITIAL_QUESTIONS.length}`, "i"))).toBeInTheDocument();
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
    expect(await screen.findByText(new RegExp(`pregunta 1 de ${INITIAL_QUESTIONS.length}`, "i"))).toBeInTheDocument();
    expect(screen.getByRole('note').textContent).toMatch(/muestra/i);
  });
});
