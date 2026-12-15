/**
 * Reversibilidad: cuando José acredite la procedencia de un supuesto (derechosFuentes.ts), el plugin deja de quitarlo
 * del build. Se simula con un estado de procedencia distinto; el archivo real no se toca.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/data/derechosFuentes', async (importOriginal) => {
  const original = await importOriginal<typeof import('../src/data/derechosFuentes')>();
  return { ...original, isSupuestoProcedenciaPendiente: (id: string) => id !== 'supuesto-t33-agua-01' && original.isSupuestoProcedenciaPendiente(id) };
});

describe('supuesto con procedencia acreditada', () => {
  it('deja de estar entre los no distribuibles, pero solo si además está revisado', async () => {
    const { supuestosNoDistribuibles } = await import('./excluir-mazos-pendientes');
    const registry = readFileSync(new URL('../src/data/supuestos/supuestosRegistry.ts', import.meta.url), 'utf8');
    const fuera = supuestosNoDistribuibles(registry);
    expect(fuera.has('supuesto-t33-agua-01')).toBe(false);
    expect(fuera.size).toBe(9);
  });
});
