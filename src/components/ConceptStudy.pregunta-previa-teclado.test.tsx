// @vitest-environment jsdom
// Ficha nueva con pregunta previa y atajos de teclado (hilo «Mejorar la memorización del alumno», 26/12/2026).
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '../test/setup';
const mocks = vi.hoisted(() => ({ session: vi.fn(), event: vi.fn(), step: vi.fn() }));
vi.mock('../lib/conceptEngine', () => ({
  ALL_TOPICS: null, STATE_LABELS: {}, flushConceptEvents: async () => 0,
  pendingConceptEvents: () => 0, rejectedConceptEvents: () => 0,
  supportsCrossTabCoordination: () => true, loadConceptProgress: async () => null,
  loadConceptSession: mocks.session, recordConceptEvent: mocks.event,
  loadStepQuestion: mocks.step, loadCalibration: async () => null,
  calibrationMessage: () => null,
  isConceptAnswerFeedback: (x: { correct?: boolean } | null) => typeof x?.correct === 'boolean',
}));
vi.mock('../lib/studySession', () => ({ startStudySession: async () => {}, finishStudySession: async () => {} }));
vi.mock('../lib/streak', () => ({ useStudyStreak: () => null }));
vi.mock('./SessionCelebration', () => ({ default: () => <p>FIN DE SESION</p> }));
import ConceptStudy from './ConceptStudy';

const ficha = { pos: 1, concept_id: 'C-1', formato: 'ficha', motivo: 'NUEVO', question_id: null, concept_pregunta: '¿Dato ficticio?', concept_respuesta: 'Respuesta ficticia', fuente: 'Fuente' };
const test = { pos: 2, concept_id: 'C-1', formato: 'test', motivo: 'NUEVO_RECUPERACION', question_id: 77, question: 'Pregunta ficticia', options: ['Uno', 'Dos', 'Tres'], fuente: 'Fuente' };
const recuerdo = { pos: 3, concept_id: 'C-2', formato: 'recuerdo', motivo: 'REPASO_VENCIDO', question_id: null, concept_pregunta: 'Recuerda esto', concept_respuesta: 'Esto', fuente: 'Fuente' };

beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0.999); // barajar sin cambiar el orden
  mocks.session.mockReset().mockResolvedValue([ficha, test, recuerdo]);
  mocks.event.mockReset().mockImplementation(async (_u: string, ev: { p_kind: string }) => (
    ev.p_kind === 'test'
      ? { saved: true, data: { correct: true, correct_answer: 'Dos', explanation: null, concept_respuesta: 'Respuesta ficticia' }, pending: 0, rejected: 0 }
      : { saved: true, pending: 0, rejected: 0 }));
  mocks.step.mockReset().mockResolvedValue(null);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const tecla = (key: string) => fireEvent.keyDown(window, { key });

it('la ficha nueva pregunta antes de enseñar la respuesta y no guarda nada hasta «Entendido»', async () => {
  const user = userEvent.setup();
  render(<ConceptStudy userId="u" onExit={() => {}} />);
  await user.click(screen.getByRole('button', { name: 'Empezar' }));
  expect(await screen.findByText('¿Dato ficticio?')).toBeInTheDocument();
  expect(screen.queryByText('Respuesta ficticia')).toBeNull();
  expect(screen.getByTestId('pregunta-previa')).toHaveTextContent('No cuenta como error');
  await user.click(screen.getByRole('button', { name: 'Ver respuesta' }));
  expect(screen.getByText('Respuesta ficticia')).toBeInTheDocument();
  expect(mocks.event).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Entendido' }));
  expect(mocks.event).toHaveBeenCalledTimes(1);
  expect(mocks.event.mock.calls[0][1]).toMatchObject({ p_kind: 'ficha', p_concept_id: 'C-1' });
  expect(await screen.findByText('Pregunta ficticia')).toBeInTheDocument();
});

it('la confianza envía la respuesta en un solo paso, con la opción y la confianza elegidas', async () => {
  mocks.session.mockResolvedValue([test]);
  const user = userEvent.setup();
  render(<ConceptStudy userId="u" onExit={() => {}} />);
  await user.click(screen.getByRole('button', { name: 'Empezar' }));
  expect(screen.queryByRole('button', { name: 'Me la juego' })).toBeNull();
  await user.click(await screen.findByRole('radio', { name: 'Tres' }));
  await user.click(screen.getByRole('button', { name: 'Me la juego' }));
  await screen.findByText('Correcto');
  expect(mocks.event).toHaveBeenCalledTimes(1);
  expect(mocks.event.mock.calls[0][1]).toMatchObject({ p_kind: 'test', p_question_id: 77, p_selected_option: 'Tres', p_confidence: 'baja' });
});

it('se puede hacer toda la sesión con el teclado: Intro, letras y números', async () => {
  const user = userEvent.setup();
  render(<ConceptStudy userId="u" onExit={() => {}} />);
  await user.click(screen.getByRole('button', { name: 'Empezar' }));
  await screen.findByText('¿Dato ficticio?');
  // El foco no está en un botón: Intro actúa sobre el botón principal.
  (document.activeElement as HTMLElement | null)?.blur();
  tecla('Enter');
  expect(await screen.findByText('Respuesta ficticia')).toBeInTheDocument();
  tecla('Enter');
  await screen.findByText('Pregunta ficticia');
  tecla('1'); // sin opción elegida, la confianza no envía nada
  expect(mocks.event).toHaveBeenCalledTimes(1);
  tecla('b');
  expect(screen.getByRole('radio', { name: 'Dos' })).toHaveAttribute('aria-checked', 'true');
  tecla('1');
  await screen.findByText('Correcto');
  expect(mocks.event.mock.calls[1][1]).toMatchObject({ p_kind: 'test', p_selected_option: 'Dos', p_confidence: 'alta' });
  tecla('Enter');
  await screen.findByText('Recuerda esto');
  tecla(' ');
  await screen.findByText('Esto');
  tecla('3');
  await waitFor(() => expect(mocks.event).toHaveBeenCalledTimes(3));
  expect(mocks.event.mock.calls[2][1]).toMatchObject({ p_kind: 'recuerdo', p_self_grade: 'si' });
  expect(await screen.findByText('FIN DE SESION')).toBeInTheDocument();
});

it('con una ventana modal abierta el teclado no responde la pregunta', async () => {
  mocks.session.mockResolvedValue([test]);
  const user = userEvent.setup();
  render(<ConceptStudy userId="u" onExit={() => {}} />);
  await user.click(screen.getByRole('button', { name: 'Empezar' }));
  await screen.findByText('Pregunta ficticia');
  const modal = document.createElement('div');
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
  document.body.appendChild(modal);
  tecla('a'); tecla('1');
  expect(screen.getByRole('radio', { name: 'Uno' })).toHaveAttribute('aria-checked', 'false');
  expect(mocks.event).not.toHaveBeenCalled();
  modal.remove();
});

it('muestra la ayuda de teclado (visible solo con puntero de precisión)', async () => {
  const user = userEvent.setup();
  render(<ConceptStudy userId="u" onExit={() => {}} />);
  await user.click(screen.getByRole('button', { name: 'Empezar' }));
  const ayuda = await screen.findByTestId('ayuda-teclado');
  expect(ayuda).toHaveTextContent('Intro');
  expect(ayuda.className).toContain('hidden');
  expect(ayuda.className).toContain('pointer-fine:block');
});
