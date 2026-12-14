import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA21_LOTE02_RECALL_CARDS, TEMA21_LOTE02_RECALL_META } from './tema21Lote02Recall';
import { getRecallDeck, loadRawRecallDeckCards, loadRecallDeckCards } from './recallRegistry';

const fichasJson = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema21/tema21_lote02_fichas.json'), 'utf-8')) as {
  tema: number;
  estado: string;
  entran_tras_filtro: number;
  pct_errores_muestra: number;
  muestra_revisada: Array<{ id: string; veredicto: string }>;
  fichas: Array<{ id: string; concepto: string; respuesta: string; fuente: string }>;
};

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('tema 21 · fase 2 (texto oficial consolidado)', () => {
  it('carga exactamente las fichas del JSON de calidad', () => {
    expect(TEMA21_LOTE02_RECALL_META).toMatchObject({ tema: 21, count: 73 });
    expect(fichasJson).toMatchObject({ tema: 21, estado: 'cargado', entran_tras_filtro: 73 });
    expect(TEMA21_LOTE02_RECALL_CARDS.map((c) => [c.id, c.concepto, c.respuesta, c.fuente])).toEqual(
      fichasJson.fichas.map((c) => [c.id, c.concepto, c.respuesta, c.fuente]),
    );
  });

  it('muestra revisada a mano de al menos 20 fichas con un 5 % de errores como mucho', () => {
    expect(fichasJson.muestra_revisada.length).toBeGreaterThanOrEqual(Math.min(20, TEMA21_LOTE02_RECALL_CARDS.length));
    expect(fichasJson.pct_errores_muestra).toBeLessThanOrEqual(5);
    const ids = new Set(TEMA21_LOTE02_RECALL_CARDS.map((c) => c.id));
    expect(fichasJson.muestra_revisada.every((r) => ids.has(r.id))).toBe(true);
  });

  it('cada ficha cita norma, artículo y enlace oficial; sin duplicados ni respuesta en la pregunta', () => {
    expect(TEMA21_LOTE02_RECALL_CARDS.every((c) => /Manual\ básico\ de\ rescate\ en\ accidentes\ de\ tráfico/.test(c.fuente) && /https:\/\/([a-z]+\.)?(boe\.es|doe\.juntaex\.es|juntaex\.es|codigotecnico\.org|unocha\.org|dgt\.es|insst\.es|dip-badajoz\.es|miteco\.gob\.es|eur-lex\.europa\.eu|itu\.int)/.test(c.fuente))).toBe(true);
    expect(TEMA21_LOTE02_RECALL_CARDS.every((c) => c.id.startsWith('CPEI-T21-OF-') && c.concepto.includes('?'))).toBe(true);
    expect(new Set(TEMA21_LOTE02_RECALL_CARDS.map((c) => c.id)).size).toBe(TEMA21_LOTE02_RECALL_CARDS.length);
    expect(new Set(TEMA21_LOTE02_RECALL_CARDS.map((c) => c.concepto)).size).toBe(TEMA21_LOTE02_RECALL_CARDS.length);
    expect(TEMA21_LOTE02_RECALL_CARDS.some((c) => c.concepto.toLowerCase().includes(c.respuesta.toLowerCase()))).toBe(false);
  });

  it('se registra como mazo bajo demanda', async () => {
    expect(getRecallDeck('tema21-lote02').count).toBe(73);
    // 72 de 73 visibles desde el 02/11/2026 (feat/t21-dgt); EF78C163 se abre el 08/11/2026 (feat/mazos-cotejados) con la respuesta
    // recortada al literal seguido de la pág. 143 y el mazo pasa a «revisado»: 73 de 73.
    const visibles = await loadRecallDeckCards('tema21-lote02');
    expect(visibles).toHaveLength(73 - ret('tema21-lote02'));
    expect((await loadRawRecallDeckCards('tema21-lote02')).find((c) => c.id === 'CPEI-T21-OF-EF78C163')?.respuesta).toBe(
      'Emisión de vapores muy inflamables, a baja presión, que aumenta la potencia del fuego',
    );
  });
});
