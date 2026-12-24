// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import './test/setup';
import App from './App';
import { loadRecallDeckCards } from './data/recallRegistry';
import { GRADE_GOOD, GRADE_HARD, loadSrs, recordRecallGrade } from './utils/recallSrs';
import { loadReviewLog, reviewLogStorageKey } from './utils/recallReviewLog';

vi.mock('./lib/supabase', () => ({ supabase: null }));

it('una duda sin registro no infla el dominio al salir y volver a abrir Tu progreso', async () => {
  const user = userEvent.setup();
  const [due, control] = await loadRecallDeckCards('tema1');
  const today = new Date();
  for (const [card, start] of [[due, -12], [control, -5]] as const) {
    for (const n of [0, 1, 4]) {
      const date = new Date(today);
      date.setDate(today.getDate() + start + n);
      recordRecallGrade('tema1', card.id, GRADE_GOOD, date);
    }
  }

  const app = render(<App />);
  const button = (name: RegExp) => screen.findByRole('button', { name }, { timeout: 8000 });
  await screen.findAllByRole('button', { name: 'Temas' });
  await user.click(document.querySelector<HTMLButtonElement>('#nav-btn-mas')!);
  await user.click(document.querySelector<HTMLButtonElement>('#mas-sesion_diaria')!);
  await user.click(await button(/Empezar sesión de recuerdo/));
  expect(await screen.findByRole('heading', { name: due.concepto })).toBeVisible();
  await user.click(await button(/Mostrar respuesta/));
  const set = Storage.prototype.setItem;
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (key === reviewLogStorageKey()) throw new DOMException('lleno', 'QuotaExceededError');
    set.call(this, key, value);
  });
  try {
    await user.click(await button(/^Dudosa/));
  } finally {
    spy.mockRestore();
  }
  expect(loadSrs().tema1[due.id].lastGrade).toBe(GRADE_HARD);
  expect(loadReviewLog()).toHaveLength(6);
  const study = screen.getByRole('button', { name: /Mostrar respuesta/ }).closest('section')!;
  await user.click(within(study).getByRole('button', { name: 'Salir' }));
  await button(/Ver tu progreso por tema/);
  app.unmount();

  render(<App />);
  await user.click(await button(/Ver tu progreso por tema/));
  expect(await screen.findByText(/historial incompleto: 1/)).toBeVisible();
  expect(document.querySelector('[data-tema="tema1"]')).toHaveTextContent('1 dominadas de');
  const rows = within(screen.getByRole('table', { name: /Últimas 8 semanas/ })).getAllByRole('row');
  expect(within(rows[rows.length - 1]).getAllByRole('cell').at(-1)).toHaveTextContent(/^1$/);
}, 20000);
