// @vitest-environment jsdom
// Los temas sin conceptos publicados se marcan «Solo tests»; los que sí tienen, muestran su recuento.
// Mientras el recuento carga (o falla) no se afirma nada: un fallo de red no puede etiquetar un tema.
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../test/setup';

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock('../lib/supabase', () => ({ supabase: { rpc, from } }));
vi.mock('./StudentConsultationModal', () => ({ default: () => null }));
vi.mock('./ReportQuestionButton', () => ({ default: () => null }));

import StudyByTopic from './StudyByTopic';
import { reiniciarTemasCacheParaPruebas } from '../lib/temasCache';

const temas = [
  { id: 6, numero: 6, nombre: 'Ley 31/1995 PRL' },
  { id: 7, numero: 7, nombre: 'Tema sin conceptos' },
];

describe('StudyByTopic · Solo tests', () => {
  beforeEach(() => {
    // La caché de «Temas» conserva lo último que llegó bien: cada prueba parte de cero.
    window.localStorage.clear();
    reiniciarTemasCacheParaPruebas();
    rpc.mockReset();
    from.mockReset();
    from.mockReturnValue({
      select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: temas, error: null }) }) }),
    });
  });

  it('marca «Solo tests» solo en el tema que no aparece en el resumen de conceptos', async () => {
    rpc.mockResolvedValue({ data: [{ tema: 6, nombre: 'Ley 31/1995 PRL', total: 3, dominados: 0, preguntas: 9 }], error: null });
    render(<StudyByTopic session={{ user: { id: 'user-1' } }} onNavigateHome={() => {}} />);
    expect(await screen.findByText('Solo tests')).toBeInTheDocument();
    expect(screen.getAllByText('Solo tests')).toHaveLength(1);
    expect(screen.getByText('3 conceptos')).toBeInTheDocument();
    expect(screen.getByText('T7 · Tema sin conceptos').parentElement).toHaveTextContent('Solo tests');
  });

  it('si el resumen falla no marca ningún tema como «Solo tests»', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    render(<StudyByTopic session={{ user: { id: 'user-1' } }} onNavigateHome={() => {}} />);
    await screen.findByText('T7 · Tema sin conceptos');
    expect(screen.queryByText('Solo tests')).toBeNull();
  });

  it('muestra el total de preguntas en todos los temas, tengan o no conceptos', async () => {
    rpc.mockImplementation((nombre: string) => Promise.resolve(nombre === 'get_topic_question_counts'
      ? { data: { 6: 725, 7: 385 }, error: null }
      : { data: [{ tema: 6, nombre: 'Ley 31/1995 PRL', total: 183, dominados: 0, preguntas: 685 }], error: null }));
    render(<StudyByTopic session={{ user: { id: 'user-1' } }} onNavigateHome={() => {}} />);
    // 725 practicables, no las 685 ligadas a conceptos.
    expect(await screen.findByText('183 conceptos · 725 preguntas')).toBeInTheDocument();
    expect(await screen.findByText('Solo tests · 385 preguntas')).toBeInTheDocument();
  });

  it('si el total falla no escribe ninguna cifra de preguntas', async () => {
    rpc.mockImplementation((nombre: string) => Promise.resolve(nombre === 'get_topic_question_counts'
      ? { data: null, error: { message: 'boom' } }
      : { data: [{ tema: 6, nombre: 'Ley 31/1995 PRL', total: 183, dominados: 0, preguntas: 685 }], error: null }));
    render(<StudyByTopic session={{ user: { id: 'user-1' } }} onNavigateHome={() => {}} />);
    expect(await screen.findByText('183 conceptos')).toBeInTheDocument();
    expect(await screen.findByText('Solo tests')).toBeInTheDocument();
  });

  it('con esquema publicado ofrece «Esquema» en lugar de «Ver conceptos», solo en ese tema', async () => {
    rpc.mockImplementation((nombre: string) => Promise.resolve({
      data: nombre === 'get_temas_con_esquema' ? [6] : nombre === 'get_topic_question_counts' ? {} :
        [{ tema: 6, nombre: 'A', total: 3, dominados: 0, preguntas: 9 }, { tema: 7, nombre: 'B', total: 2, dominados: 0, preguntas: 4 }],
      error: null,
    }));
    render(<StudyByTopic session={{ user: { id: 'user-1' } }} onNavigateHome={() => {}} />);
    expect(await screen.findByRole('button', { name: 'Esquema del tema 6' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Esquema del tema 7' })).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Ver conceptos' })).toHaveLength(1);
  });
});
