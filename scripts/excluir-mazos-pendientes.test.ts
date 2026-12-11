/** Regresión C1 (auditoría 26/10/2026): los mazos pendientes no viajan en el bundle de producción. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RECALL_DECKS } from '../src/data/recallRegistry';
import { deckModulesFromRegistry, partialDeckModules, partialStubFor, pendingDeckModules, stubFor } from './excluir-mazos-pendientes';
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
});
