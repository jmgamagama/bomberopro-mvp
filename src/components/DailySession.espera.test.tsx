// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '../test/setup';
import SesionHoyCard from './SesionHoyCard';
import DailySession from './DailySession';
import { loadRecallPoolForPlan } from '../data/recallCards';
import { resetLocalDataOwnerForTests, setLocalDataOwner } from '../utils/localOwner';
import { GRADE_AGAIN, recordRecallGrade } from '../utils/recallSrs';
import { pendingKey, pendingLimit, planDesdeInicio } from '../utils/planHoy';
import { loadSrs } from '../utils/recallSrs';
import { readOwned } from '../utils/localOwner';
import { loadReviewLog } from '../utils/recallReviewLog';
import { marcarPrioridadDias } from '../utils/planDiario';
import { localDayNumber } from '../utils/localDate';
import { dailyMinutesStorageKey, examDateStorageKey, setDailyMinutes, setExamDate } from '../utils/studyPlan';
import { getPreferredDeckId, preferredDeckStorageKey, setPreferredDeckId } from '../utils/studyPreferences';
import { tamanoSesionHoy } from '../utils/sesionHoy';
import { buildLocalDataExport, deleteLocalStudyData } from '../utils/localData';
import { markGuestSignupIntent, migrateGuestProgress } from '../utils/guestProgress';
import { SRS_STORAGE_KEY } from '../utils/recallSrs';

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

it('Inicio recupera la prioridad por fallos si no se cargó el tema elegido', () => {
  setPreferredDeckId('tema38');
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  recordRecallGrade(card.deckId, card.id, GRADE_AGAIN, yesterday);
  const plan = planDesdeInicio([{ ...card, topicId: 'tema1' }], 1, loadSrs(), 0);
  expect(plan.temaPorFallos).toBe('tema1');
  expect(plan.cards[0].id).toBe(card.id);
});

it('desde bienvenida permite elegir otro tema antes de empezar si falta el elegido', async () => {
  setPreferredDeckId('tema38');
  render(<DailySession {...props} autoStart />);
  await screen.findByText(/El tema 38 no tiene fichas disponibles/);
  expect(screen.queryByText(card.prompt)).toBeNull();
  expect(getPreferredDeckId()).toBe('tema38');
  fireEvent.change(screen.getByLabelText('Tema prioritario'), { target: { value: 'tema1' } });
  expect(getPreferredDeckId()).toBe('tema1');
  expect(screen.queryByText(card.prompt)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Empezar sesión de recuerdo' }));
  await screen.findByText(card.prompt);
});

it('solo ofrece temas cargados y conserva la preferencia si vuelve el mazo', async () => {
  setPreferredDeckId('tema38');
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([{ ...card, topicId: 'tema1' }]);
  const first = render(<DailySession {...props} />);
  const selector = screen.getByLabelText('Tema prioritario') as HTMLSelectElement;
  await screen.findByText(/El tema 38 no tiene fichas disponibles/);
  expect(selector.querySelector('option[value="tema38"]')).toBeDisabled();
  expect(selector.value).toBe('todos');
  expect(screen.queryByText(/La sesión prioriza el tema 38/)).toBeNull();
  expect(getPreferredDeckId()).toBe('tema38');
  first.unmount();
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([{ ...card, topicId: 'tema38', deckId: 'tema38' }]);
  render(<DailySession {...props} />);
  await screen.findByText(/La sesión prioriza el tema 38/);
  expect(screen.getByLabelText('Tema prioritario')).toHaveValue('tema38');
});

it.each(['tema', 'minutos', 'fecha', 'inicio'])('al cambiar de perfil ignora la acción tardía de bienvenida: %s', async accion => {
  setLocalDataOwner('perfil-a');
  setPreferredDeckId('tema38');
  const salir = vi.fn();
  render(<DailySession {...props} autoStart onNavigateHome={salir} />);
  await screen.findByText(/El tema 38 no tiene fichas disponibles/);
  setLocalDataOwner('perfil-b');
  const antes = { ...localStorage };
  if (accion === 'tema') fireEvent.change(screen.getByLabelText('Tema prioritario'), { target: { value: 'tema1' } });
  if (accion === 'minutos') fireEvent.click(screen.getByRole('radio', { name: '10 min' }));
  if (accion === 'fecha') fireEvent.change(document.querySelector('#daily-session-plan-examen input')!, { target: { value: '2030-01-01' } });
  if (accion === 'inicio') fireEvent.click(screen.getByRole('button', { name: 'Empezar sesión de recuerdo' }));
  expect({ ...localStorage }).toEqual(antes);
  expect(screen.queryByText(card.prompt)).toBeNull();
  expect(salir).toHaveBeenCalledOnce();
});

it('retoma la alternativa confirmada sin volver a pedir el tema ausente', async () => {
  setPreferredDeckId('tema38');
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra', prompt: 'Otra ficticia' }]);
  const view = render(<DailySession {...props} autoStart />);
  await screen.findByText(/El tema 38 no tiene fichas disponibles/);
  fireEvent.click(screen.getByRole('button', { name: 'Empezar sesión de recuerdo' }));
  fireEvent.click(screen.getByRole('button', { name: /Mostrar respuesta/ }));
  fireEvent.click(screen.getByRole('button', { name: /^Dudosa/ }));
  const siguiente = screen.getByRole('heading', { level: 2 }).textContent;
  view.unmount();
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(siguiente);
  expect(getPreferredDeckId()).toBe('tema38');
});

async function interrumpirTanda() {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra', prompt: 'Otra ficticia' }]);
  const view = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 2');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-1')!);
  const next = screen.getByRole('heading', { level: 2 }).textContent;
  view.unmount();
  expect(readOwned(pendingKey)).toBeTruthy();
  return next;
}

