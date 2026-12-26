// @vitest-environment jsdom
// Atajos de teclado en «Practicar preguntas» (hilo «Mejorar la memorización del alumno», 26/12/2026).
import '../test/setup';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { INITIAL_MICROCONCEPTS, INITIAL_QUESTIONS } from '../data/initialData';
import TrainScreen from './TrainScreen';

it('A/B/C eligen, 1/2/3 corrigen con la seguridad de izquierda a derecha e Intro pasa a la siguiente', async () => {
  const question = INITIAL_QUESTIONS[0];
  const onAnswer = vi.fn(() => ({ feedbackTitle: 'Respuesta registrada', feedbackMessage: 'ok', feedbackType: 'correct_strong' as const, updatedState: null }));
  const onNextQuestion = vi.fn();
  render(
    <TrainScreen question={question} selectionReason="Repaso" microconcepts={INITIAL_MICROCONCEPTS} memoryStates={{}}
      sessionCurrent={1} sessionTotal={10} onAnswer={onAnswer} onNextQuestion={onNextQuestion} onNavigateHome={vi.fn()} />,
  );
  fireEvent.keyDown(window, { key: '2' }); // sin opción elegida no corrige
  expect(onAnswer).not.toHaveBeenCalled();
  fireEvent.keyDown(window, { key: 'b' });
  expect(screen.getByRole('button', { name: question.options![1] })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.keyDown(window, { key: '1' });
  await waitFor(() => expect(onAnswer).toHaveBeenCalled());
  expect(onAnswer).toHaveBeenCalledWith(question.id, question.microconcept_id, question.options![1], 'baja', expect.any(Number), 0, question.options![1] === question.correct_answer);
  await screen.findByText('Respuesta registrada');
  fireEvent.keyDown(window, { key: 'a' }); // ya corregida: no cambia la respuesta
  expect(document.querySelector('#train-option-1')).toHaveAttribute('aria-pressed', 'true');
  fireEvent.keyDown(window, { key: 'Enter' });
  expect(onNextQuestion).toHaveBeenCalledOnce();
  expect(screen.queryByTestId('ayuda-teclado')).toBeNull(); // la ayuda va con la fila de seguridad
});
