// @vitest-environment jsdom
// Lo marcado sin conexión en el esquema se reenvía al volver la red, sin tener que abrir «Estudiar».
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import '../test/setup';

const { flushConceptEvents } = vi.hoisted(() => ({ flushConceptEvents: vi.fn() }));
vi.mock('./conceptEngine', () => ({ flushConceptEvents }));
vi.mock('./supabase', () => ({ supabase: null }));
import { useRemoteConceptProgress } from './useRemoteConceptProgress';

const COLA = 'bomberopro:concept-events:v1';
beforeEach(() => { window.localStorage.clear(); flushConceptEvents.mockReset().mockResolvedValue(0); });

it('reenvía al recuperar la conexión si hay algo pendiente', async () => {
  renderHook(() => useRemoteConceptProgress('u1', true));
  window.dispatchEvent(new Event('online'));
  await new Promise((r) => setTimeout(r, 20));
  expect(flushConceptEvents).not.toHaveBeenCalled();
  window.localStorage.setItem(COLA, '[{"userId":"u1"}]');
  window.dispatchEvent(new Event('online'));
  await waitFor(() => expect(flushConceptEvents).toHaveBeenCalledWith('u1'));
});

it('reenvía al abrir la app y no actúa si la pantalla de estudio ya se ocupa', async () => {
  window.localStorage.setItem(COLA, '[{"userId":"u1"}]');
  const { unmount } = renderHook(() => useRemoteConceptProgress('u1', false));
  await new Promise((r) => setTimeout(r, 20));
  expect(flushConceptEvents).not.toHaveBeenCalled();
  unmount();
  renderHook(() => useRemoteConceptProgress('u1', true));
  await waitFor(() => expect(flushConceptEvents).toHaveBeenCalledTimes(1));
});