it('exporta y borra la tanda solo del propietario actual', async () => {
  await interrumpirTanda();
  localStorage.setItem(pendingKey + ':otra', 'ajena');
  const datos = buildLocalDataExport().datos;
  expect.soft(datos[pendingKey + ':demo']).toMatchObject({ grades: [0, 1, 0] });
  expect(datos[pendingKey + ':otra']).toBeUndefined();
  deleteLocalStudyData();
  expect(readOwned(pendingKey)).toBeNull();
  expect(localStorage.getItem(pendingKey + ':otra')).toBe('ajena');
});

it('solo con intención explícita permite retomar la tanda copiada a una cuenta nueva', async () => {
  const next = await interrumpirTanda();
  expect(migrateGuestProgress('nueva')).toEqual([]);
  expect(localStorage.getItem(pendingKey + ':nueva')).toBeNull();
  markGuestSignupIntent();
  expect(migrateGuestProgress('nueva')).toContain(pendingKey + ':nueva');
  expect(readOwned(pendingKey)).toBeTruthy();
  setLocalDataOwner('nueva');
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(next);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  expect(document.querySelector('#daily-session-grades')).toHaveTextContent('La sabías: 1 · Dudosas: 1');
  expect(readOwned(pendingKey)).toBeNull();
  expect(localStorage.getItem(pendingKey + ':demo')).toBeTruthy();
});

it('no mezcla la tanda con el repaso previo de otra cuenta', async () => {
  await interrumpirTanda();
  localStorage.setItem(SRS_STORAGE_KEY + ':existente', 'propio');
  markGuestSignupIntent();
  migrateGuestProgress('existente');
  expect(localStorage.getItem(pendingKey + ':existente')).toBeNull();
});

it.each([1, 2])('una pestaña atrasada no duplica notas ni restaura una cola antigua tras %i respuestas', async cantidad => {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra', prompt: 'Otra ficticia' }]);
  const anterior = render(<DailySession {...props} autoStart />).container;
  await screen.findByText('Recuerdo · 1 / 2');
  fireEvent.click(anterior.querySelector('#btn-reveal-recall')!);
  const activa = render(<DailySession {...props} autoStart />);
  for (let i = 0; i < cantidad; i++) {
    fireEvent.click(await within(activa.container).findByRole('button', { name: /Mostrar respuesta/ }));
    fireEvent.click(await within(activa.container).findByRole('button', { name: /^Dudosa/ }));
  }
  const antes = { ...localStorage };
  fireEvent.click(anterior.querySelector('#btn-grade-2')!);
  expect({ ...localStorage }).toEqual(antes);
  expect(loadReviewLog()).toHaveLength(cantidad);
  expect(anterior).toHaveTextContent(/El progreso ha cambiado/);
  expect(anterior.querySelector('#btn-grade-2')).toBeNull();
});

it('serializa dos notas que se solapan entre comprobar la posición y guardar', async () => {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra' }]);
  const abrir = async () => {
    const { container } = render(<DailySession {...props} autoStart />);
    fireEvent.click(await within(container).findByRole('button', { name: /Mostrar respuesta/ }));
    return container;
  };
  const a = await abrir();
  const b = await abrir();
  const segundaNota = await within(b).findByRole('button', { name: /^La sabía/ });
  expect(segundaNota).toBeEnabled();
  let cola = Promise.resolve();
  const request = (_name: string, _options: LockOptions, work: () => void) => (cola = cola.then(work));
  const original = Storage.prototype.getItem;
  let solapada = false;
  const lectura = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(function (this: Storage, key) {
    const value = original.call(this, key);
    if (!solapada && key === pendingKey + ':demo') {
      solapada = true;
      segundaNota.click();
    }
    return value;
  });
  vi.stubGlobal('navigator', { locks: { request } });
  try {
    await act(async () => {
      fireEvent.click(a.querySelector('#btn-grade-1')!);
      await cola;
      await cola;
    });
  } finally {
    lectura.mockRestore();
    vi.unstubAllGlobals();
  }
  expect(solapada).toBe(true);
  expect(loadReviewLog()).toHaveLength(1);
  expect(JSON.parse(readOwned(pendingKey)!).grades).toEqual([0, 1, 0]);
  expect(b).toHaveTextContent(/El progreso ha cambiado/);
});

