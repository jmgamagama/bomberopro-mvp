import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEMA14_LOTE02_RECALL_CARDS, TEMA14_LOTE02_RECALL_META } from './tema14Lote02Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, getVisibleTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T14 lote 02 (08/11/2026, feat/t14-prioritarios): 88 de 88 fichas literales en el bloque VIGENTE citado del texto
// consolidado del BOE (Ley sobre Tráfico, Reglamento General de Circulación, Reglamento General de Vehículos, RD 159/2021 y
// Reglamento General de Conductores); nunca en la «redacción anterior» de las notas del BOE. Cotejo de solo lectura:
// python3 scripts/verificar-t14-lote02.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema14/tema14_lote02_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA14_LOTE02_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t14-lote02.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  repetidas: number;
  por_fuente: Record<string, number>;
  normas_boe: Record<string, { url: string; fecha_actualizacion_boe: string; sha256_texto_xml: string }>;
  detalle: { id: string; donde: string; literal: boolean; repite_respuesta_de: string | null }[];
};
const meta = (id: string) =>
  JSON.parse(readFileSync(resolve(__dirname, `../../data/fuentes/${id}/meta.json`), 'utf-8')) as {
    url: string;
    fecha_actualizacion_boe: string;
    sha256_texto_xml: string;
  };

describe('Tema 14 · Vehículos contra incendios y de servicios auxiliares, lote 2', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA14_LOTE02_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA14_LOTE02_RECALL_META.count).toBe(88);
    expect(getRecallDeck('tema14-lote02').count).toBe(88);
    expect(getRecallTopic('tema14')!.decks.map((d) => d.id)).toEqual(['tema14', 'tema14-lote02']);
  });

  it('cada ficha cita un bloque del texto consolidado del BOE de una de las cinco normas', () => {
    for (const c of TEMA14_LOTE02_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /\. (BOE-A-(2015-11722|2003-23514|1999-1826|2021-4194|2009-9481)), texto consolidado \(últ\. actualización publicada el \d\d\/\d\d\/\d{4}\): https:\/\/www\.boe\.es\/buscar\/act\.php\?id=\1#[A-Za-z0-9-]+$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T14-OF-[0-9A-F]{8}$/);
    }
  });

  it('el informe de cotejo da 88 de 88 literales, ninguna respuesta repetida y las copias esperadas (SHA-256)', () => {
    expect(verificacion.fichas).toBe(88);
    expect(verificacion.literales).toBe(88);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA14_LOTE02_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, n] of Object.entries(verificacion.normas_boe)) {
      expect(n.sha256_texto_xml, id).toBe(meta(id).sha256_texto_xml);
      expect(n.fecha_actualizacion_boe, id).toBe(meta(id).fecha_actualizacion_boe);
      expect(n.url, id).toBe(meta(id).url);
    }
    expect(verificacion.por_fuente).toEqual({
      'BOE-A-1999-1826': 13,
      'BOE-A-2003-23514': 33,
      'BOE-A-2009-9481': 21,
      'BOE-A-2015-11722': 12,
      'BOE-A-2021-4194': 9,
    });
  });

  it('no repite ninguna respuesta del lote 01 del T14', async () => {
    const lote01 = new Set((await loadRecallDeckCards('tema14')).map((c) => c.respuesta.trim().toLowerCase()));
    for (const c of TEMA14_LOTE02_RECALL_CARDS) expect(lote01.has(c.respuesta.trim().toLowerCase()), c.id).toBe(false);
  });

  it('está revisado y publicado con su informe; el T14 pasa de 24 a 112 fichas visibles', async () => {
    expect(getDeckRevision('tema14-lote02')).toBe('revisado');
    expect(REVIEWED_DECKS['tema14-lote02']?.informe).toBe('docs/REVISION_T14_PRIORITARIOS_2026-11-08.md');
    expect(await loadRecallDeckCards('tema14-lote02')).toHaveLength(88);
    expect(getVisibleTopic('tema14')!.count).toBe(112);
  });
});
