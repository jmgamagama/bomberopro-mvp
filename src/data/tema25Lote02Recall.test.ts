import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEMA25_LOTE02_RECALL_CARDS, TEMA25_LOTE02_RECALL_META } from './tema25Lote02Recall';
import { getRecallDeck, loadRecallDeckCards } from './recallRegistry';

const fichasJson = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema25/tema25_lote02_fichas.json'), 'utf-8')) as {
  tema: number;
  estado: string;
  entran_tras_filtro: number;
  pct_errores_muestra: number;
  muestra_revisada: Array<{ id: string; veredicto: string }>;
  fichas: Array<{ id: string; concepto: string; respuesta: string; fuente: string }>;
};

describe('tema 25 · lote 2 · fase 2 (texto oficial consolidado)', () => {
  it('carga exactamente las fichas del JSON de calidad', () => {
    expect(TEMA25_LOTE02_RECALL_META).toMatchObject({ tema: 25, count: 68 });
    expect(fichasJson).toMatchObject({ tema: 25, estado: 'cargado', entran_tras_filtro: 68 });
    expect(TEMA25_LOTE02_RECALL_CARDS.map((c) => [c.id, c.concepto, c.respuesta, c.fuente])).toEqual(
      fichasJson.fichas.map((c) => [c.id, c.concepto, c.respuesta, c.fuente]),
    );
  });

  it('muestra revisada a mano de al menos 20 fichas con un 5 % de errores como mucho', () => {
    expect(fichasJson.muestra_revisada.length).toBeGreaterThanOrEqual(Math.min(20, TEMA25_LOTE02_RECALL_CARDS.length));
    expect(fichasJson.pct_errores_muestra).toBeLessThanOrEqual(5);
    const ids = new Set(TEMA25_LOTE02_RECALL_CARDS.map((c) => c.id));
    expect(fichasJson.muestra_revisada.every((r) => ids.has(r.id))).toBe(true);
  });

  it('cada ficha cita norma, artículo y enlace oficial; sin duplicados ni respuesta en la pregunta', () => {
    expect(TEMA25_LOTE02_RECALL_CARDS.every((c) => /BOE\-A\-2025\-77/.test(c.fuente) && /https:\/\/([a-z]+\.)?(boe\.es|doe\.juntaex\.es|juntaex\.es|codigotecnico\.org|unocha\.org|dgt\.es|insst\.es|dip-badajoz\.es|miteco\.gob\.es|eur-lex\.europa\.eu|itu\.int)/.test(c.fuente))).toBe(true);
    expect(TEMA25_LOTE02_RECALL_CARDS.every((c) => c.id.startsWith('CPEI-T25-OF-') && c.concepto.includes('?'))).toBe(true);
    expect(new Set(TEMA25_LOTE02_RECALL_CARDS.map((c) => c.id)).size).toBe(TEMA25_LOTE02_RECALL_CARDS.length);
    expect(new Set(TEMA25_LOTE02_RECALL_CARDS.map((c) => c.concepto)).size).toBe(TEMA25_LOTE02_RECALL_CARDS.length);
    expect(TEMA25_LOTE02_RECALL_CARDS.some((c) => c.concepto.toLowerCase().includes(c.respuesta.toLowerCase()))).toBe(false);
  });

  it('se registra como mazo bajo demanda', async () => {
    expect(getRecallDeck('tema25-lote02').count).toBe(68);
    // 62 de 68 visibles desde el 02/11/2026 (feat/t25-adr); 67 desde el 08/11/2026 (feat/t25-ocultas): sigue oculta
    // 5C738625 (docs/REVISION_T25_OCULTAS_2026-11-08.md).
    const visibles = await loadRecallDeckCards('tema25-lote02');
    expect(visibles).toHaveLength(67);
    expect(visibles.some((c) => c.id === 'CPEI-T25-OF-5C738625')).toBe(false);
    for (const id of ['CPEI-T25-OF-93364B71', 'CPEI-T25-OF-DAAE33DD', 'CPEI-T25-OF-FF2DDF29', 'CPEI-T25-OF-0F41B664', 'CPEI-T25-OF-AE853C67']) {
      expect(visibles.some((c) => c.id === id)).toBe(true);
    }
  });
});