it.each(['salida', 'perfil', 'rechazo'])('no escribe una nota en espera tras %s', async motivo => {
  const salir = vi.fn();
  const view = render(<DailySession {...props} autoStart onNavigateHome={salir} />);
  fireEvent.click(await screen.findByRole('button', { name: /Mostrar respuesta/ }));
  const nota = screen.getByRole('button', { name: /^Dudosa/ });
  let liberar!: () => void;
  const turno = new Promise<void>(resolve => { liberar = resolve; });
  const request = vi.fn(async (_name: string, options: LockOptions, work: () => void) => {
    await turno;
    if (motivo === 'salida') expect(options.signal?.aborted).toBe(true);
    if (motivo === 'rechazo') throw new Error('No disponible');
    work();
  });
  vi.stubGlobal('navigator', { locks: { request } });
  try {
    fireEvent.click(nota);
    expect(nota).toBeDisabled();
    fireEvent.click(nota);
    expect(request).toHaveBeenCalledOnce();
    if (motivo === 'salida') {
      view.unmount();
      expect(request.mock.calls[0][1].signal?.aborted).toBe(true);
    }
    if (motivo === 'perfil') setLocalDataOwner('otro');
    const antes = { ...localStorage };
    await act(async () => { liberar(); await turno; });
    expect({ ...localStorage }).toEqual(antes);
    if (motivo === 'perfil') expect(salir).toHaveBeenCalledOnce();
    if (motivo === 'rechazo') expect(screen.getByText(/No se pudo confirmar el guardado/)).toBeInTheDocument();
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([
  { carga: 8000, pausa: 0 },
  { carga: 0, pausa: 60000 },
])('mide solo la ficha visible con carga de $carga ms y pausa de $pausa ms', async ({ carga, pausa }) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const inicio = new Date(2026, 11, 20, 12).getTime();
  vi.setSystemTime(inicio);
  let mostrar!: () => void;
  vi.mocked(loadRecallPoolForPlan).mockReturnValueOnce(new Promise(resolve => {
    mostrar = () => resolve([card, { ...card, id: 'otra' }]);
  }));
  const visible = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  try {
    render(<DailySession {...props} autoStart />);
    vi.setSystemTime(inicio + carga);
    await act(async () => mostrar());
    vi.setSystemTime(inicio + carga + 2000);
    fireEvent.click(screen.getByRole('button', { name: /Mostrar respuesta/ }));
    visible.mockReturnValue('hidden');
    fireEvent(document, new Event('visibilitychange'));
    vi.setSystemTime(inicio + carga + 2000 + pausa);
    visible.mockReturnValue('visible');
    fireEvent(document, new Event('visibilitychange'));
    vi.setSystemTime(inicio + carga + 4000 + pausa);
    fireEvent.click(screen.getByRole('button', { name: /^Dudosa/ }));
    vi.setSystemTime(inicio + carga + 11000 + pausa);
    fireEvent.click(screen.getByRole('button', { name: /Mostrar respuesta/ }));
    fireEvent.click(screen.getByRole('button', { name: /^La sabía/ }));
    expect(loadReviewLog().map(entry => entry.ms)).toEqual([4000, 7000]);
  } finally {
    visible.mockRestore();
  }
});

it('si otra pestaña retiene el turno, permite reintentar sin contar la espera como estudio', async () => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  vi.setSystemTime(new Date(2026, 11, 20, 12));
  await act(async () => { render(<DailySession {...props} autoStart />); });
  fireEvent.click(screen.getByRole('button', { name: /Mostrar respuesta/ }));
  const nota = screen.getByRole('button', { name: /^Dudosa/ });
  let espera = true;
  const request = vi.fn((_name: string, options: { signal: AbortSignal }, work: () => void) => {
    if (!espera) return Promise.resolve(work());
    return new Promise<void>((_, reject) => {
      options.signal?.addEventListener('abort', () => reject(new DOMException('Cancelada', 'AbortError')));
    });
  });
  vi.stubGlobal('navigator', { locks: { request } });
  try {
    vi.advanceTimersByTime(4000);
    fireEvent.click(nota);
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    expect(loadReviewLog()).toHaveLength(0);
    expect(screen.getByText(/La respuesta sigue sin guardarse/)).toBeInTheDocument();
    espera = false;
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Reintentar guardado' })); });
    expect(loadReviewLog()).toHaveLength(1);
    expect(loadReviewLog()[0].ms).toBe(4000);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('reintenta la posición sin volver a calificar la ficha', async () => {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra' }]);
  const view = render(<DailySession {...props} autoStart />);
  fireEvent.click(await screen.findByRole('button', { name: /Mostrar respuesta/ }));
  const original = Storage.prototype.setItem;
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (key.startsWith(pendingKey)) throw new DOMException('Lleno', 'QuotaExceededError');
    original.call(this, key, value);
  });
  try {
    fireEvent.click(screen.getByRole('button', { name: /^Dudosa/ }));
    expect(await screen.findByText(/Tu respuesta se guardó/)).toBeInTheDocument();
  } finally {
    spy.mockRestore();
  }
  fireEvent.click(screen.getByRole('button', { name: /Reintentar guardar la posición/ }));
  expect(screen.queryByText(/Tu respuesta se guardó/)).toBeNull();
  expect(JSON.parse(readOwned(pendingKey)!).keys).toHaveLength(1);
  expect(loadReviewLog()).toHaveLength(1);
  view.unmount();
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

it.each([
  ['mira_recall_srs_v1', 'Reintentar guardado', 0],
  [pendingKey, 'Reintentar guardar la posición', 1],
] as const)('al cambiar de perfil, sale sin escribir al reintentar %s', async (base, boton, guardadas) => {
  setLocalDataOwner('perfil-a');
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra' }]);
  const salir = vi.fn();
  const view = render(<DailySession {...props} autoStart onNavigateHome={salir} />);
  fireEvent.click(await screen.findByRole('button', { name: /Mostrar respuesta/ }));
  const original = Storage.prototype.setItem;
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (key.startsWith(base)) throw new DOMException('Lleno', 'QuotaExceededError');
    original.call(this, key, value);
  });
  try {
    fireEvent.click(screen.getByRole('button', { name: /^Dudosa/ }));
  } finally {
    spy.mockRestore();
  }
  const retry = await screen.findByRole('button', { name: boton });
  expect(loadReviewLog()).toHaveLength(guardadas);
  setLocalDataOwner('perfil-b');
  const antes = { ...localStorage };
  fireEvent.click(retry);
  view.unmount();
  expect({ ...localStorage }).toEqual(antes);
  expect(salir).toHaveBeenCalledOnce();
});

it('no escribe en ningún perfil si cambia la cuenta mientras espera el turno de guardado', async () => {
  setLocalDataOwner('perfil-a');
  const salir = vi.fn();
  let liberar!: () => void;
  const turno = new Promise<void>(resolve => { liberar = resolve; });
  const request = vi.fn(async (_name, _options, write) => {
    await turno;
    await write();
  });
  const reserve = vi.fn(async (_name, _options, work) => work({ mode: 'exclusive' }));
  vi.stubGlobal('navigator', { locks: {
    request: (name: string, options: LockOptions, work: LockGrantedCallback) =>
      name === 'mira:daily-view:account' ? reserve(name, options, work) : request(name, options, work),
  } });
  try {
    render(<DailySession {...props} demo={false} onNavigateHome={salir} autoStart />);
    await screen.findByText(card.prompt);
    fireEvent.click(document.querySelector('#btn-reveal-recall')!);
    fireEvent.click(document.querySelector('#btn-grade-2')!);
    expect(request).toHaveBeenCalledOnce();
    expect(screen.getByText(/Guardando…/)).toBeVisible();
    expect(reserve).toHaveBeenCalledOnce();
    setLocalDataOwner('perfil-b');
    const antes = { ...localStorage };
    await act(async () => {
      liberar();
      await request.mock.results[0].value;
    });
    expect({ ...localStorage }).toEqual(antes);
    expect(salir).toHaveBeenCalledOnce();
  } finally {
    liberar();
    vi.unstubAllGlobals();
  }
});

it('descarta una nota tardía si cambia el propietario antes del desmontaje', async () => {
  setLocalDataOwner('perfil-a');
  const salir = vi.fn();
  const view = render(<DailySession {...props} onNavigateHome={salir} autoStart />);
  await screen.findByText(card.prompt);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  setLocalDataOwner('perfil-b');
  const antes = { ...localStorage };
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  view.unmount();
  expect({ ...localStorage }).toEqual(antes);
  expect(salir).toHaveBeenCalledOnce();
});

it('consumir la prioridad no repite la primera ficha ni desplaza la fallada vencida', async () => {
  const failed = { ...card, id: 'fallada', prompt: 'Fallo vencido' };
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, failed]);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  recordRecallGrade(failed.deckId, failed.id, GRADE_AGAIN, yesterday);
  marcarPrioridadDias([{ deckId: card.deckId, id: card.id, day: localDayNumber() }]);
  render(<DailySession {...props} autoStart />);
  await screen.findByText(card.prompt);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(failed.prompt);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  expect(loadReviewLog().slice(-2).map(e => e.cardId)).toEqual([card.id, failed.id]);
});

