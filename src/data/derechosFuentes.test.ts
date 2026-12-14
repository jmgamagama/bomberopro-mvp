// @vitest-environment jsdom
// PR #338 (14/12/2026): estado de derechos por familia de fuente y procedencia de los supuestos (derechosFuentes.ts).
import './../test/setup';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ESTADO_DERECHOS,
  FAMILIAS_FUENTE,
  PROCEDENCIA_SUPUESTOS,
  familiaDeFuente,
  familiasPendientes,
  fichas338PorFamilia,
  fichasRetenidasPorMazo,
  isCardRetenidaPorDerechos,
  totalRetenidasPorDerechos,
  type FamiliaFuente,
} from './derechosFuentes';
import { FICHAS_338_POR_FAMILIA } from './derechosFuentes338';
import { RECALL_DECKS, REVIEWED_RECALL_DECKS, getVisibleTotalCards, isCardVisible, loadRawRecallDeckCards, loadRecallDeckCards } from './recallRegistry';
import { getVisibleSupuestos, SUPUESTOS_INDEX } from './supuestos/supuestosRegistry';
import { setRevisionViewer } from '../utils/revisionAccess';
import { dropStubFor, retainedDeckModules, partialDeckModules } from '../../scripts/excluir-mazos-pendientes';

const aceptadas = (extra: FamiliaFuente[]) =>
  Object.fromEntries(FAMILIAS_FUENTE.map((f) => [f, { estado: ESTADO_DERECHOS[f].estado === 'aceptado' || extra.includes(f) ? 'aceptado' : 'pendiente' }])) as Record<FamiliaFuente, { estado: 'aceptado' | 'pendiente' }>;
const contar = (m: Map<string, Set<string>>) => [...m.values()].reduce((n, s) => n + s.size, 0);

beforeEach(() => {
  window.localStorage.clear();
  setRevisionViewer(null);
  vi.stubEnv('VITE_FEATURE_REVISION_ADMIN', '');
  vi.stubEnv('VITE_REVISION_OWNERS', '');
});
afterEach(() => {
  setRevisionViewer(null);
  vi.unstubAllEnvs();
});

describe('inventario de la #338 por familia de fuente', () => {
  it('1.120 fichas, una familia por ficha, con los conteos del cotejo de Codex (12/12)', () => {
    expect(fichas338PorFamilia()).toEqual({ BOE: 292, CTE: 48, MITECO: 147, DOE: 45, 'EUR-Lex': 4, 'RRI-CPEI': 28, INSST: 375, CEIS: 66, DGT: 115 });
    const ids = FAMILIAS_FUENTE.flatMap((f) => Object.values(FICHAS_338_POR_FAMILIA[f]).flat());
    expect(ids).toHaveLength(1120);
    expect(new Set(ids).size).toBe(1120);
  });

  it('cada id existe en su mazo y su etiqueta «fuente» cae en la familia anotada', async () => {
    for (const familia of FAMILIAS_FUENTE) {
      for (const [deckId, ids] of Object.entries(FICHAS_338_POR_FAMILIA[familia])) {
        const cards = new Map((await loadRawRecallDeckCards(deckId)).map((c) => [c.id, c]));
        for (const id of ids) {
          expect(cards.has(id), `${deckId} ${id}`).toBe(true);
          expect(familiaDeFuente(cards.get(id)!.fuente), id).toBe(familia);
        }
      }
    }
  });

  it('el inventario no lleva texto de fichas: solo ids', () => {
    const src = readFileSync(join(process.cwd(), 'src/data/derechosFuentes338.ts'), 'utf8');
    const strings = [...src.matchAll(/'([^']*)'/g)].map((m) => m[1]);
    const familias = new Set<string>(FAMILIAS_FUENTE);
    for (const s of strings) expect(/^(CPEI-T\d+-[A-Z0-9-]+|tema\d+(-lote\d+)?)$/.test(s) || familias.has(s) || s === './derechosFuentes', s).toBe(true);
  });
});

