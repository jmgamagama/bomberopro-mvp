import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA17_LOTE02_RECALL_CARDS, TEMA17_LOTE02_RECALL_META } from './tema17Lote02Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { getRecallDeck, getRecallTopic, getVisibleTopic, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T17 lote 02 (08/11/2026, feat/t17-primeros-auxilios): 203 de 203 fichas literales en la(s) página(s) citada(s) de cuatro
// NTP del INSST (524 quemaduras, 469 hemorragias y shock, 546 fracturas, luxaciones y esguinces, 568 contusiones y heridas).
// Sin RCP ni soporte vital básico (RCP fuera del plan Pro). Cotejo de solo lectura: python3 scripts/verificar-t17-lote02.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema17/tema17_lote02_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA17_LOTE02_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t17-lote02.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  repetidas: number;
  pdfs: Record<string, { url: string; sha256: string }>;
  detalle: { id: string; donde: string; literal: boolean; repite_respuesta_de: string | null }[];
};
const meta = (id: string) =>
  JSON.parse(readFileSync(resolve(__dirname, `../../data/fuentes/${id}/meta.json`), 'utf-8')) as { sha256_pdf: string; url: string };

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('Tema 17 · Socorrismo, lote 2 (primeros auxilios, INSST)', () => {
  it('el módulo coincide con el JSON de datos, con su metadato y con el registro', () => {
    expect(TEMA17_LOTE02_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA17_LOTE02_RECALL_META.count).toBe(203);
    expect(getRecallDeck('tema17-lote02').count).toBe(203);
    expect(getRecallTopic('tema17')!.decks.map((d) => d.id)).toEqual(['tema17', 'tema17-lote02']);
  });

  it('cada ficha cita una página de uno de los cuatro PDF oficiales del INSST', () => {
    for (const c of TEMA17_LOTE02_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /INSST-(NTP524|NTP469|NTP546|NTP568) \(PDF oficial, sha256 [0-9a-f]{8}…\): https:\/\/www\.insst\.es\/\S+#page=\d+$/,
      );
      expect(c.localizacion, c.id).toMatch(/págs?\. \d+(-\d+)?$/);
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
      expect(c.id, c.id).toMatch(/^CPEI-T17-OF-[0-9A-F]{8}$/);
    }
  });

  it('el informe de cotejo da 203 de 203 literales, ninguna respuesta repetida y los PDF esperados (SHA-256)', () => {
    expect(verificacion.fichas).toBe(203);
    expect(verificacion.literales).toBe(203);
    expect(verificacion.repetidas).toBe(0);
    expect(verificacion.detalle.every((d) => d.literal && !d.repite_respuesta_de)).toBe(true);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA17_LOTE02_RECALL_CARDS.map((c) => c.id).sort());
    for (const [id, pdf] of Object.entries(verificacion.pdfs)) {
      expect(pdf.sha256, id).toBe(meta(id).sha256_pdf);
      expect(pdf.url, id).toBe(meta(id).url);
    }
    const porFuente = (p: string) => verificacion.detalle.filter((d) => d.donde.startsWith(p)).length;
    expect(['INSST-NTP524', 'INSST-NTP469', 'INSST-NTP546', 'INSST-NTP568'].map(porFuente)).toEqual([59, 61, 48, 35]);
  });

  it('no incluye reanimación cardiopulmonar ni soporte vital básico (RCP fuera del plan Pro)', () => {
    for (const c of TEMA17_LOTE02_RECALL_CARDS) {
      expect(`${c.concepto} ${c.apartado}`, c.id).not.toMatch(/reanimaci|\bRCP\b|soporte vital|desfibril/i);
    }
  });

  it('no repite ninguna respuesta del lote 01 del T17', async () => {
    const lote01 = new Set((await loadRecallDeckCards('tema17')).map((c) => c.respuesta.trim().toLowerCase()));
    for (const c of TEMA17_LOTE02_RECALL_CARDS) expect(lote01.has(c.respuesta.trim().toLowerCase()), c.id).toBe(false);
  });

  it('está revisado y publicado con su informe; el T17 pasa de 14 a 217 fichas visibles', async () => {
    expect(getDeckRevision('tema17-lote02')).toBe('revisado');
    expect(REVIEWED_DECKS['tema17-lote02']?.informe).toBe('docs/REVISION_T17_PRIMEROS_AUXILIOS_2026-11-08.md');
    expect(await loadRecallDeckCards('tema17-lote02')).toHaveLength(203 - ret('tema17-lote02'));
    expect(getVisibleTopic('tema17')!.count).toBe(217 - ret('tema17-lote02'));
  });
});