it('al revelar tras medianoche no sustituye la pregunta por una recién vencida', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 16, 23, 59));
  const failed = { ...card, id: 'fallada', prompt: 'Vence mañana' };
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, failed]);
  recordRecallGrade(failed.deckId, failed.id, GRADE_AGAIN);
  render(<DailySession {...props} autoStart />);
  await screen.findByText(card.prompt);
  vi.setSystemTime(new Date(2026, 11, 17, 0, 1));
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(card.prompt);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  expect(loadReviewLog().at(-1)).toMatchObject({ cardId: card.id, day: localDayNumber() });
});

it.each([
  ['tema', preferredDeckStorageKey, () => setPreferredDeckId('tema38'), () => setPreferredDeckId(null)],
  ['minutos', dailyMinutesStorageKey, () => setDailyMinutes(10), () => setDailyMinutes(null)],
  ['fecha', examDateStorageKey, () => setExamDate('2027-01-15'), () => setExamDate(null)],
] as const)('Inicio refleja la tanda y los cambios de %s en otra pestaña del mismo perfil', async (_, key, change, reset) => {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra', prompt: 'Otra' }]);
  render(<SesionHoyCard onOpen={vi.fn()} />);
  await screen.findByRole('button', { name: 'Empezar mi plan de hoy' });
  const session = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 2');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  await screen.findByText('Recuerdo · 2 / 2');
  session.unmount();
  const before = vi.mocked(loadRecallPoolForPlan).mock.calls.length;
  fireEvent(window, new StorageEvent('storage', { key: pendingKey + ':otra' }));
  expect(loadRecallPoolForPlan).toHaveBeenCalledTimes(before);
  fireEvent(window, new StorageEvent('storage', { key: pendingKey + ':demo' }));
  await screen.findByRole('button', { name: 'Retomar mi plan de hoy' });
  change();
  fireEvent(window, new StorageEvent('storage', { key: key() }));
  await screen.findByRole('button', { name: 'Empezar mi plan de hoy' });
  reset();
  fireEvent(window, new StorageEvent('storage', { key: key() }));
  await screen.findByRole('button', { name: 'Retomar mi plan de hoy' });
  expect(loadReviewLog()).toHaveLength(1);
});

