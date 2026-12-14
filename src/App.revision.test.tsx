// @vitest-environment jsdom
// Vista del alumno en la interfaz: Recuerdo, bienvenida, sesión diaria y estadísticas
// solo muestran mazos revisados.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { totalRetenidasPorDerechos } from './data/derechosFuentes';
import './test/setup';
import App from './App';
import Onboarding from './components/Onboarding';
import RecallStats from './components/RecallStats';
import { setPreferredDeckId } from './utils/studyPreferences';

// PR #338 (14/12/2026): con INSST, CEIS y DGT pendientes (derechosFuentes.ts) el T21 (todo DGT) no se publica y bajan
// T8, T9, T11, T17, T18, T20, T24 y T25. Con las tres familias aceptadas, las cifras vuelven a las del cotejo (4.006).
const TEMAS_ALUMNO = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'T13', 'T14', 'T15', 'T16', 'T17', 'T18', 'T20', 'T22', 'T23', 'T24', 'T25', 'T26', 'T27', 'T28', 'T29', 'T30', 'T31', 'T32', 'T33', 'T34', 'T35', 'T36', 'T37', 'T38', 'T39', 'T40'];

beforeEach(() => {
  window.localStorage.clear();
  vi.stubEnv('VITE_FEATURE_REVISION_ADMIN', '');
  vi.stubEnv('VITE_REVISION_OWNERS', '');
});
afterEach(() => vi.unstubAllEnvs());

describe('mazos pendientes de revisión ocultos al alumno', () => {
  it('Recuerdo solo muestra los temas revisados', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findAllByRole('button', { name: 'Temas' });
    await user.click(document.querySelector<HTMLButtonElement>('#nav-btn-mas')!);
    await user.click(document.querySelector<HTMLButtonElement>('#mas-recuerdo')!);
    const tablist = await screen.findByRole('tablist', { name: 'Temas de recuerdo' });
    const tabs = within(tablist).getAllByRole('tab').map((t) => Array.from(t.querySelectorAll('[aria-hidden="true"]')).map((e) => e.textContent).join(''));
    // Etiqueta + nº de fichas visibles del tema (T10 solo su lote 2; T36 solo las fichas revisadas sueltas de los lotes 1 a 8).
    expect(tabs).toEqual(['T1129', 'T2121', 'T366', 'T428', 'T528', 'T694', 'T764', 'T842', 'T981', 'T1047', 'T1144', 'T1244', 'T1372', 'T14112', 'T1592', 'T1669', 'T1714', 'T1848', 'T20111', 'T2260', 'T2344', 'T2498', 'T25117', 'T2659', 'T2752', 'T28103', 'T2981', 'T3087', 'T3183', 'T3291', 'T3375', 'T34132', 'T35148', 'T36365', 'T3737', 'T38168', 'T39131', 'T40213']);
    expect(totalRetenidasPorDerechos()).toBe(556);
    expect(screen.getByText(/3450 fichas de repaso/)).toBeInTheDocument();
  });

  it('la bienvenida no ofrece temas pendientes', () => {
    render(<Onboarding onStart={vi.fn()} onSkip={vi.fn()} />);
    const group = screen.getByRole('radiogroup', { name: 'Tema para la sesión diaria' });
    expect(within(group).getAllByRole('radio')).toHaveLength(TEMAS_ALUMNO.length + 1);
    expect(within(group).getByRole('radio', { name: /Todos los temas/ })).toHaveTextContent('3450 fichas');
  });

  it('un tema prioritario pendiente se ignora y la sesión solo trae temas revisados', async () => {
    setPreferredDeckId('tema15'); // T5 abierto el 02/11/2026 (feat/t5-rri): el ejemplo es el mazo pendiente tema15
    const user = userEvent.setup();
    render(<App />);
    await screen.findAllByRole('button', { name: 'Temas' });
    await user.click(document.querySelector<HTMLButtonElement>('#nav-btn-mas')!);
    await user.click(document.querySelector<HTMLButtonElement>('#mas-sesion_diaria')!);
    await waitFor(() => expect(document.querySelector('#daily-session-decks')).not.toBeNull());
    const text = document.querySelector('#daily-session-decks')!.textContent ?? '';
    expect(text).not.toMatch(/^Hoy: T15\b/);
    expect(TEMAS_ALUMNO.some((t) => new RegExp(`\\b${t}\\b`).test(text))).toBe(true);
  });

  it('las estadísticas solo cuentan y listan temas revisados', () => {
    render(<RecallStats onBack={vi.fn()} />);
    const stats = document.querySelector('#recall-stats') as HTMLElement;
    expect(within(stats).getByText('Fichas vistas').parentElement).toHaveTextContent('de 3450');
    const lista = document.querySelector('#recall-stats-topics')!.textContent ?? '';
    for (const t of TEMAS_ALUMNO) expect(lista).toMatch(new RegExp(`\\b${t}\\b`));
  });
});
