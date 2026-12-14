import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA25_LOTE03_RECALL_CARDS, TEMA25_LOTE03_RECALL_META } from './tema25Lote03Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T25 lote 03 (08/11/2026, feat/t25-bleve): 52 de 52 fichas literales en la página citada del PDF oficial (INSST: NTP 293,
// NTP 294 y Enciclopedia OIT cap. 41) o en el bloque citado del BOE consolidado (RD 656/2017, ITC MIE APQ-1, art. 24).
// Cotejo de solo lectura: python3 scripts/verificar-t25-lote03.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema25/tema25_lote03_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA25_LOTE03_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t25-lote03.json'), 'utf-8')) as {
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

describe('Tema 25 · Explosiones físicas, BLEVE y boilover, lote 3', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA25_LOTE03_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA25_LOTE03_RECALL_META.count).toBe(52);
    expect(getRecallDeck('tema25-lote03').count).toBe(52);
    expect(getRecallTopic('tema25')!.decks.map((d) => d.id)).toEqual(['tema25', 'tema25-lote02', 'tema25-lote03']);
  });

  it('cada ficha cita una página de un PDF oficial del INSST o un bloque del BOE', () => {
    for (const c of TEMA25_LOTE03_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /(INSST-(NTP293|NTP294|OIT-CAP41)) \(PDF oficial, sha256 [0-9a-f]{8}…\): https:\/\/www\.insst\.es\/\S+#page=\d+$|boe\.es\/buscar\/act\.php\?id=BOE-A-2017-8755#[a-z0-9-]+$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T25-OF-[0-9A-F]{8}$/);
    }
    expect(TEMA25_LOTE03_RECALL_CARDS.some((c) => c.id === 'CPEI-T25-OF-5C738625')).toBe(false);
  });

  it('el informe de cotejo da 52 de 52 literales, ninguna respuesta repetida y los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(52);
    expect(verificacion.literales).toBe(52);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA25_LOTE03_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, pdf] of Object.entries(verificacion.pdfs)) {
      expect(pdf.sha256, id).toBe(meta(id).sha256_pdf);
      expect(pdf.url, id).toBe(meta(id).url);
    }
    expect(verificacion.normas_boe).toEqual(['BOE-A-2017-8755']);
    const porFuente = (p: string) => verificacion.detalle.filter((d) => d.donde.startsWith(p)).length;
    expect(['INSST-NTP293', 'INSST-NTP294', 'INSST-OIT-CAP41', 'BOE-A-2017-8755'].map(porFuente)).toEqual([29, 18, 2, 3]);
  });

  it('está revisado y publicado con su informe', async () => {
    expect(getDeckRevision('tema25-lote03')).toBe('revisado');
    expect(REVIEWED_DECKS['tema25-lote03']?.informe).toBe('docs/REVISION_T25_BLEVE_2026-11-08.md');
    expect(await loadRecallDeckCards('tema25-lote03')).toHaveLength(52 - ret('tema25-lote03'));
  });
});