it('Inicio deja de ofrecer Retomar si vuelve a primer plano al día siguiente', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra', prompt: 'Otra' }]);
  const session = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 2');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  await screen.findByText('Recuerdo · 2 / 2');
  session.unmount();
  render(<SesionHoyCard onOpen={vi.fn()} />);
  await screen.findByRole('button', { name: 'Retomar mi plan de hoy' });
  vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
  fireEvent(document, new Event('visibilitychange'));
  await screen.findByRole('button', { name: 'Empezar mi plan de hoy' });
  expect(loadReviewLog()).toHaveLength(1);
});

it('Inicio actualiza la sesión completada a medianoche sin recargar', async () => {
  vi.useFakeTimers();
  const start = new Date(2026, 9, 25);
  const duration = new Date(2026, 9, 26).getTime() - start.getTime();
  vi.setSystemTime(start);
  const { completeDailySession } = await import('../utils/dailySession');
  completeDailySession();
  render(<SesionHoyCard onOpen={vi.fn()} />);
  expect(screen.getByText(/Hoy ya has hecho tu sesión/)).toBeVisible();
  await act(async () => { await vi.advanceTimersByTimeAsync(duration - 1); });
  expect(screen.getByText(/Hoy ya has hecho tu sesión/)).toBeVisible();
  await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  expect(screen.getByRole('button', { name: 'Empezar mi plan de hoy' })).toBeVisible();
});

it('retoma el tramo pendiente si se valoró otra ficha después de medianoche', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
  const pool = [1, 2, 3].map(i => ({ ...card, id: 'qa-' + i, prompt: 'Ficha ficticia ' + i }));
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue(pool);
  const initial = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 3');
  const grade = () => {
    fireEvent.click(document.querySelector('#btn-reveal-recall')!);
    fireEvent.click(document.querySelector('#btn-grade-2')!);
  };
  grade();
  await screen.findByText('Recuerdo · 2 / 3');
  vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
  expect(planDesdeInicio(pool, 3, loadSrs(), 0)).not.toHaveProperty('retomar');
  grade();
  await screen.findByText('Recuerdo · 3 / 3');
  const last = screen.getByText(/Ficha ficticia/).textContent!;
  initial.unmount();
  const plan = planDesdeInicio(pool, 3, loadSrs(), 0);
  expect(plan).toHaveProperty('retomar', true);
  expect(plan.cards.map(c => c.prompt)).toEqual([last]);
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  expect(screen.getByText(last)).toBeVisible();
  grade();
  expect(readOwned(pendingKey)).toBeNull();
  expect(new Set(loadReviewLog().map(e => e.cardId)).size).toBe(3);
  expect(loadReviewLog()).toHaveLength(3);
});

it('retomar por minutos respeta los topes de tiempo y del plan', () => {
  vi.stubEnv('VITE_PLAN_POR_USUARIO', 'true');
  try {
    expect(pendingLimit(6, 10, 'free')).toBe(10);
    expect(pendingLimit(6, 10, 'pro')).toBe(60);
    expect(pendingLimit(15, 30, 'pro')).toBe(90);
    expect(pendingLimit(30, null, 'pro')).toBe(30);
  } finally {
    vi.unstubAllEnvs();
  }
});

it('al aprender el ritmo durante una tanda conserva el orden y el desglose al retomar', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 17, 12));
  setDailyMinutes(10);
  for (let i = 0; i < 9; i++) recordRecallGrade('tema1', 'previa' + i, 2, new Date(), 100000);
  const pool = Array.from({ length: 20 }, (_, i) => ({ ...card, id: 'id' + i, prompt: 'Pregunta ' + i }));
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue(pool);
  expect(tamanoSesionHoy()).toBe(15);
  const start = render(<SesionHoyCard onOpen={vi.fn()} />);
  expect.soft(await screen.findByText(/^15 fichas /)).toHaveTextContent('unos 10 min.');
  start.unmount();
  const view = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 15');
  // El DOM puede estar visible antes de que React ejecute el efecto del cronómetro.
  await act(async () => {});
  vi.setSystemTime(new Date(2026, 11, 17, 12, 1, 40));
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  const next = screen.getByRole('heading', { level: 2 }).textContent;
  view.unmount();
  expect(loadReviewLog().at(-1)?.ms).toBe(100000);
  expect(tamanoSesionHoy()).toBe(6);
  const home = render(<SesionHoyCard onOpen={vi.fn()} />);
  await screen.findByRole('button', { name: 'Retomar mi plan de hoy' });
  expect(document.querySelector('#sesion-hoy-texto')).toHaveTextContent(/^14 fichas \(14 nuevas\)/);
  expect.soft(document.querySelector('#sesion-hoy-texto')).toHaveTextContent('unos 23 min.');
  home.rerender(<SesionHoyCard onOpen={vi.fn()} preguntasPendientes={12} />);
  await screen.findByText(/14 fichas .*10 preguntas, unos 33 min\./);
  home.unmount();
  render(<DailySession {...props} />);
  fireEvent.click(await screen.findByRole('button', { name: /Retomar sesión de recuerdo/ }));
  await screen.findByText('Recuerdo · 1 / 14');
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(next);
  expect(loadReviewLog()).toHaveLength(10);
});

