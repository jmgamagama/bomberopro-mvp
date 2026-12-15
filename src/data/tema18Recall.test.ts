import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA18_RECALL_CARDS, TEMA18_RECALL_META } from './tema18Recall';
import { getDeckRevision } from './recallReview';
import { getRecallDeck, getTemasEnPreparacion, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T18 (02/11/2026, feat/t18-estructurales): 87 de 87 fichas literales en la página citada del PDF del DB SI del CTE vigente
// (codigotecnico.org, versión de 4 de marzo de 2025) o del capítulo 41 de la Enciclopedia OIT del INSST.
// Cotejo de solo lectura: python3 scripts/verificar-t18-estructurales.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema18/tema18_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA18_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t18-estructurales.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  pdfs: Record<string, { url: string; sha256: string }>;
  detalle: { id: string; donde: string; literal: boolean }[];
};
const metaSi = JSON.parse(readFileSync(resolve(__dirname, '../../data/fuentes/CTE-DBSI/meta.json'), 'utf-8')) as { sha256_pdf: string; url: string };

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;
// T21 entero es de la DGT: con su familia pendiente vuelve a «En preparación».
const EN_PREPARACION = retenidasPorDerechos('tema21').size + retenidasPorDerechos('tema21-lote02').size === 115 ? [19, 21] : [19];

describe('Tema 18 · Incendios estructurales', () => {
  it('el módulo coincide con el JSON de datos y con su metadato', () => {
    expect(TEMA18_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA18_RECALL_META.count).toBe(87);
    expect(getRecallDeck('tema18').count).toBe(87);
  });

  it('cada ficha cita una página del DB SI de codigotecnico.org o del capítulo 41 de la Enciclopedia OIT del INSST', () => {
    for (const c of TEMA18_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /^CTE DB SI, .*pág\. (\d+)\. DB SI del CTE .*codigotecnico\.org\/pdf\/Documentos\/SI\/DBSI\.pdf#page=\1$|INSST-OIT-CAP41 .*Incendios\.pdf#p(03|06|07|2[0-3]|27)$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T18-OF-[0-9A-F]{8}$/);
    }
  });

  it('el informe de cotejo da 87 de 87 literales con los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(87);
    expect(verificacion.literales).toBe(87);
    expect(verificacion.detalle.every((d) => d.literal)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA18_RECALL_CARDS.map((c) => c.id).sort());
    expect(verificacion.pdfs.SI.sha256).toBe(metaSi.sha256_pdf);
    expect(verificacion.pdfs.SI.url).toBe(metaSi.url);
    expect(verificacion.pdfs.OIT.sha256).toBe('5c847211ddb87c8a27e28321b53dadd3b8261196205ed5b2c786e153b974bebd');
    const porFuente = (p: string) => verificacion.detalle.filter((d) => d.donde.startsWith(p)).length;
    expect([porFuente('CTE-DBSI'), porFuente('INSST-OIT-CAP41')]).toEqual([48, 39]);
  });

  it('está revisado y publicado: T18 ya no sale «En preparación» (T5 abierto después en feat/t5-rri; queda T19)', async () => {
    expect(getDeckRevision('tema18')).toBe('revisado');
    expect(getTemasEnPreparacion().map((t) => t.tema)).toEqual(EN_PREPARACION); // T5 abierto el 02/11/2026 (feat/t5-rri)
    expect(await loadRecallDeckCards('tema18')).toHaveLength(87 - ret('tema18'));
  });
});
