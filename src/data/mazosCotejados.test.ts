import { describe, expect, it } from 'vitest';
import { isCardRetenidaPorDerechos, retenidasPorDerechos, totalRetenidasPorDerechos } from './derechosFuentes';
import { OUT_OF_SYLLABUS_CARDS, REVIEWED_CARDS_IN_PENDING_DECKS, isCardOutOfSyllabus } from './recallCardReview';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { REVIEWED_RECALL_DECKS, getVisibleTotalCards, isCardVisible, loadRawRecallDeckCards, loadRecallDeckCards } from './recallRegistry';

// 08/11/2026 (feat/mazos-cotejados, docs/REVISION_MAZOS_COTEJADOS_2026-11-08.md): los mazos con todas sus fichas cotejadas una a una
// (o retiradas por fuera del epígrafe) pasan a «revisado» y salen de REVIEWED_CARDS_IN_PENDING_DECKS. Se abre CPEI-T21-OF-EF78C163.
const PROMOCIONADOS: Record<string, { total: number; visibles: number }> = {
  tema15: { total: 92, visibles: 92 },
  tema21: { total: 42, visibles: 42 },
  'tema21-lote02': { total: 73, visibles: 73 },
  'tema36-lote01': { total: 78, visibles: 56 },
  'tema36-lote02': { total: 80, visibles: 40 },
  'tema36-lote03': { total: 80, visibles: 40 },
  'tema36-lote04': { total: 78, visibles: 39 },
  'tema36-lote05': { total: 50, visibles: 25 },
  'tema36-lote06': { total: 55, visibles: 55 },
  'tema36-lote07': { total: 55, visibles: 55 },
  'tema36-lote08': { total: 55, visibles: 55 },
};

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('mazos cotejados que pasan a revisado (08/11/2026)', () => {
  it.each(Object.entries(PROMOCIONADOS))('%s: revisado, con motivo, sin lista de sueltas y con las mismas fichas visibles', async (id, { total, visibles }) => {
    expect(getDeckRevision(id)).toBe('revisado');
    expect(REVIEWED_DECKS[id]?.motivo).toMatch(new RegExp(`^${visibles} de ${total} fichas`));
    expect(REVIEWED_CARDS_IN_PENDING_DECKS[id]).toBeUndefined();
    const raw = await loadRawRecallDeckCards(id);
    expect(raw).toHaveLength(total);
    expect(raw.filter((c) => isCardOutOfSyllabus(c.id))).toHaveLength(total - visibles + ret(id));
    expect((OUT_OF_SYLLABUS_CARDS[id] ?? []).length).toBe(total - visibles);
    expect(await loadRecallDeckCards(id)).toHaveLength(visibles - ret(id));
    const publicado = REVIEWED_RECALL_DECKS.find((d) => d.id === id);
    if (visibles - ret(id) === 0) expect(publicado).toBeUndefined(); // mazo entero de una familia pendiente (T21, DGT)
    else {
      expect(publicado).toMatchObject({ count: visibles - ret(id) });
      expect(publicado?.parcial).toBeUndefined();
    }
  });

  it('EF78C163 se abre con el literal seguido de la pág. 143 del manual de la DGT', async () => {
    const c = (await loadRawRecallDeckCards('tema21-lote02')).find((x) => x.id === 'CPEI-T21-OF-EF78C163')!;
    expect(c.respuesta).toBe('Emisión de vapores muy inflamables, a baja presión, que aumenta la potencia del fuego');
    expect(c.fuente).toMatch(/manual_basico_rescate\.pdf#page=143$/);
    expect(isCardVisible('tema21-lote02', c.id)).toBe(!isCardRetenidaPorDerechos(c.id));
  });

  it('tema25-lote02 sigue pendiente y 5C738625 oculta; total visible 3.345 → 3.346', () => {
    expect(getDeckRevision('tema25-lote02')).toBe('pendiente');
    expect(REVIEWED_CARDS_IN_PENDING_DECKS['tema25-lote02']).toHaveLength(67);
    expect(REVIEWED_CARDS_IN_PENDING_DECKS['tema25-lote02']).not.toContain('CPEI-T25-OF-5C738625');
    expect(isCardVisible('tema25-lote02', 'CPEI-T25-OF-5C738625')).toBe(false);
    expect(Object.keys(REVIEWED_CARDS_IN_PENDING_DECKS)).toEqual(['tema25-lote02']);
    expect(getVisibleTotalCards()).toBe(4006 - totalRetenidasPorDerechos()); // #338: 4.006 − 556 retenidas = 3.450; + 203 del T17 lote 02 (feat/t17-primeros-auxilios, 08/11/2026); + 88 del T14 lote 02 (feat/t14-prioritarios, 08/11/2026); + 81 del T24 lote 02 (feat/t24-velutina, 08/11/2026); + 66 del T18 lote 02 (feat/t18-flashover, 08/11/2026); + 90 del T20 lote 02 (feat/t20-forestales, 08/11/2026); 3.346 + 80 del T8 lote 02 (feat/t8-fuego-lote02, 08/11/2026)
  });
});