it('retoma solo lo pendiente del invitado y descarta la cola al terminar', async () => {
  const other = { ...card, id: 'otra', prompt: 'Otra ficticia' };
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, other]);
  const grade = () => {
    fireEvent.click(document.querySelector('#btn-reveal-recall')!);
    fireEvent.click(document.querySelector('#btn-grade-2')!);
  };
  const initial = render(<DailySession {...props} autoStart />);
  const first = (await screen.findByText(/ficticia/i)).textContent;
  grade();
  initial.unmount();
  setLocalDataOwner('prueba');
  const separate = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 2');
  separate.unmount();
  setLocalDataOwner(null);
  const home = render(<SesionHoyCard onOpen={vi.fn()} />);
  await screen.findByRole('button', { name: 'Retomar mi plan de hoy' });
  expect(document.querySelector('#sesion-hoy-texto')).toHaveTextContent(/^1 ficha /);
  home.unmount();
  const resumed = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  expect(screen.getByText(/ficticia/i).textContent).not.toBe(first);
  grade();
  await screen.findByText('Has repasado 2 fichas de recuerdo.');
  expect(document.querySelector('#daily-session-grades')).toHaveTextContent('La sabías: 2');
  resumed.unmount();
  render(<DailySession {...props} />);
  await screen.findByRole('button', { name: /Empezar sesión de recuerdo/ });
  await screen.findByText('2', { selector: '#daily-session-count' });
});

it('descarta fichas retiradas y no arrastra la selección al día siguiente', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 15, 12));
  const pool = [card, { ...card, id: 'otra', prompt: 'Otra ficticia' }];
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue(pool);
  const initial = render(<DailySession {...props} autoStart />);
  const first = (await screen.findByText(/ficticia/i)).textContent;
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  initial.unmount();
  vi.mocked(loadRecallPoolForPlan).mockResolvedValueOnce(pool.filter(c => c.prompt === first));
  const reduced = render(<DailySession {...props} autoStart />);
  await screen.findByText(first!);
  reduced.unmount();
  vi.setSystemTime(new Date(2026, 11, 16, 12));
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 2');
});

it('reinicia el desglose si todas las fichas pendientes han sido retiradas', async () => {
  const other = { ...card, id: 'otra', prompt: 'Otra ficticia' };
  const replacement = { ...card, id: 'nueva', prompt: 'Nueva ficticia' };
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, other]);
  const initial = render(<DailySession {...props} autoStart />);
  await screen.findByText(/ficticia/i);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  initial.unmount();

  vi.mocked(loadRecallPoolForPlan).mockResolvedValueOnce([replacement]);
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-0')!);
  await screen.findByText('Has repasado 1 fichas de recuerdo.');
  expect(document.querySelector('#daily-session-grades')).toHaveTextContent('No la sabías: 1');
  expect(document.querySelector('#daily-session-grades')).toHaveTextContent('La sabías: 0');
});

it('reinicia el desglose si cambia la duración antes de empezar', async () => {
  const other = { ...card, id: 'otra', prompt: 'Otra ficticia' };
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, other]);
  const initial = render(<DailySession {...props} autoStart />);
  await screen.findByText(/ficticia/i);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  initial.unmount();

  const resumed = render(<DailySession {...props} />);
  await screen.findByRole('button', { name: /Retomar sesión de recuerdo/ });
  fireEvent.click(screen.getByRole('radio', { name: '10 min' }));
  fireEvent.click(screen.getByRole('button', { name: /Empezar sesión de recuerdo/ }));
  await screen.findByText('Recuerdo · 1 / 2');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-0')!);
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-0')!);
  await screen.findByText('Has repasado 2 fichas de recuerdo.');
  expect(document.querySelector('#daily-session-grades')).toHaveTextContent('No la sabías: 2');
  expect(document.querySelector('#daily-session-grades')).toHaveTextContent('La sabías: 0');
  resumed.unmount();
});

