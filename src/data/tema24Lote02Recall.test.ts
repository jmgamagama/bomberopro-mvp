import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA24_LOTE02_RECALL_CARDS, TEMA24_LOTE02_RECALL_META } from './tema24Lote02Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, getVisibleTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T24 lote 02 (08/11/2026, feat/t24-velutina): 81 de 81 fichas literales en la página citada del PDF oficial (MITECO:
// Estrategia estatal del avispón asiático y memoria técnica de Vespa spp.; DOE: Orden de 29/04/2021, protocolo extremeño;
// INSST: Guía técnica de agentes biológicos 2024), en el bloque citado del BOE consolidado (RD 209/2002 y Ley 42/2007), en
// el anexo de la Resolución de 7/11/2024 publicada en el BOE (apicultura) o en el texto consolidado de EUR-Lex del
// Reglamento de Ejecución (UE) 2016/1141. Cotejo de solo lectura: python3 scripts/verificar-t24-lote02.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema24/tema24_lote02_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA24_LOTE02_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t24-lote02.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  repetidas: number;
  por_fuente: Record<string, number>;
  pdfs: Record<string, { url: string; sha256: string }>;
  normas_boe: string[];
  detalle: { id: string; donde: string; literal: boolean; repite_respuesta_de: string | null }[];
};
const meta = (id: string) =>
  JSON.parse(readFileSync(resolve(__dirname, `../../data/fuentes/${id}/meta.json`), 'utf-8')) as { sha256_pdf: string; url: string };

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('Tema 24 · Intervenciones con himenópteros, lote 2', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA24_LOTE02_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA24_LOTE02_RECALL_META.count).toBe(81);
    expect(getRecallDeck('tema24-lote02').count).toBe(81);
    expect(getRecallTopic('tema24')!.decks.map((d) => d.id)).toEqual(['tema24', 'tema24-lote02']);
  });

  it('cada ficha cita una página de un PDF oficial (MITECO, DOE o INSST), un bloque del BOE, la resolución del BOE o EUR-Lex', () => {
    for (const c of TEMA24_LOTE02_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /(MITECO-EEI-[A-Z-]+ \(PDF oficial, sha256 [0-9a-f]{8}…\): https:\/\/www\.miteco\.gob\.es\/\S+|DOE-2021050065 \(PDF oficial, sha256 d499ab54…\): https:\/\/doe\.juntaex\.es\/\S+|INSST-GT-AGENTES-BIOLOGICOS-2024 \(PDF oficial, sha256 baabfdba…\): https:\/\/www\.insst\.es\/\S+)#page=\d+$|boe\.es\/buscar\/act\.php\?id=BOE-A-(2002-5016|2007-21490)#a[0-9a-z]+$|BOE-A-2024-23935 \(BOE, XML oficial sha256 [0-9a-f]{8}…\): https:\/\/www\.boe\.es\/diario_boe\/txt\.php\?id=BOE-A-2024-23935$|EURLEX-02016R1141-20250807 \(EUR-Lex, texto consolidado\): https:\/\/eur-lex\.europa\.eu\/legal-content\/ES\/TXT\/HTML\/\?uri=CELEX:02016R1141-20250807$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T24-OF-[0-9A-F]{8}$/);
    }
  });

  it('el informe de cotejo da 81 de 81 literales, ninguna respuesta repetida y los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(81);
    expect(verificacion.literales).toBe(81);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA24_LOTE02_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, pdf] of Object.entries(verificacion.pdfs)) {
      expect(pdf.sha256, id).toBe(meta(id).sha256_pdf);
      expect(pdf.url, id).toBe(meta(id).url);
    }
    expect(verificacion.normas_boe).toEqual(['BOE-A-2002-5016', 'BOE-A-2007-21490']);
    expect(verificacion.por_fuente).toEqual({
      'BOE-A-2002-5016': 4,
      'BOE-A-2007-21490': 2,
      'BOE-A-2024-23935': 5,
      'DOE-2021050065': 40,
      'EURLEX-02016R1141-20250807': 2,
      'INSST-GT-AGENTES-BIOLOGICOS-2024': 2,
      'MITECO-EEI-VESPA-MTJ': 6,
      'MITECO-EEI-VVELUTINA-ESTRATEGIA': 20,
    });
  });

  it('no repite ninguna respuesta del lote 01 del T24 (RD 630/2013)', async () => {
    const lote01 = new Set((await loadRecallDeckCards('tema24')).map((c) => c.respuesta.trim().toLowerCase()));
    for (const c of TEMA24_LOTE02_RECALL_CARDS) expect(lote01.has(c.respuesta.trim().toLowerCase()), c.id).toBe(false);
  });

  it('está revisado y publicado con su informe; el T24 pasa de 19 a 100 fichas visibles', async () => {
    expect(getDeckRevision('tema24-lote02')).toBe('revisado');
    expect(REVIEWED_DECKS['tema24-lote02']?.informe).toBe('docs/REVISION_T24_VELUTINA_2026-11-08.md');
    expect(await loadRecallDeckCards('tema24-lote02')).toHaveLength(81 - ret('tema24-lote02'));
    expect(getVisibleTopic('tema24')!.count).toBe(100 - ret('tema24-lote02'));
  });
});
