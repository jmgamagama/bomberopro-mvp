import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA8_LOTE02_RECALL_CARDS, TEMA8_LOTE02_RECALL_META } from './tema8Lote02Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T8 lote 02 (08/11/2026, feat/t8-fuego-lote02): 80 de 80 fichas literales en la página citada del PDF oficial (INSST: Temas 33 y 41,
// Enciclopedia OIT cap. 41, NTP 379 y NTP 599; MITECO) o en el bloque citado del BOE consolidado (RD 656/2017, Ley 43/2003 de Montes).
// Cotejo de solo lectura: python3 scripts/verificar-t8-lote02.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema08/tema08_lote02_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA8_LOTE02_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t8-fuego-lote02.json'), 'utf-8')) as {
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

describe('Tema 8 · Teoría del fuego, lote 2', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA8_LOTE02_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA8_LOTE02_RECALL_META.count).toBe(80);
    expect(getRecallDeck('tema8-lote02').count).toBe(80);
    expect(getRecallTopic('tema8')!.decks.map((d) => d.id)).toEqual(['tema8', 'tema8-lote02']);
  });

  it('cada ficha cita una página de un PDF oficial (INSST o MITECO) o un bloque del BOE', () => {
    for (const c of TEMA8_LOTE02_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /(INSST-(T33|T41|OIT-CAP41|NTP379|NTP599)|MITECO-EVITA-FUEGO) \(PDF oficial, sha256 [0-9a-f]{8}…\): https:\/\/www\.(insst|miteco\.gob)\.es\/\S+#page=\d+$|boe\.es\/buscar\/act\.php\?id=BOE-A-(2017-8755|2003-21339)#[a-z0-9-]+$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T08-OF-[0-9A-F]{8}$/);
    }
  });

  it('el informe de cotejo da 80 de 80 literales, ninguna respuesta repetida y los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(80);
    expect(verificacion.literales).toBe(80);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA8_LOTE02_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, pdf] of Object.entries(verificacion.pdfs)) {
      expect(pdf.sha256, id).toBe(meta(id).sha256_pdf);
      expect(pdf.url, id).toBe(meta(id).url);
    }
    expect(verificacion.normas_boe).toEqual(['BOE-A-2003-21339', 'BOE-A-2017-8755']);
    const porFuente = (p: string) => verificacion.detalle.filter((d) => d.donde.startsWith(p)).length;
    expect(['INSST-T33', 'INSST-T41', 'INSST-OIT-CAP41', 'INSST-NTP379', 'INSST-NTP599', 'MITECO-EVITA-FUEGO', 'BOE-A-2017-8755', 'BOE-A-2003-21339'].map(porFuente))
      .toEqual([17, 15, 14, 14, 3, 9, 7, 1]);
  });

  it('está revisado y publicado con su informe', async () => {
    expect(getDeckRevision('tema8-lote02')).toBe('revisado');
    expect(REVIEWED_DECKS['tema8-lote02']?.informe).toBe('docs/REVISION_T8_FUEGO_LOTE02_2026-11-08.md');
    expect(await loadRecallDeckCards('tema8-lote02')).toHaveLength(80 - ret('tema8-lote02'));
  });
});
