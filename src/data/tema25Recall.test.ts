import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { retenidasPorDerechos } from './derechosFuentes';
import { TEMA25_RECALL_CARDS, TEMA25_RECALL_META } from './tema25Recall';
import { getRecallDeck, getTemasEnPreparacion, getVisibleTopic, isCardVisible, loadRecallDeckCards } from './recallRegistry';
import { TEMA25_LOTE02_RECALL_CARDS } from './tema25Lote02Recall';
import { REVIEWED_CARDS_IN_PENDING_DECKS } from './recallCardReview';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';

const fichasJson = JSON.parse(readFileSync(resolve(__dirname, '../../data/tema25/tema25_fichas.json'), 'utf-8')) as {
  tema: number;
  estado: string;
  entran_tras_filtro: number;
  pct_errores_muestra: number;
  muestra_revisada: Array<{ id: string; veredicto: string }>;
  fichas: Array<{ id: string; concepto: string; respuesta: string; fuente: string }>;
};

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('tema 25 · fase 2 (texto oficial consolidado)', () => {
  it('carga exactamente las fichas del JSON de calidad', () => {
    expect(TEMA25_RECALL_META).toMatchObject({ tema: 25, count: 47 });
    expect(fichasJson).toMatchObject({ tema: 25, estado: 'cargado', entran_tras_filtro: 47 });
    expect(TEMA25_RECALL_CARDS.map((c) => [c.id, c.concepto, c.respuesta, c.fuente])).toEqual(
      fichasJson.fichas.map((c) => [c.id, c.concepto, c.respuesta, c.fuente]),
    );
  });

  it('muestra revisada a mano de al menos 20 fichas con un 5 % de errores como mucho', () => {
    expect(fichasJson.muestra_revisada.length).toBeGreaterThanOrEqual(20);
    expect(fichasJson.pct_errores_muestra).toBeLessThanOrEqual(5);
    const ids = new Set(TEMA25_RECALL_CARDS.map((c) => c.id));
    expect(fichasJson.muestra_revisada.every((r) => ids.has(r.id))).toBe(true);
  });

  it('cada ficha cita norma, artículo y enlace oficial; sin duplicados ni respuesta en la pregunta', () => {
    expect(TEMA25_RECALL_CARDS.every((c) => /BOE\-A\-2025\-77/.test(c.fuente) && /https:\/\/www\.(boe\.es|doe\.juntaex\.es|juntaex\.es|codigotecnico\.org|unocha\.org)/.test(c.fuente))).toBe(true);
    expect(TEMA25_RECALL_CARDS.every((c) => c.id.startsWith('CPEI-T25-OF-') && c.concepto.includes('?'))).toBe(true);
    expect(new Set(TEMA25_RECALL_CARDS.map((c) => c.id)).size).toBe(TEMA25_RECALL_CARDS.length);
    expect(new Set(TEMA25_RECALL_CARDS.map((c) => c.concepto)).size).toBe(TEMA25_RECALL_CARDS.length);
    expect(TEMA25_RECALL_CARDS.some((c) => c.concepto.toLowerCase().includes(c.respuesta.toLowerCase()))).toBe(false);
  });

  it('se registra como mazo bajo demanda', async () => {
    expect(getRecallDeck('tema25').count).toBe(47);
    expect(await loadRecallDeckCards('tema25')).toBe(TEMA25_RECALL_CARDS);
  });
});

// T25 (02/11/2026, feat/t25-adr, docs/REVISION_T25_ADR_2026-11-02.md): ADR 2025 publicado en el BOE (BOE-A-2025-77,
// edición vigente en 2026, con su corrección de errores BOE-A-2025-8910). tema25 entero literal en la capa de texto del
// PDF; tema25-lote02 (caps. 2.1 y 2.2, publicados como imagen) literal en la transcripción de la página citada.
const verificacionT25 = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t25-adr.json'), 'utf8')) as {
  pdf_sha256: string;
  mazos: Record<'tema25' | 'tema25-lote02', { id: string; ok: boolean; via?: string; pagina_corregida?: boolean }[]>;
};
const transcripcionesT25 = JSON.parse(
  readFileSync(resolve(__dirname, '../../data/verificacion/t25-adr-transcripciones.json'), 'utf8'),
) as { T: Record<string, { pagina: number; transcripcion: string; respuesta_nueva: string | null; fragmentos?: string[] }>; OCULTAS: Record<string, string> };

