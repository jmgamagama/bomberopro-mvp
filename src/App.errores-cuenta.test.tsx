// @vitest-environment jsdom
//
// «Repasar errores» con cuenta: lee los fallos del servidor y los liga a una sesión de entrega,
// no el progreso local del dispositivo, y lanza una sesión de test solo con esas preguntas.

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './test/setup';

const { getSession, rpcMock, auth } = vi.hoisted(() => ({
  getSession: vi.fn(), rpcMock: vi.fn(),
  auth: { changed: undefined as undefined | ((event: string, session: unknown) => void) },
}));

vi.mock('./lib/supabase', () => ({
  supabase: {
    auth: {
      getSession,
      onAuthStateChange: (callback: (event: string, session: unknown) => void) => {
        auth.changed = callback;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
      signInWithPassword: vi.fn(), signUp: vi.fn(), signOut: vi.fn(),
    },
    rpc: rpcMock,
  },
  isSupabaseConfigured: () => true,
}));

import App from './App';
import { ONBOARDING_STORAGE_KEY } from './utils/onboarding';

const fallo = (id: string, question: string, numero: number) => ({
  id, microconcept_id: `tema-${numero}`, level: 'N1', type: 'test_literal', question,
  options: ['Correcta', 'Mala 1', 'Mala 2'],
  fuente: 'BOE', tema: { numero, titulo: `Título ${numero}` }, motivo: 'error', fallado_at: '2026-10-28T20:00:00Z',
});
const progress = { total: 40, por_aprender: 40, aprendiendo: 0, debil: 0, dominado: 0, consolidado: 0, vencidos: 0, dominio_ponderado: 0 };

let errores: unknown[] | 'fallo' = [];
const reply = (data: unknown, error: unknown = null) => {
  const p = Promise.resolve({ data, error }) as Promise<{ data: unknown; error: unknown }> & { setHeader: () => unknown };
  p.setHeader = () => p;
  return p;
};
const deliverySession = (questions: unknown[]) => ({
  session_id: 'error-session-1',
  questions: questions.map((question) => {
    const { correct_answer: _answer, explanation: _explanation, ...keyless } = question as Record<string, unknown>;
    return keyless;
  }),
});

afterEach(cleanup);

describe('Repasar errores con cuenta', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'done');
    errores = [];
    getSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' }, access_token: 't' } }, error: null });
    rpcMock.mockReset();
    rpcMock.mockImplementation((fn: string) => {
      if (fn === 'get_concept_progress') return reply(progress);
      if (fn === 'begin_error_session_v3') return errores === 'fallo' ? reply(null, { message: 'caída' }) : reply(deliverySession(errores));
      if (fn === 'record_attempt_v2') return reply({ status: 'saved', attempt_id: 1, acierto: true });
      return reply([]);
    });
  });

  it('muestra los fallos del servidor por tema y repasa solo esas preguntas', async () => {
    errores = [fallo('101', '¿Pregunta fallada del tema 1?', 1), fallo('202', '¿Pregunta fallada del tema 8?', 8)];
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));

    expect(await screen.findByText('¿Pregunta fallada del tema 1?')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'T8 · Título 8' })).toBeInTheDocument();
    expect(rpcMock).toHaveBeenCalledWith('begin_error_session_v3', { p_limit: 50 });

    fireEvent.click(screen.getByRole('button', { name: /Repasar mis errores \(2\)/ }));
    expect(await screen.findByRole('heading', { name: '¿Pregunta fallada del tema 1?' })).toBeInTheDocument();
    expect(screen.getByText('Pregunta 1 de 2')).toBeInTheDocument();
    expect(screen.getByText(/La fallaste: repásala/)).toBeInTheDocument();
  });

  it('conserva el mismo bigint al corregir y registrar un error de cuenta', async () => {
    const id = '9007199254740993';
    errores = [fallo(id, 'Pregunta de prueba', 1)];
    const base = rpcMock.getMockImplementation()!;
    rpcMock.mockImplementation((fn: string) => fn === 'submit_question_answer_v3'
      ? reply({ acierto: true, correct_answer: 'Correcta', explanation: 'Prueba' })
      : base(fn));
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Repasar mis errores/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Correcta/ }));
    fireEvent.click(document.querySelector('#conf-btn-alta')!);
    await screen.findByRole('button', { name: /siguiente pregunta/i });
    for (const rpc of ['submit_question_answer_v3', 'record_attempt_v2']) {
      const llamadas = rpcMock.mock.calls.filter(([fn]) => fn === rpc);
      expect(llamadas).toHaveLength(1);
      expect(llamadas[0][1].p_question_id).toBe(id);
    }
  });

  it.each([false, true])('espera al registro antes de pedir errores (cambio de cuenta %s)', async (cambio) => {
    errores = [fallo('101', 'Pregunta pendiente', 1)];
    const base = rpcMock.getMockImplementation()!;
    let confirmar!: () => void;
    const espera = new Promise<void>(resolve => { confirmar = resolve; });
    rpcMock.mockImplementation((fn: string) => {
      if (fn === 'submit_question_answer_v3') return reply({ acierto: true, correct_answer: 'Correcta', explanation: 'Prueba' });
      if (fn === 'record_attempt_v2') return espera.then(() => {
        if (!cambio) errores = [];
        return { data: { status: 'saved', attempt_id: 1 }, error: null };
      });
      return base(fn);
    });
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Repasar mis errores/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Correcta/ }));
    fireEvent.click(document.querySelector('#conf-btn-alta')!);
    fireEvent.click(await screen.findByRole('button', { name: /siguiente pregunta/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Ver errores pendientes/ }));
    const solicitudes = () => rpcMock.mock.calls.filter(([fn]) => fn === 'begin_error_session_v3');
    try {
      expect(solicitudes()).toHaveLength(1);
      expect(screen.getByText('Cargando tus errores…')).toBeInTheDocument();
      if (cambio) {
        errores = [fallo('202', 'Error del segundo perfil', 2)];
        const cuentaB = { user: { id: 'user-2' }, access_token: 't2' };
        getSession.mockResolvedValue({ data: { session: cuentaB }, error: null });
        await act(async () => auth.changed?.('SIGNED_IN', cuentaB));
      }
    } finally {
      await act(async () => { confirmar(); });
    }
    expect(await screen.findByText(cambio ? 'Error del segundo perfil' : 'No tienes errores pendientes')).toBeInTheDocument();
    expect(solicitudes()).toHaveLength(2);
  });

  it('#278: si la tanda de errores caducó, vuelve a «Tus errores» con una tanda nueva y se puede responder', async () => {
    errores = [fallo('11', '¿Pregunta fallada del tema 1?', 1)];
    let sesiones = 0;
    const base = rpcMock.getMockImplementation()!;
    rpcMock.mockImplementation((fn: string, args: { p_delivery_session_id?: string }) => {
      if (fn === 'begin_error_session_v3') {
        sesiones += 1;
        return reply({ ...deliverySession(errores as unknown[]), session_id: `error-session-${sesiones}` });
      }
      if (fn === 'submit_question_answer_v3') {
        return args.p_delivery_session_id === 'error-session-1'
          ? reply(null, { code: '42501', message: 'question_session_expired' })
          : reply({ acierto: true, correct_answer: 'Correcta', explanation: '' });
      }
      return base(fn);
    });
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Repasar mis errores \(1\)/ }));
    await screen.findByRole('heading', { name: '¿Pregunta fallada del tema 1?' });
    fireEvent.click(screen.getByRole('button', { name: /Correcta/ }));
    fireEvent.click(document.querySelector('#conf-btn-alta')!);
    expect((await screen.findByRole('alert')).textContent).toMatch(/caducado/);
    fireEvent.click(screen.getByRole('button', { name: /cargar preguntas nuevas/i }));
    await waitFor(() => expect(sesiones).toBe(2));
    fireEvent.click(await screen.findByRole('button', { name: /Repasar mis errores \(1\)/ }));
    await screen.findByRole('heading', { name: '¿Pregunta fallada del tema 1?' });
    fireEvent.click(screen.getByRole('button', { name: /Correcta/ }));
    fireEvent.click(document.querySelector('#conf-btn-alta')!);
    await screen.findByRole('button', { name: /siguiente pregunta|finalizar|ver resultado/i });
    expect(rpcMock).toHaveBeenCalledWith('submit_question_answer_v3', expect.objectContaining({ p_delivery_session_id: 'error-session-2' }));
    expect(sesiones).toBe(2);
  });

  it('sin errores lo dice y ofrece estudiar', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));
    expect(await screen.findByText('No tienes errores pendientes')).toBeInTheDocument();
    expect(screen.queryByText(/Falsos Dominios/)).not.toBeInTheDocument();
  });

  it('si el servidor falla, avisa y permite reintentar', async () => {
    errores = 'fallo';
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/No se han podido cargar tus errores/);
    errores = [fallo('101', '¿Pregunta fallada del tema 1?', 1)];
    fireEvent.click(screen.getByRole('button', { name: /Reintentar/ }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Repasar mis errores \(1\)/ })).toBeInTheDocument());
  });

  it('al cambiar de cuenta con la pantalla abierta no muestra los errores de la anterior', async () => {
    errores = [fallo('101', '¿Error de la cuenta A?', 1)];
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /Repasar errores/ }));
    expect(await screen.findByText('¿Error de la cuenta A?')).toBeInTheDocument();

    errores = [fallo('202', '¿Error de la cuenta B?', 2)];
    const cuentaB = { user: { id: 'user-2' }, access_token: 't2' };
    getSession.mockResolvedValue({ data: { session: cuentaB }, error: null });
    await act(async () => auth.changed?.('SIGNED_IN', cuentaB));

    expect(await screen.findByText('¿Error de la cuenta B?')).toBeInTheDocument();
    expect(screen.queryByText('¿Error de la cuenta A?')).not.toBeInTheDocument();
  });
});
