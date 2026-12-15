import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isCardRetenidaPorDerechos } from './derechosFuentes';
import { TEMA21_RECALL_CARDS, TEMA21_RECALL_META } from './tema21Recall';
import { getRecallDeck, loadRecallDeckCards } from './recallRegistry';

const fichasJson = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema21/tema21_fichas.json'), 'utf-8')) as {
  tema: number;
  estado: string;
  entran_tras_filtro: number;
  pct_errores_muestra: number;
  muestra_revisada: Array<{ id: string; veredicto: string }>;
  fichas: Array<{ id: string; concepto: string; respuesta: string; fuente: string }>;
};

describe('tema 21 · fase 2 (texto oficial consolidado)', () => {
  it('carga exactamente las fichas del JSON de calidad', () => {
    expect(TEMA21_RECALL_META).toMatchObject({ tema: 21, count: 42 });
    expect(fichasJson).toMatchObject({ tema: 21, estado: 'cargado', entran_tras_filtro: 42 });
    expect(TEMA21_RECALL_CARDS.map((c) => [c.id, c.concepto, c.respuesta, c.fuente])).toEqual(
      fichasJson.fichas.map((c) => [c.id, c.concepto, c.respuesta, c.fuente]),
    );
  });

  it('muestra revisada a mano de al menos 20 fichas con un 5 % de errores como mucho', () => {
    expect(fichasJson.muestra_revisada.length).toBeGreaterThanOrEqual(20);
    expect(fichasJson.pct_errores_muestra).toBeLessThanOrEqual(5);
    const ids = new Set(TEMA21_RECALL_CARDS.map((c) => c.id));
    expect(fichasJson.muestra_revisada.every((r) => ids.has(r.id))).toBe(true);
  });

  it('cada ficha cita norma, artículo y enlace oficial; sin duplicados ni respuesta en la pregunta', () => {
    expect(TEMA21_RECALL_CARDS.every((c) => /Manual\ básico\ de\ rescate\ en\ accidentes\ de\ tráfico/.test(c.fuente) && /https:\/\/www\.(boe\.es|doe\.juntaex\.es|juntaex\.es|codigotecnico\.org|unocha\.org|dgt\.es|insst\.es|dip-badajoz\.es|miteco\.gob\.es)/.test(c.fuente))).toBe(true);
    expect(TEMA21_RECALL_CARDS.every((c) => c.id.startsWith('CPEI-T21-OF-') && c.concepto.includes('?'))).toBe(true);
    expect(new Set(TEMA21_RECALL_CARDS.map((c) => c.id)).size).toBe(TEMA21_RECALL_CARDS.length);
    expect(new Set(TEMA21_RECALL_CARDS.map((c) => c.concepto)).size).toBe(TEMA21_RECALL_CARDS.length);
    expect(TEMA21_RECALL_CARDS.some((c) => c.concepto.toLowerCase().includes(c.respuesta.toLowerCase()))).toBe(false);
  });

  it('se registra como mazo bajo demanda', async () => {
    expect(getRecallDeck('tema21').count).toBe(42);
    // 42 de 42 visibles desde el 02/11/2026 (feat/t21-dgt): manual de la DGT aceptado, todas literales en la página citada.
    expect(await loadRecallDeckCards('tema21')).toEqual(TEMA21_RECALL_CARDS.filter((c) => !isCardRetenidaPorDerechos(c.id)));
  });
});
