import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA11_RECALL_CARDS, TEMA11_RECALL_META } from './tema11Recall';
import { getDeckRevision } from './recallReview';
import { getRecallDeck, getTemasEnPreparacion, loadRecallDeckCards } from './recallRegistry';
import { isOfficialUrl, citedUrls } from './recallAudit';

// T11 (02/11/2026, feat/t11-espuma; desde feat/t18-estructurales quedan en preparación T5 y T19): 57 de 57 fichas literales en el bloque del BOE (texto consolidado vigente) o en la
// página del PDF del INSST citados. Cotejo de solo lectura: python3 scripts/verificar-t11-espuma.py [--online].
const json = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema11/tema11_fichas.json'), 'utf-8')) as {
  fichas: typeof TEMA11_RECALL_CARDS;
};
const verificacion = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t11-espuma.json'), 'utf-8')) as {
  fichas: number;
  literales: number;
  detalle: { id: string; literal: boolean }[];
};
const bloques = (boe: string) =>
  new Map(
    (JSON.parse(readFileSync(resolve(__dirname, `../../data/fuentes/${boe}/bloques.json`), 'utf-8')) as { id: string; parrafos: { texto: string }[] }[]).map(
      (b) => [b.id, b.parrafos.map((p) => p.texto).join(' ').replace(/\s+/g, ' ')],
    ),
  );

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;
// T21 entero es de la DGT: con su familia pendiente vuelve a «En preparación».
const EN_PREPARACION = retenidasPorDerechos('tema21').size + retenidasPorDerechos('tema21-lote02').size === 115 ? [19, 21] : [19];

describe('Tema 11 · Instalaciones de extinción con espuma', () => {
  it('el módulo coincide con el JSON de datos y con su metadato', () => {
    expect(TEMA11_RECALL_CARDS).toEqual(json.fichas);
    expect(TEMA11_RECALL_META.count).toBe(57);
    expect(getRecallDeck('tema11').count).toBe(57);
  });

  it('cada ficha cita el BOE consolidado (RIPCI, APQ-1 o RSCIEI) o el capítulo 41 de la Enciclopedia OIT del INSST', () => {
    for (const c of TEMA11_RECALL_CARDS) {
      expect(c.fuente, c.id).toMatch(
        /(BOE-A-2017-6606|BOE-A-2017-8755|BOE-A-2025-7190), texto consolidado .*act\.php\?id=\1#[a-z0-9-]+$|INSST-OIT-CAP41 .*Incendios\.pdf#p(05|24)$/,
      );
      expect(citedUrls(c).every(isOfficialUrl), c.id).toBe(true);
      expect(c.concepto, c.id).toContain('?');
    }
  });

  it('las respuestas que citan el BOE están enteras y seguidas en el bloque citado', () => {
    const cache = new Map<string, Map<string, string>>();
    for (const c of TEMA11_RECALL_CARDS) {
      const m = c.fuente.match(/act\.php\?id=(BOE-A-\d{4}-\d+)#([a-z0-9-]+)$/);
      if (!m) continue;
      if (!cache.has(m[1])) cache.set(m[1], bloques(m[1]));
      expect(cache.get(m[1])!.get(m[2]), c.id).toContain(c.respuesta.replace(/\s+/g, ' '));
    }
  });

  it('el informe de cotejo (incluidas las del PDF del INSST) da 57 de 57', () => {
    expect(verificacion.fichas).toBe(57);
    expect(verificacion.literales).toBe(57);
    expect(verificacion.detalle.map((d) => d.id).sort()).toEqual(TEMA11_RECALL_CARDS.map((c) => c.id).sort());
  });

  it('está revisado y publicado: T11 ya no sale «En preparación»', async () => {
    expect(getDeckRevision('tema11')).toBe('revisado');
    expect(getTemasEnPreparacion().map((t) => t.tema)).not.toContain(11);
    expect(getTemasEnPreparacion().map((t) => t.tema)).toEqual(EN_PREPARACION); // T5 abierto el 02/11/2026 (feat/t5-rri)
    expect(await loadRecallDeckCards('tema11')).toHaveLength(57 - ret('tema11'));
  });
});
