import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA20_LOTE02_RECALL_CARDS, TEMA20_LOTE02_RECALL_META } from './tema20Lote02Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, getVisibleTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T20 lote 02 (08/11/2026, feat/t20-forestales): 90 de 90 fichas literales en la página citada del PDF oficial (MITECO:
// documentos del CLIF; INSST: documento de la CNSST de 2009), en el bloque citado del BOE consolidado (Ley 43/2003 de
// Montes, RD 38/2026 y Directriz básica de 2026) o en el artículo citado del Plan INFOEX (texto consolidado del DOE).
// Cotejo de solo lectura: python3 scripts/verificar-t20-lote02.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema20/tema20_lote02_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA20_LOTE02_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t20-lote02.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  repetidas: number;
  pdfs: Record<string, { url: string; sha256: string }>;
  normas_boe: string[];
  detalle: { id: string; donde: string; literal: boolean; repite_respuesta_de: string | null }[];
};
const meta = (id: string) =>
  JSON.parse(readFileSync(resolve(__dirname, `../../data/fuentes/${id}/meta.json`), 'utf-8')) as { sha256_pdf: string; url: string };

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('Tema 20 · Incendios forestales, lote 2', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA20_LOTE02_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA20_LOTE02_RECALL_META.count).toBe(90);
    expect(getRecallDeck('tema20-lote02').count).toBe(90);
    expect(getRecallTopic('tema20')!.decks.map((d) => d.id)).toEqual(['tema20', 'tema20-lote02']);
  });

  it('cada ficha cita una página de un PDF oficial (MITECO, INSST o DOE) o un bloque del BOE', () => {
    for (const c of TEMA20_LOTE02_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /((MITECO|INSST)-[A-Z0-9-]+) \(PDF oficial, sha256 [0-9a-f]{8}…\): https:\/\/www\.(miteco\.gob|insst)\.es\/\S+#page=\d+$|DOE-2022040193 \(texto consolidado del DOE, PDF oficial sha256 0ef7d3b2…, bloque a\d+\): https:\/\/doe\.juntaex\.es\/\S+#page=\d+$|boe\.es\/buscar\/act\.php\?id=BOE-A-(2003-21339|2026-1483|2026-9159)#[a-z0-9-]+$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T20-OF-[0-9A-F]{8}$/);
    }
  });

  it('el informe de cotejo da 90 de 90 literales, ninguna respuesta repetida y los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(90);
    expect(verificacion.literales).toBe(90);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA20_LOTE02_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, pdf] of Object.entries(verificacion.pdfs)) {
      expect(pdf.sha256, id).toBe(meta(id).sha256_pdf);
      expect(pdf.url, id).toBe(meta(id).url);
    }
    expect(verificacion.normas_boe).toEqual(['BOE-A-2003-21339', 'BOE-A-2026-1483', 'BOE-A-2026-9159']);
    const porFuente = (p: string) => verificacion.detalle.filter((d) => d.donde.startsWith(p)).length;
    expect(['MITECO-', 'INSST-', 'BOE-A-2003-21339', 'BOE-A-2026-1483', 'BOE-A-2026-9159', 'DOE-2022040193'].map(porFuente)).toEqual([
      60, 3, 5, 14, 3, 5,
    ]);
  });

  it('está revisado y publicado con su informe; el T20 pasa de 24 a 114 fichas visibles', async () => {
    expect(getDeckRevision('tema20-lote02')).toBe('revisado');
    expect(REVIEWED_DECKS['tema20-lote02']?.informe).toBe('docs/REVISION_T20_FORESTALES_2026-11-08.md');
    expect(await loadRecallDeckCards('tema20-lote02')).toHaveLength(90 - ret('tema20-lote02'));
    expect(getVisibleTopic('tema20')!.count).toBe(114 - ret('tema20-lote02'));
  });
});
