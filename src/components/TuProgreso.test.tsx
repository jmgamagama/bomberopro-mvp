// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../test/setup';
import TuProgreso from './TuProgreso';
import RecallStats from './RecallStats';
import { getVisibleTopics } from '../data/recallRegistry';
import { loadRecallDeckCards } from '../data/recallRegistry';
import { localDayNumber } from '../utils/localDate';

beforeEach(() => localStorage.clear());

describe('TuProgreso', () => {
  it('distingue una duda con intervalo largo de un recuerdo consolidado con intervalo corto', async () => {
    const today = localDayNumber();
    const [a, b] = await loadRecallDeckCards('tema1');
    localStorage.setItem('mira_recall_srs_v1:demo', JSON.stringify({ v: 1, d: { tema1: {
      [a.id]: [8, 250, today + 8, 3, 3, 0, 1, today],
      [b.id]: [3, 250, today + 3, 2, 2, 0, 2, today],
    } } }));
    const mapa = render(<TuProgreso onNavigateHome={vi.fn()} onOpenTopic={vi.fn()} />);
    expect(document.querySelector('[data-tema="tema1"]')).toHaveTextContent('0 dominadas');
    expect(document.querySelector('#progreso-como')).toHaveTextContent('última valoración fue «La sabía»');
    expect(document.querySelector('#progreso-como')).toHaveTextContent('historial incompleto: 2');
    mapa.unmount();
    const stats = render(<RecallStats onBack={vi.fn()} />);
    expect(document.querySelector('[data-estado="CONSOLIDADO"]')).toHaveTextContent('Consolidadas 1');
    expect(document.querySelector('[data-estado="EN_PROGRESO"]')).toHaveTextContent('En progreso 1');
    stats.unmount();
  });

  it('mapa con todos los temas visibles, % real, evolución de 8 semanas y sin nota estimada', async () => {
    const today = localDayNumber();
    const ids = (await loadRecallDeckCards('tema40')).slice(0, 2).map((c) => c.id);
    localStorage.setItem('mira_recall_srs_v1:demo', JSON.stringify({ v: 1, d: { tema40: { [ids[0]]: [8, 250, today + 8, 3, 3, 0, 2, today], [ids[1]]: [1, 250, today + 1, 1, 1, 0, 2, today] } } }));
    const onOpen = vi.fn();
    render(<TuProgreso onNavigateHome={vi.fn()} onOpenTopic={onOpen} />);
    expect(screen.getByRole('heading', { name: 'Tu progreso' })).toBeInTheDocument();
    expect(document.querySelectorAll('#mapa-temas > li')).toHaveLength(getVisibleTopics().length);
    const t40 = document.querySelector('[data-tema="tema40"]')!;
    const total = getVisibleTopics().find((t) => t.id === 'tema40')!.count;
    expect(t40).toHaveTextContent(`1 dominadas de ${total} · 2 vistas`);
    expect(t40.querySelector('[data-porcentaje]')).toHaveTextContent(`${Math.floor(100 / total)} %`);
    expect(document.querySelectorAll('#evolucion-semanal tbody tr')).toHaveLength(8);
    expect(document.querySelector('#progreso-como')).toHaveTextContent('No se muestra una nota estimada');
    expect(screen.queryByText(/nota estimada:/i)).toBeNull();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Estudiar el tema 40' }));
    expect(onOpen).toHaveBeenCalledWith('tema40');
  });
});