const normT25 = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^0-9a-zñ%°/,.=<>≥≤²]+/g, ' ')
    .replace(/(\d)[.,](\d)/g, '$1DEC$2')
    .replace(/[.,]/g, ' ')
    .replace(/DEC/g, ',')
    .replace(/\s+/g, ' ')
    .trim();

describe('T25 · ADR 2025 (BOE-A-2025-77): solo las fichas literales', () => {
  it('tema25 pasa a revisado: 47 de 47 literales en la página citada, ninguna en página corregida', () => {
    expect(verificacionT25.pdf_sha256).toBe('e6c0a3538fc8e82f43a60ee9c644758914106e005b03e8eb2ac9359849755080');
    expect(verificacionT25.mazos.tema25.every((f) => f.ok && f.via === 'capa_texto' && !f.pagina_corregida)).toBe(true);
    expect(verificacionT25.mazos.tema25).toHaveLength(47);
    expect(getDeckRevision('tema25')).toBe('revisado');
    expect(REVIEWED_DECKS.tema25?.informe).toBe('docs/REVISION_T25_ADR_2026-11-02.md');
  });

  it('tema25-lote02: se abren exactamente las 67 que el cotejo da por literales; sigue oculta 1 (feat/t25-ocultas)', () => {
    const ok = verificacionT25.mazos['tema25-lote02'].filter((f) => f.ok).map((f) => f.id).sort();
    expect(ok).toHaveLength(67);
    expect(Object.keys(transcripcionesT25.OCULTAS)).toEqual(['CPEI-T25-OF-5C738625']);
    expect([...(REVIEWED_CARDS_IN_PENDING_DECKS['tema25-lote02'] ?? [])].sort()).toEqual(ok);
    expect(Object.keys(transcripcionesT25.OCULTAS).sort()).toEqual(
      verificacionT25.mazos['tema25-lote02'].filter((f) => !f.ok).map((f) => f.id).sort(),
    );
    expect(getDeckRevision('tema25-lote02')).toBe('pendiente');
    for (const c of TEMA25_LOTE02_RECALL_CARDS) expect(isCardVisible('tema25-lote02', c.id)).toBe(ok.includes(c.id));
  });

  it('cada respuesta abierta del lote 02 está entera en la transcripción literal y no se ha reformulado', () => {
    for (const c of TEMA25_LOTE02_RECALL_CARDS) {
      const t = transcripcionesT25.T[c.id];
      if (!t) continue;
      if (t.fragmentos) {
        // Tablas y listas (08/11/2026, feat/t25-ocultas): cada fragmento literal; la respuesta es su unión, sin palabras añadidas.
        for (const f of t.fragmentos) expect(normT25(t.transcripcion)).toContain(normT25(f));
        expect(normT25(c.respuesta)).toBe(t.fragmentos.map(normT25).join(' '));
      } else expect(normT25(t.transcripcion)).toContain(normT25(c.respuesta));
      if (t.respuesta_nueva) expect(c.respuesta).toBe(t.respuesta_nueva);
    }
  });

  it('el T25 deja de estar en preparación: 166 de 167 visibles (114 + 52 del lote 03, feat/t25-bleve; sigue oculta 5C738625)', () => {
    expect(getVisibleTopic('tema25')!.count).toBe(166 - ret('tema25') - ret('tema25-lote02') - ret('tema25-lote03'));
    expect(getTemasEnPreparacion().map((t) => t.tema)).not.toContain(25);
  });
});
