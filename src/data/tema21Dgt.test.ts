import { describe, expect, it } from 'vitest';
import { isCardRetenidaPorDerechos, retenidasPorDerechos } from './derechosFuentes';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { REVIEWED_CARDS_IN_PENDING_DECKS } from './recallCardReview';
import { getDeckRevision } from './recallReview';
import { getRecallTopic, getVisibleTopic, isCardVisible, loadRawRecallDeckCards } from './recallRegistry';

const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t21-dgt.json'), 'utf8')) as {
  mazos: Record<'tema21' | 'tema21-lote02', { id: string; ok: boolean }[]>;
};

// T21 (02/11/2026, feat/t21-dgt): manual de rescate de la DGT aceptado como fuente oficial; solo se abren las fichas
// cuya respuesta está entera y seguida en la página citada del PDF de dgt.es (scripts/verificar-t21-dgt.py).
// 08/11/2026 (feat/mazos-cotejados): EF78C163 pasa a literal y los dos mazos, 115 de 115, pasan a «revisado».
// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('T21 · Manual básico de rescate (DGT): solo las fichas literales', () => {
  it('el cotejo da por literales todas las fichas y los dos mazos están revisados', async () => {
    for (const mazo of ['tema21', 'tema21-lote02'] as const) {
      expect(verificacion.mazos[mazo].every((f) => f.ok)).toBe(true);
      expect(getDeckRevision(mazo)).toBe('revisado');
      expect(REVIEWED_CARDS_IN_PENDING_DECKS[mazo]).toBeUndefined();
      const ids = (await loadRawRecallDeckCards(mazo)).map((c) => c.id).sort();
      expect(verificacion.mazos[mazo].map((f) => f.id).sort()).toEqual(ids);
      expect(ids.every((id) => isCardVisible(mazo, id) === !isCardRetenidaPorDerechos(id))).toBe(true);
    }
    expect(verificacion.mazos['tema21']).toHaveLength(42);
    expect(verificacion.mazos['tema21-lote02']).toHaveLength(73);
  });

  it('el T21 se ve entero: 115 de 115', () => {
    expect(getRecallTopic('tema21')).toBeDefined();
    expect(getVisibleTopic('tema21')?.count ?? 0).toBe(115 - ret('tema21') - ret('tema21-lote02'));
  });
});