it.each([false, true])('avisa si no puede cerrar la tanda y reintenta sin duplicar la última nota (otra pestaña: %s)', async (otraPestana) => {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra' }]);
  const view = render(<DailySession {...props} autoStart />);
  const responder = async () => {
    fireEvent.click(await screen.findByRole('button', { name: /Mostrar respuesta/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Dudosa/ }));
  };
  await responder();
  const posicion = readOwned(pendingKey);
  expect(JSON.parse(posicion!).keys).toHaveLength(1);
  const remove = Storage.prototype.removeItem;
  const bloqueo = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (this: Storage, key) {
    if (key === pendingKey + ':demo') throw new DOMException('No disponible', 'SecurityError');
    remove.call(this, key);
  });
  try {
    await responder();
    expect(loadReviewLog()).toHaveLength(2);
    expect(readOwned(pendingKey)).toBe(posicion);
    expect(screen.getByText('Sesión completada')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toHaveTextContent(/última ficha/);
  } finally {
    bloqueo.mockRestore();
  }
  if (otraPestana) localStorage.setItem(pendingKey + ':demo', 'otra posición');
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar cierre' }));
  expect(loadReviewLog()).toHaveLength(2);
  if (otraPestana) {
    expect(screen.getByRole('alert')).toHaveTextContent(/progreso ha cambiado/);
    expect(readOwned(pendingKey)).toBe('otra posición');
  } else {
    expect(screen.queryByRole('alert')).toBeNull();
    expect(readOwned(pendingKey)).toBeNull();
    view.unmount();
    render(<DailySession {...props} />);
    await screen.findByRole('button', { name: /Empezar sesión de recuerdo/ });
  }
});

it.each([1, 2] as const)('no reabre el último repaso ya guardado si se sale antes de reintentar el cierre (nota %s)', async nota => {
  const pool = [card, { ...card, id: 'otra', prompt: 'Otra ficticia' }];
  const ayer = new Date();
  ayer.setDate(ayer.getDate() - 1);
  for (const ficha of pool) recordRecallGrade(ficha.deckId, ficha.id, 2, ayer);
  await interrumpirTanda();
  const posicion = readOwned(pendingKey);
  expect(planDesdeInicio(pool, 2, loadSrs(), 0)).toHaveProperty('retomar', true);
  const view = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  const remove = Storage.prototype.removeItem;
  const bloqueo = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (this: Storage, key) {
    if (key === pendingKey + ':demo') throw new DOMException('No disponible', 'SecurityError');
    remove.call(this, key);
  });
  try {
    fireEvent.click(document.querySelector('#btn-grade-' + nota)!);
    expect(screen.getByRole('alert')).toHaveTextContent(/última ficha/);
    expect(readOwned(pendingKey)).toBe(posicion);
    view.unmount();
  } finally {
    bloqueo.mockRestore();
  }
  expect(loadReviewLog()).toHaveLength(4);
  expect(planDesdeInicio(pool, 2, loadSrs(), 0)).not.toHaveProperty('retomar');
  render(<DailySession {...props} />);
  await screen.findByRole('button', { name: /Empezar sesión de recuerdo/ });
  expect(loadReviewLog()).toHaveLength(4);
});

it('al recuperar una posición antigua conserva solo las fichas aún sin valorar y admite el formato previo', async () => {
  const pool = [card, { ...card, id: 'dos' }, { ...card, id: 'tres' }];
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue(pool);
  const view = render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 3');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  view.unmount();
  const raw = readOwned(pendingKey)!;
  const legacy = JSON.parse(raw);
  delete legacy.counts;
  localStorage.setItem(pendingKey + ':demo', JSON.stringify(legacy));
  const pending = planDesdeInicio(pool, 3, loadSrs(), 0);
  expect(pending).toHaveProperty('retomar', true);
  expect(pending.cards).toHaveLength(2);
  localStorage.setItem(pendingKey + ':demo', raw);
  const [first, second] = pending.cards;
  recordRecallGrade(first.deckId!, first.id, 1);
  const resumed = planDesdeInicio(pool, 3, loadSrs(), 0);
  expect(resumed).toHaveProperty('retomar', true);
  expect(resumed.cards).toEqual([second]);
  expect(readOwned(pendingKey)).toBe(raw);
});

it.each([false, true])('conserva la cola al fallar la segunda posición y salir sin reintentar (persistente: %s)', async persistente => {
  const pool = [card, { ...card, id: 'dos', prompt: 'Dos' }, { ...card, id: 'tres', prompt: 'Tres' }];
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue(pool);
  const view = render(<DailySession {...props} autoStart />);
  const responder = async (nota: number) => {
    fireEvent.click(await screen.findByRole('button', { name: /Mostrar respuesta/ }));
    fireEvent.click(document.querySelector('#btn-grade-' + nota)!);
  };
  await responder(1);
  const anterior = readOwned(pendingKey);
  const original = Storage.prototype.setItem;
  let fallos = 0;
  const bloqueo = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (key === pendingKey + ':demo' && (persistente || !fallos)) {
      fallos++;
      throw new DOMException('No disponible', 'QuotaExceededError');
    }
    original.call(this, key, value);
  });
  try {
    await responder(2);
  } finally {
    bloqueo.mockRestore();
  }
  expect(fallos).toBeGreaterThan(0);
  const ultima = screen.getByRole('heading', { level: 2 }).textContent;
  if (persistente) {
    expect(screen.getByRole('alert')).toHaveTextContent(/Tu respuesta se guardó/);
    expect(readOwned(pendingKey)).toBe(anterior);
  } else {
    expect(screen.queryByRole('alert')).toBeNull();
    expect(JSON.parse(readOwned(pendingKey)!).grades).toEqual([0, 1, 1]);
  }
  view.unmount();
  expect(planDesdeInicio(pool, 3, loadSrs(), 0).cards.map(c => c.prompt)).toEqual([ultima]);
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 1');
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(ultima);
  await responder(0);
  expect(loadReviewLog().map(entry => entry.grade)).toEqual([1, 2, 0]);
  expect(readOwned(pendingKey)).toBeNull();
  if (persistente) expect(screen.getByText(/Resumen parcial/)).toBeInTheDocument();
  if (!persistente) expect(document.querySelector('#daily-session-grades')).toHaveTextContent('La sabías: 1 · Dudosas: 1 · No la sabías: 1');
});

