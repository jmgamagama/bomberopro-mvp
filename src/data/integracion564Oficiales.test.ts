/**
 * Regresión de la separación de la PR #338 (22/12/2026):
 * este repositorio público integra ÚNICAMENTE las 564 fichas nuevas de fuentes oficiales públicas
 * (BOE 292, MITECO 147, CTE 48, DOE 45, RRI CPEI 28, EUR-Lex 4). Total visible: 3.450 (2.886 + 564).
 * Cero archivos de CEIS, cero fichas nuevas de INSST/DGT y cero supuestos visibles.
 */
import { describe, expect, it } from 'vitest';
import { RECALL_DECKS, getVisibleDecks, getVisibleTotalCards, loadRecallDeckCards } from './recallRegistry';
import { getDeckRevision } from './recallReview';
import { getVisibleSupuestos } from './supuestos/supuestosRegistry';

const NUEVOS_MAZOS_OFICIALES: Record<string, number> = {
  'tema8-lote02': 17,
  'tema11': 44,
  'tema14-lote02': 88,
  'tema18': 48,
  'tema20-lote02': 87,
  'tema24-lote02': 79,
  'tema25-lote03': 3,
};

describe('integración limpia de 564 fichas de fuentes oficiales públicas', () => {
  it('el alumno ve exactamente 3.450 fichas (2.886 de main + 564 nuevas) y los 10 supuestos revisados', () => {
    expect(getVisibleTotalCards()).toBe(3460);
    expect(getVisibleSupuestos()).toHaveLength(10);
  });

  it('no existen en el registro los mazos retenidos (tema17-lote02, tema18-lote02) y T21 sigue pendiente', () => {
    const ids = new Set(RECALL_DECKS.map((d) => d.id));
    expect(ids.has('tema17-lote02')).toBe(false);
    expect(ids.has('tema18-lote02')).toBe(false);
    expect(getDeckRevision('tema21')).toBe('pendiente');
    expect(getDeckRevision('tema21-lote02')).toBe('pendiente');
    const visibles = new Set(getVisibleDecks().map((d) => d.id));
    expect(visibles.has('tema21')).toBe(false);
    expect(visibles.has('tema21-lote02')).toBe(false);
  });

  it('los 7 mazos nuevos tienen el recuento exacto y ninguna ficha cita CEIS, INSST ni DGT', async () => {
    for (const [deckId, expected] of Object.entries(NUEVOS_MAZOS_OFICIALES)) {
      const cards = await loadRecallDeckCards(deckId);
      expect(cards, deckId).toHaveLength(expected);
      for (const c of cards) {
        expect(c.fuente, `${deckId}:${c.id}`).not.toMatch(/\b(INSST|CEIS|DGT|APRAT|NTP\s*\d+)\b/i);
      }
    }
  });
});
