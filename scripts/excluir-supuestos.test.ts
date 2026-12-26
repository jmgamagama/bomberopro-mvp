import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getDeckRevision } from '../src/data/recallReview';
import { SUPUESTOS_INDEX } from '../src/data/supuestos/supuestosRegistry';
import { findPendingSupuestoLeaks } from './auditar-bundle-pendiente-lib';
import { dropSupuestosFrom, supuestosNoDistribuibles } from './excluir-mazos-pendientes';

const leer = (f: string) => readFileSync(resolve(__dirname, '../src/data/supuestos', f), 'utf8');

describe('supuestos sin revisar fuera del artefacto', () => {
  const fuera = supuestosNoDistribuibles(leer('supuestosRegistry.ts'));

  it('marca exactamente los no revisados', () => {
    const esperados = SUPUESTOS_INDEX.filter((s) => getDeckRevision(s.id) !== 'revisado').map((s) => s.id);
    expect([...fuera].sort()).toEqual(esperados.sort());
    // Desde la validación de José Manuel (23/12/2026) los 10 supuestos están revisados: no queda ninguno fuera.
    expect(fuera.size).toBe(SUPUESTOS_INDEX.filter((s) => s.revision !== 'revisado').length);
  });

  it('quita cada supuesto pendiente del índice y de sus datos', () => {
    const quitados = ['supuestosRegistry.ts', 'supuestosData.ts', 'supuestosLote2.ts']
      .map((f) => dropSupuestosFrom(leer(f), fuera));
    for (const { code } of quitados) for (const id of fuera) expect(code).not.toContain(`id: '${id}'`);
    expect(new Set(quitados.slice(1).flatMap((q) => q.removed))).toEqual(fuera);
    expect(quitados[0].removed.sort()).toEqual([...fuera].sort());
  });

  it('el auditor detecta una fuga', () => {
    const s = { id: 'x', titulo: 'Un título suficientemente largo para ser distintivo', enunciado: '', preguntas: [] };
    expect(findPendingSupuestoLeaks([s], [{ path: 'dist/a.js', content: `"${s.titulo}"` }])).toHaveLength(1);
    expect(findPendingSupuestoLeaks([s], [{ path: 'dist/a.js', content: 'nada' }])).toHaveLength(0);
  });
});
