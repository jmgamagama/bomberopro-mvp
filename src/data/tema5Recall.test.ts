import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEMA5_RECALL_CARDS, TEMA5_RECALL_META } from './tema5Recall';
import { getRecallDeck, getTemasEnPreparacion, loadRecallDeckCards } from './recallRegistry';
import { getDeckRevision } from './recallReview';
import { avisoRevisionTema } from './avisosRevisionTema';

const fichasJson = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema05/tema05_fichas.json'), 'utf-8')) as {
  tema: number;
  estado: string;
  entran_tras_filtro: number;
  pct_errores_muestra: number;
  muestra_revisada: Array<{ id: string; veredicto: string }>;
  fichas: Array<{ id: string; concepto: string; respuesta: string; fuente: string }>;
};

describe('tema 5 · fase 2 (texto oficial consolidado)', () => {
  it('carga exactamente las fichas del JSON de calidad', () => {
    expect(TEMA5_RECALL_META).toMatchObject({ tema: 5, count: 28 });
    expect(fichasJson).toMatchObject({ tema: 5, estado: 'cargado', entran_tras_filtro: 28 });
    expect(TEMA5_RECALL_CARDS.map((c) => [c.id, c.concepto, c.respuesta, c.fuente])).toEqual(
      fichasJson.fichas.map((c) => [c.id, c.concepto, c.respuesta, c.fuente]),
    );
  });

  it('muestra revisada a mano de al menos 20 fichas con un 5 % de errores como mucho', () => {
    expect(fichasJson.muestra_revisada.length).toBeGreaterThanOrEqual(Math.min(20, TEMA5_RECALL_CARDS.length));
    expect(fichasJson.pct_errores_muestra).toBeLessThanOrEqual(5);
    const ids = new Set(TEMA5_RECALL_CARDS.map((c) => c.id));
    expect(fichasJson.muestra_revisada.every((r) => ids.has(r.id))).toBe(true);
  });

  it('cada ficha cita norma, artículo y enlace oficial; sin duplicados ni respuesta en la pregunta', () => {
    expect(TEMA5_RECALL_CARDS.every((c) => /BOP\ Badajoz\ nº\ 149/.test(c.fuente) && /https:\/\/([a-z]+\.)?(boe\.es|doe\.juntaex\.es|juntaex\.es|codigotecnico\.org|unocha\.org|dgt\.es|insst\.es|dip-badajoz\.es|miteco\.gob\.es|eur-lex\.europa\.eu)/.test(c.fuente))).toBe(true);
    expect(TEMA5_RECALL_CARDS.every((c) => c.id.startsWith('CPEI-T05-OF-') && c.concepto.includes('?'))).toBe(true);
    expect(new Set(TEMA5_RECALL_CARDS.map((c) => c.id)).size).toBe(TEMA5_RECALL_CARDS.length);
    expect(new Set(TEMA5_RECALL_CARDS.map((c) => c.concepto)).size).toBe(TEMA5_RECALL_CARDS.length);
    expect(TEMA5_RECALL_CARDS.some((c) => c.concepto.toLowerCase().includes(c.respuesta.toLowerCase()))).toBe(false);
  });

  it('se registra como mazo bajo demanda', async () => {
    expect(getRecallDeck('tema5').count).toBe(28);
    expect(await loadRecallDeckCards('tema5')).toBe(TEMA5_RECALL_CARDS);
  });

  it('abierto el 02/11/2026 (feat/t5-rri): 28 de 28 literales con el texto de 2012 y aviso de la modificación de 2022', () => {
    expect(getDeckRevision('tema5')).toBe('revisado');
    expect(getTemasEnPreparacion().map((t) => t.tema)).not.toContain(5);
    // Cada ficha cita BOP, fecha, anuncio y artículo, con enlace al artículo (scripts/verificar-t5-rri.py).
    for (const c of TEMA5_RECALL_CARDS) {
      expect(c.fuente, c.id).toContain('BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012');
      const art = /, art\. (\d+)/.exec(c.localizacion)?.[1];
      expect(art, c.id).toBeDefined();
      expect(c.fuente.endsWith(`#a${art}`), c.id).toBe(true);
    }
    expect(avisoRevisionTema(5)).toBe('Texto de 2012 (BOP nº 149, 6/8/2012). El Consejo de Administración del CPEI aprobó el 21/06/2022 una modificación puntual (BOP nº 145, 1/8/2022) cuyo texto no se ha publicado: pendiente de revisión');
    expect(avisoRevisionTema(6)).toBeUndefined();
  });
});