it.each(['recuperado', 'bloqueado', 'otra pestaña', 'doble toque'] as const)('al salir con la primera posición pendiente respeta el guardado y la nota (%s)', async caso => {
  const pool = [card, { ...card, id: 'otra', prompt: 'Otra ficticia' }];
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue(pool);
  const salir = vi.fn();
  const view = render(<DailySession {...props} autoStart onNavigateHome={salir} />);
  fireEvent.click(await screen.findByRole('button', { name: /Mostrar respuesta/ }));
  const original = Storage.prototype.setItem;
  let bloqueado = true;
  const bloqueo = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    if (bloqueado && key === pendingKey + ':demo') throw new DOMException('Lleno', 'QuotaExceededError');
    original.call(this, key, value);
  });
  try {
    fireEvent.click(screen.getByRole('button', { name: /^Dudosa/ }));
    expect(readOwned(pendingKey)).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent(/Tu respuesta se guardó/);
    const siguiente = screen.getByRole('heading', { level: 2 }).textContent;
    bloqueado = caso === 'bloqueado';
    if (caso === 'otra pestaña') localStorage.setItem(pendingKey + ':demo', 'más reciente');
    const botonSalir = screen.getByRole('button', { name: 'Salir' });
    if (caso === 'doble toque') {
      let liberar!: () => void;
      const turno = new Promise<void>(resolve => { liberar = resolve; });
      const request = vi.fn(async (_name, _options, write) => {
        await turno;
        write();
      });
      vi.stubGlobal('navigator', { locks: { request } });
      try {
        fireEvent.click(botonSalir);
        fireEvent.click(botonSalir);
        expect(salir).not.toHaveBeenCalled();
        expect(botonSalir).toBeDisabled();
        expect(request).toHaveBeenCalledOnce();
      } finally {
        await act(async () => { liberar(); await turno; });
        vi.unstubAllGlobals();
      }
    } else {
      fireEvent.click(botonSalir);
    }
    expect(loadReviewLog().map(entry => entry.grade)).toEqual([1]);
    if (caso === 'otra pestaña') {
      expect(salir).not.toHaveBeenCalled();
      expect(screen.getByRole('alert')).toHaveTextContent(/progreso ha cambiado/);
      expect(readOwned(pendingKey)).toBe('más reciente');
    } else if (caso === 'bloqueado') {
      expect(salir).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Salir sin guardar la posición' }));
      expect(salir).toHaveBeenCalledOnce();
      expect(readOwned(pendingKey)).toBeNull();
    } else {
      expect(salir).toHaveBeenCalledOnce();
      view.unmount();
      expect(planDesdeInicio(pool, 2, loadSrs(), 0).cards.map(c => c.prompt)).toEqual([siguiente]);
      render(<DailySession {...props} autoStart />);
      await screen.findByText('Recuerdo · 1 / 1');
      expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(siguiente);
      expect(loadReviewLog()).toHaveLength(1);
    }
  } finally {
    bloqueo.mockRestore();
  }
});

it.each([
  ['tema', () => setPreferredDeckId('tema38')],
  ['minutos', () => setDailyMinutes(10)],
  ['fecha', () => setExamDate('2027-01-15')],
] as const)('no cierra una tanda antigua si otra pestaña cambia %s antes de calificar', async (_, change) => {
  vi.mocked(loadRecallPoolForPlan).mockResolvedValue([card, { ...card, id: 'otra', prompt: 'Otra' }]);
  render(<DailySession {...props} autoStart />);
  await screen.findByText('Recuerdo · 1 / 2');
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  await screen.findByText('Recuerdo · 2 / 2');
  const pending = readOwned(pendingKey);
  const srs = readOwned(SRS_STORAGE_KEY);
  expect(pending).toBeTruthy();
  fireEvent.click(document.querySelector('#btn-reveal-recall')!);
  change();
  fireEvent.click(document.querySelector('#btn-grade-2')!);
  expect.soft(readOwned(pendingKey)).toBe(pending);
  expect.soft(readOwned(SRS_STORAGE_KEY)).toBe(srs);
  expect.soft(loadReviewLog()).toHaveLength(1);
  expect(screen.getByRole('alert')).toHaveTextContent(/preferencias han cambiado/i);
});

it('no inicia un plan desactualizado si otra pestaña cambia la duración en la portada', async () => {
  render(<DailySession {...props} />);
  await screen.findByText(/Empezar/i, { selector: '#btn-start-daily-session' });
  setDailyMinutes(10);
  fireEvent.click(document.querySelector('#btn-start-daily-session')!);
  expect(screen.getByRole('alert')).toHaveTextContent(/preferencias han cambiado/i);
  expect(readOwned(pendingKey)).toBeNull();
  expect(loadReviewLog()).toHaveLength(0);
});
