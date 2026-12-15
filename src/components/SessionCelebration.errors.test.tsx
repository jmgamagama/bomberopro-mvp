// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import '../test/setup';
import { TrainCelebration } from './SessionCelebration';

vi.mock('../lib/streak', () => ({ useStudyStreak: () => null }));

const base = {
  answered: 2,
  correct: 1,
  total: 2,
  isDemoMode: false,
  loggedIn: true,
  onSignup: vi.fn(),
};

it('vuelve a los errores pendientes con una acción explícita', async () => {
  const onHome = vi.fn();
  render(<TrainCelebration {...base} onHome={onHome} returnLabel="Ver errores pendientes" />);
  await userEvent.click(screen.getByRole('button', { name: 'Ver errores pendientes' }));
  expect(onHome).toHaveBeenCalledOnce();
});

it('mantiene el regreso al inicio para una tanda normal', () => {
  render(<TrainCelebration {...base} onHome={vi.fn()} />);
  expect(screen.getByRole('button', { name: 'Volver al inicio' })).toBeVisible();
});