describe('estado de derechos: postura prudente por defecto y reversible', () => {
  it('por defecto quedan pendientes INSST, CEIS y DGT; el resto, aceptadas', () => {
    expect(familiasPendientes()).toEqual(['INSST', 'CEIS', 'DGT']);
    for (const f of familiasPendientes()) expect(ESTADO_DERECHOS[f].falta, f).not.toBe('');
    for (const f of FAMILIAS_FUENTE) expect(ESTADO_DERECHOS[f].enlace, f).toMatch(/^https:\/\//);
  });

  it('el alumno ve 3.450 fichas (4.006 − 556); ninguna retenida es visible', async () => {
    expect(totalRetenidasPorDerechos()).toBe(556);
    expect(getVisibleTotalCards()).toBe(3450);
    for (const [deckId, ids] of fichasRetenidasPorMazo()) {
      for (const id of ids) expect(isCardVisible(deckId, id), id).toBe(false);
      const vistas = new Set((await loadRecallDeckCards(deckId)).map((c) => c.id));
      for (const id of ids) expect(vistas.has(id), id).toBe(false);
    }
  });

  it('las fichas de familias aceptadas de la #338 siguen visibles', () => {
    for (const f of FAMILIAS_FUENTE.filter((x) => !familiasPendientes().includes(x))) {
      for (const [deckId, ids] of Object.entries(FICHAS_338_POR_FAMILIA[f])) {
        for (const id of ids) {
          expect(isCardRetenidaPorDerechos(id), id).toBe(false);
          expect(isCardVisible(deckId, id), id).toBe(true);
        }
      }
    }
  });

  it('cuántas se activarían al aceptar cada familia: INSST +375, CEIS +66, DGT +115; las tres, 4.006', () => {
    const base = contar(fichasRetenidasPorMazo());
    expect(base).toBe(556);
    expect(base - contar(fichasRetenidasPorMazo(aceptadas(['INSST'])))).toBe(375);
    expect(base - contar(fichasRetenidasPorMazo(aceptadas(['CEIS'])))).toBe(66);
    expect(base - contar(fichasRetenidasPorMazo(aceptadas(['DGT'])))).toBe(115);
    expect(contar(fichasRetenidasPorMazo(aceptadas(['INSST', 'CEIS', 'DGT'])))).toBe(0);
    expect(getVisibleTotalCards() + base).toBe(4006);
  });

  it('un mazo revisado sin ninguna ficha visible no se publica (T17-lote02, T18-lote02, T21, T21-lote02)', () => {
    const publicados = new Set(REVIEWED_RECALL_DECKS.map((d) => d.id));
    for (const id of ['tema17-lote02', 'tema18-lote02', 'tema21', 'tema21-lote02']) {
      expect(RECALL_DECKS.find((d) => d.id === id)?.revision, id).toBe('revisado');
      expect(publicados.has(id), id).toBe(false);
    }
  });

  it('el admin de revisión sigue viendo las retenidas (para revisarlas)', async () => {
    vi.stubEnv('VITE_FEATURE_REVISION_ADMIN', 'true');
    expect(getVisibleTotalCards()).toBe(RECALL_DECKS.reduce((n, d) => n + d.count, 0));
    for (const [deckId, ids] of fichasRetenidasPorMazo()) for (const id of ids) expect(isCardVisible(deckId, id), id).toBe(true);
    expect(await loadRecallDeckCards('tema18-lote02')).toHaveLength(66);
    expect(getVisibleSupuestos()).toHaveLength(10);
  });
});

describe('bundle de producción (excluir-mazos-pendientes)', () => {
  const registry = readFileSync(join(process.cwd(), 'src/data/recallRegistry.ts'), 'utf8');

  it('quita del módulo de cada mazo revisado sus fichas retenidas y deja el resto', () => {
    const retained = retainedDeckModules(registry);
    expect(retained.size).toBeGreaterThan(0);
    let quitadas = 0;
    for (const [mod, drop] of retained) {
      const original = readFileSync(join(process.cwd(), 'src/data', `${mod}.ts`), 'utf8');
      const stub = dropStubFor(original, drop);
      for (const id of drop) expect(stub.includes(id), id).toBe(false);
      const total = (original.match(/"id": "/g) ?? []).length;
      const quedan = (stub.match(/"id":"/g) ?? []).length;
      expect(quedan, mod).toBe(total - drop.length);
      quitadas += drop.length;
    }
    expect(quitadas).toBe(556);
  });

  it('las revisadas sueltas de mazos pendientes no incluyen retenidas', () => {
    for (const keep of partialDeckModules(registry).values()) for (const id of keep) expect(isCardRetenidaPorDerechos(id), id).toBe(false);
  });

  it('no se borra ni se mueve ningún fichero de fichas ni de data/fuentes (CEIS sigue en el repo)', () => {
    const modulos = readdirSync(join(process.cwd(), 'src/data')).filter((f) => /^tema\d+.*Recall\.ts$/.test(f));
    for (const m of ['tema17Lote02Recall.ts', 'tema18Lote02Recall.ts', 'tema21Recall.ts', 'tema21Lote02Recall.ts']) expect(modulos).toContain(m);
    expect(readdirSync(join(process.cwd(), 'data/fuentes'))).toEqual(expect.arrayContaining(['CEIS-M1-P1', 'CEIS-M1-P3']));
  });
});

describe('supuestos prácticos: procedencia', () => {
  it('los 10 casos (65 preguntas) quedan fuera de la vista del alumno hasta acreditar revisión humana', () => {
    expect(Object.keys(PROCEDENCIA_SUPUESTOS).sort()).toEqual(SUPUESTOS_INDEX.map((s) => s.id).sort());
    expect(SUPUESTOS_INDEX.reduce((n, s) => n + s.numPreguntas, 0)).toBe(65);
    expect(getVisibleSupuestos()).toEqual([]);
  });
});
