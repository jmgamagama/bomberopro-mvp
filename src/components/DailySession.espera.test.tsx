// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '../test/setup';
import DailySession from './DailySession';
import { loadRecallPoolForPlan } from '../data/recallCards';
import { resetLocalDataOwnerForTests, setLocalDataOwner } from '../utils/localOwner';
import { GRADE_AGAIN, recordRecallGrade } from '../utils/recallSrs';

vi.mock('../data/recallCards', async (importOriginal) => ({
  ...await importOriginal<typeof import('../data/recallCards')>(),
  loadRecallPoolForPlan: vi.fn(),
}));

const props = { onNavigateHome: vi.fn(), onOpenOrdenaPasos: vi.fn() };
const card = { deckId: 'tema1', id: 'demo339', prompt: 'Ficha ficticia', answer: 'A', fuente: 'Demo' };
beforeEach(() => {
  localStorage.clear();
  resetLocalDataOwnerForTests();
  setLocalDataOwner(null);
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card]);
});
afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
  resetLocalDataOwnerForTests();
  localStorage.clear();
});

it('explica la espera en la portada y en el acceso directo y recupera la ficha mañana', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 15, 12));
  recordRecallGrade(card.deckId, card.id, GRADE_AGAIN);
  const intro = render(<DailySession {...props} />);
  await screen.findByText(/Las fichas que has fallado vuelven mañana/);
  expect(screen.getByRole('button', { name: /Empezar sesión de recuerdo/ })).toBeDisabled();
  intro.unmount();
  const direct = render(<DailySession {...props} autoStart />);
  await screen.findByText(/Las fichas que has fallado vuelven mañana/);
  direct.unmount();
  vi.setSystemTime(new Date(2026, 11, 16, 12));
  render(<DailySession {...props} autoStart />);
  await screen.findByText(card.prompt);
});

it('un fallo de carga en acceso directo no se confunde con un descanso', async () => {
  vi.mocked(loadRecallPoolForPlan).mockRejectedValue(new Error('offline'));
  render(<DailySession {...props} autoStart />);
  await screen.findByText(/No se han podido cargar las fichas/);
  expect(screen.queryByText(/vuelven mañana/)).toBeNull();
});
