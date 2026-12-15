/** Regresión C1 (auditoría 26/10/2026): los mazos pendientes no viajan en el bundle de producción. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RECALL_DECKS } from '../src/data/recallRegistry';
import { deckModulesFromRegistry, dropSupuestosFrom, partialDeckModules, partialStubFor, pendingDeckModules, stubFor, supuestosDelIndice, supuestosNoDistribuibles } from './excluir-mazos-pendientes';
import { SUPUESTOS } from '../src/data/supuestos/supuestosData';
import { SUPUESTOS_INDEX } from '../src/data/supuestos/supuestosRegistry';
import { REVIEWED_CARDS_IN_PENDING_DECKS } from '../src/data/recallCardReview';

const registry = readFileSync(new URL('../src/data/recallRegistry.ts', import.meta.url), 'utf8');

describe('excluir mazos pendientes del build', () => {
  it('reconoce todas las entradas del registro', () => {
    const parsed = deckModulesFromRegistry(registry).map((d) => d.deckId).sort();
    expect(parsed).toEqual(RECALL_DECKS.map((d) => d.id).sort());
  });
  it('marca como excluibles exactamente los mazos pendientes', () => {
    const pending = pendingDeckModules(registry);
    const expected = RECALL_DECKS.filter((d) => d.revision !== 'revisado');
    expect(pending.size).toBe(expected.length);
    expect(expected.reduce((n, d) => n + d.count, 0)).toBe(68); // 965 − 47 de tema25 (feat/t25-adr) − 28 de tema5 (feat/t5-rri), revisados el 02/11/2026; − 84 de tema9 (feat/t9-ocultas, 08/11/2026) = 806; − 738 de tema15, tema21, tema21-lote02 y tema36-lote01 a 08 (feat/mazos-cotejados, 08/11/2026): solo queda tema25-lote02
    expect([...pending].some((m) => /^tema40Recall$/.test(m))).toBe(false);
  });
  it('el stub conserva las exportaciones sin ninguna ficha', () => {
    const src = readFileSync(new URL('../src/data/tema29Recall.ts', import.meta.url), 'utf8');
    const stub = stubFor(src);
    expect(stub).toMatch(/export const TEMA29_RECALL_CARDS = \[\];/);
    expect(stub).not.toMatch(/CPEI-T29/);
  });
  it('de un mazo pendiente con fichas revisadas sueltas, el stub lleva solo esas', () => {
    // Desde el 08/11/2026 (feat/mazos-cotejados) el único mazo pendiente con sueltas es tema25-lote02 (antes se probaba con tema36-lote01).
    const keep = REVIEWED_CARDS_IN_PENDING_DECKS['tema25-lote02'];
    expect(partialDeckModules(registry).get('tema25Lote02Recall')).toEqual(keep);
    const src = readFileSync(new URL('../src/data/tema25Lote02Recall.ts', import.meta.url), 'utf8');
    const stub = partialStubFor(src, keep);
    const m = /export const TEMA25_LOTE02_RECALL_CARDS = (\[.*\]);/.exec(stub);
    const ids = (JSON.parse(m![1]) as { id: string }[]).map((c) => c.id);
    expect(ids.sort()).toEqual([...keep].sort());
    // Ficha no revisada del lote 02 (5C738625, errata «-0-0-» del BOE pendiente de decisión): no va en el stub.
    expect(stub).not.toMatch(/CPEI-T25-OF-5C738625/);
  });
  it('los mazos promocionados el 08/11/2026 viajan completos (ni stub ni stub parcial)', () => {
    const pending = pendingDeckModules(registry);
    const partial = partialDeckModules(registry);
    for (const m of ['tema15Recall', 'tema21Recall', 'tema21Lote02Recall', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `tema36Lote0${n}Recall`)]) {
      expect(pending.has(m), m).toBe(false);
      expect(partial.has(m), m).toBe(false);
    }
    expect([...pending]).toEqual(['tema25Lote02Recall']);
  });

  describe('supuestos prácticos sin procedencia acreditada (PR #338, revisión de Codex del 14/12)', () => {
    const supuestosRegistry = readFileSync(new URL('../src/data/supuestos/supuestosRegistry.ts', import.meta.url), 'utf8');
    const dataSrc = readFileSync(new URL('../src/data/supuestos/supuestosData.ts', import.meta.url), 'utf8');
    const lote2Src = readFileSync(new URL('../src/data/supuestos/supuestosLote2.ts', import.meta.url), 'utf8');

    it('lee del índice los mismos 10 supuestos y los marca todos como no distribuibles', () => {
      expect(supuestosDelIndice(supuestosRegistry).sort()).toEqual(SUPUESTOS_INDEX.map((s) => s.id).sort());
      expect(supuestosNoDistribuibles(supuestosRegistry).size).toBe(10);
    });
    it('quita de los módulos de datos todos los supuestos pendientes y deja un módulo válido', () => {
      const fuera = supuestosNoDistribuibles(supuestosRegistry);
      for (const src of [dataSrc, lote2Src]) {
        const { code, removed } = dropSupuestosFrom(src, fuera);
        expect(removed.length).toBeGreaterThan(0);
        for (const id of removed) expect(code).not.toContain(id);
        // Ningún enunciado de caso ni de pregunta de un supuesto pendiente queda en el código.
        for (const s of SUPUESTOS) { expect(code).not.toContain(s.enunciado); for (const p of s.preguntas) expect(code).not.toContain(p.enunciado); }
        expect(code).toMatch(/export const SUPUESTOS(_LOTE[12])?\b/);
      }
      expect(dropSupuestosFrom(dataSrc, fuera).removed.length + dropSupuestosFrom(lote2Src, fuera).removed.length).toBe(10);
    });
    it('quita también las entradas del índice (títulos) y deja el índice como un array vacío válido', () => {
      const { code, removed } = dropSupuestosFrom(supuestosRegistry, supuestosNoDistribuibles(supuestosRegistry));
      expect(removed.length).toBe(10);
      for (const s of SUPUESTOS_INDEX) expect(code).not.toContain(s.titulo);
      expect(code).toMatch(/const RAW_INDEX[^=]*= \[\s*\];/);
    });
    it('es reversible: sin supuestos que quitar el código no cambia, y solo se quitan los indicados', () => {
      expect(dropSupuestosFrom(dataSrc, new Set())).toEqual({ code: dataSrc, removed: [] });
      const uno = dropSupuestosFrom(dataSrc, new Set(['supuesto-t33-agua-01']));
      expect(uno.removed).toEqual(['supuesto-t33-agua-01']);
      expect(uno.code).toContain('supuesto-t21-ve-01');
      expect(uno.code).not.toContain('supuesto-t33-agua-01');
    });
  });
});
