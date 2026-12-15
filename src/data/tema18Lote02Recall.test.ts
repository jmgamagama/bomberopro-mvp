import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA18_LOTE02_RECALL_CARDS, TEMA18_LOTE02_RECALL_META } from './tema18Lote02Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, getVisibleTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T18 lote 02 (08/11/2026, feat/t18-flashover): 66 de 66 fichas literales en la página citada del Manual de incendios
// del CEIS Guadalajara y Grupo Tragsa (v6, 2015; parte 3 «Incendios de interior» 58 y parte 1 «Teoría del fuego» 8),
// licencia CC BY-NC-SA 4.0. El repo no guarda los PDF (sus imágenes no se pueden redistribuir): guarda la URL, el SHA-256
// y el texto de las páginas citadas. Cotejo de solo lectura: python3 scripts/verificar-t18-lote02.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema18/tema18_lote02_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA18_LOTE02_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t18-lote02.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  repetidas: number;
  pdfs: Record<string, { url: string; sha256: string }>;
  detalle: { id: string; donde: string; literal: boolean; repite_respuesta_de: string | null }[];
};
const fuente = (id: string, f: string) => JSON.parse(readFileSync(resolve(__dirname, `../../data/fuentes/${id}/${f}`), 'utf-8'));
const norm = (s: string) => s.normalize('NFC').replace(/\u00ad/g, '').replace(/\ufb01/g, 'fi').replace(/\ufb02/g, 'fl').replace(/\s+/g, ' ').trim();

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('Tema 18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad (CEIS Guadalajara)', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA18_LOTE02_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA18_LOTE02_RECALL_META.count).toBe(66);
    expect(getRecallDeck('tema18-lote02').count).toBe(66);
    expect(getRecallTopic('tema18')!.decks.map((d) => d.id)).toEqual(['tema18', 'tema18-lote02']);
  });

  it('cada ficha cita una página del PDF del CEIS con su SHA-256, su licencia y su autoría (el índice oficial queda en meta.json)', () => {
    for (const c of TEMA18_LOTE02_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /(CEIS-M1-P[13]) \(PDF oficial, sha256 [0-9a-f]{8}…, licencia CC BY-NC-SA 4\.0, Grupo Tragsa y CEIS Guadalajara\): https:\/\/ceis\.antiun\.net\/docus\/pdfsonline\/m1\/\S+\.pdf#page=\d+$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T18-OF-[0-9A-F]{8}$/);
    }
  });

  it('cada respuesta está entera y seguida en el texto guardado de la página citada', () => {
    for (const c of TEMA18_LOTE02_RECALL_CARDS) {
      const [, id, pag] = c.fuente.match(/ (CEIS-M1-P[13]) \(PDF oficial.*#page=(\d+)$/)!;
      const paginas = fuente(id, 'paginas.json') as { sha256_pdf: string; paginas: Record<string, string> };
      expect(paginas.sha256_pdf, id).toBe(fuente(id, 'meta.json').sha256_pdf);
      expect(norm(paginas.paginas[pag] ?? ''), c.id).toContain(norm(c.respuesta));
    }
  });

  it('el informe de cotejo da 66 de 66 literales, ninguna respuesta repetida y los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(66);
    expect(verificacion.literales).toBe(66);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA18_LOTE02_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, pdf] of Object.entries(verificacion.pdfs)) {
      expect(pdf.sha256, id).toBe(fuente(id, 'meta.json').sha256_pdf);
      expect(pdf.url, id).toBe(fuente(id, 'meta.json').url);
    }
    const porFuente = (p: string) => verificacion.detalle.filter((d) => d.donde.startsWith(p)).length;
    expect(['CEIS-M1-P3', 'CEIS-M1-P1'].map(porFuente)).toEqual([58, 8]);
  });

  it('no usa la tabla de rangos de inflamabilidad ni cifras de CO sin condiciones de medida', () => {
    for (const c of TEMA18_LOTE02_RECALL_CARDS) {
      expect(c.respuesta, c.id).not.toMatch(/609|15,5|\b12 ?%|\b5 ?%|\b64 veces/);
    }
  });

  it('está revisado y publicado con su informe; el T18 pasa de 87 a 153 fichas visibles', async () => {
    expect(getDeckRevision('tema18-lote02')).toBe('revisado');
    expect(REVIEWED_DECKS['tema18-lote02']?.informe).toBe('docs/REVISION_T18_FLASHOVER_2026-11-08.md');
    expect(await loadRecallDeckCards('tema18-lote02')).toHaveLength(66 - ret('tema18-lote02'));
    expect(getVisibleTopic('tema18')!.count).toBe(153 - ret('tema18-lote02') - ret('tema18'));
  });
});
