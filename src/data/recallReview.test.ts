// @vitest-environment jsdom
// Vista del ALUMNO (P1): solo se publican los mazos con revisión humana completa.
import '../test/setup';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { retenidasPorDerechos, totalRetenidasPorDerechos } from './derechosFuentes';
import { MAZOS_REVISADOS, getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { SUPUESTOS_INDEX } from './supuestos/supuestosRegistry';
import {
  RECALL_DECKS,
  REVIEWED_RECALL_DECKS,
  canAccessTopic,
  getAccessibleDecks,
  getRecallTopic,
  getVisibleBloques,
  getVisibleDecks,
  getVisibleTopic,
  getVisibleTopics,
  getVisibleTotalCards,
} from './recallRegistry';
import { loadRecallPoolForPlan } from './recallCards';
import {
  REVISION_ADMIN_STORAGE_KEY,
  canSeePendingDecks,
  isRevisionAdminEnabled,
  setRevisionViewer,
} from '../utils/revisionAccess';

const PUBLICADOS = ['tema1', 'tema9', 'tema15', 'tema32', 'tema2', 'tema3', 'tema4', 'tema5', 'tema6', 'tema7', 'tema8', 'tema8-lote02', 'tema10', 'tema10-lote02', 'tema11', 'tema12', 'tema12-lote02', 'tema13', 'tema13-lote02', 'tema14', 'tema14-lote02', 'tema16', 'tema16-lote02', 'tema17', 'tema17-lote02', 'tema18', 'tema18-lote02', 'tema20', 'tema20-lote02', 'tema21', 'tema21-lote02', 'tema22', 'tema22-lote02', 'tema23', 'tema23-lote02', 'tema24', 'tema24-lote02', 'tema25', 'tema25-lote02', 'tema25-lote03', 'tema26', 'tema27', 'tema27-lote02', 'tema28', 'tema28-lote02', 'tema29', 'tema30', 'tema31', 'tema33', 'tema33-lote02', 'tema34-lote01', 'tema34-lote02', 'tema34-lote03', 'tema35', 'tema36-lote01', 'tema36-lote02', 'tema36-lote03', 'tema36-lote04', 'tema36-lote05', 'tema36-lote06', 'tema36-lote07', 'tema36-lote08', 'tema37', 'tema38', 'tema39', 'tema40'];

// PR #338: un mazo revisado cuyas fichas son todas de una familia con derechos pendientes (derechosFuentes.ts) no se publica.
const PUBLICADOS_ALUMNO = PUBLICADOS.filter((id) => retenidasPorDerechos(id).size < (RECALL_DECKS.find((d) => d.id === id)?.count ?? Infinity));
const TEMA_PUBLICADO = (t: string) => PUBLICADOS_ALUMNO.some((d) => d === t || d.startsWith(`${t}-`));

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

describe('estado de revisión por mazo', () => {
  it('cada mazo del registro tiene revision y los revisados existen en el registro', () => {
    for (const deck of RECALL_DECKS) expect(['revisado', 'pendiente']).toContain(deck.revision);
    const ids = new Set([...RECALL_DECKS.map((d) => d.id), ...SUPUESTOS_INDEX.map((s) => s.id)]);
    for (const id of Object.keys(REVIEWED_DECKS)) expect(ids.has(id), id).toBe(true);
  });
  it('los ids revisados de la app (recallReview.ts) coinciden con el registro de motivos (recallReviewMotivos.ts)', () => {
    expect([...MAZOS_REVISADOS].sort()).toEqual(Object.keys(REVIEWED_DECKS).sort());
    for (const [id, r] of Object.entries(REVIEWED_DECKS)) expect(getDeckRevision(id), id).toBe(r.revision);
  });

  it('solo 35, 38, 39, 40 y los mazos revisados ficha a ficha están «revisado»', () => {
    expect(REVIEWED_RECALL_DECKS.map((d) => d.id).sort()).toEqual([...PUBLICADOS_ALUMNO].sort());
    expect(getDeckRevision('tema36-lote01')).toBe('revisado'); // 08/11/2026 (feat/mazos-cotejados): T36 lotes 01 a 08
    expect(getDeckRevision('tema16-lote02')).toBe('revisado'); // 21 de 21 literales en el RR UIT 2024, aceptado el 02/11/2026
    // T9 revisado el 08/11/2026 (feat/t9-ocultas): 84 de 84 literales (abrirT32T9T15.test.ts, tema9Ocultas.test.ts). T15 revisado el 08/11/2026 (feat/mazos-cotejados).
    expect(getDeckRevision('tema9')).toBe('revisado');
    // Mazos de los huecos del temario CEP (fuentes oficiales gratuitas). Desde el 08/11/2026 (feat/mazos-cotejados) tema15, tema21 y
    // tema21-lote02 están revisados; solo tema25-lote02 sigue pendiente (5C738625, errata «-0-0-» del BOE, decisión pendiente de José).
    for (const id of ['tema15', 'tema21', 'tema21-lote02']) expect(getDeckRevision(id), id).toBe('revisado');
    for (const id of ['tema25-lote02']) {
      expect(getDeckRevision(id)).toBe('pendiente');
      expect(RECALL_DECKS.find((d) => d.id === id)?.revision).toBe('pendiente');
    }
    // T12-, T13- y T22-lote02: revisados el 02/11/2026 (feat/insst-lotes), todas sus fichas literales del INSST.
    for (const id of ['tema12-lote02', 'tema13-lote02', 'tema22-lote02']) expect(getDeckRevision(id)).toBe('revisado');
    expect(getDeckRevision('mazo-desconocido')).toBe('pendiente');
  });
});

describe('vista del alumno', () => {
  it('no ve los mazos pendientes en ningún listado', () => {
    expect(canSeePendingDecks()).toBe(false);
    expect(getVisibleDecks().map((d) => d.id).sort()).toEqual([...PUBLICADOS_ALUMNO].sort());
    expect(getVisibleTotalCards()).toBe(4006 - totalRetenidasPorDerechos()); // #338: 3.450 con INSST, CEIS y DGT pendientes; // + 203 del T17 lote 02 (feat/t17-primeros-auxilios, 08/11/2026); + 88 del T14 lote 02 (feat/t14-prioritarios, 08/11/2026); + 81 del T24 lote 02 (feat/t24-velutina, 08/11/2026); + 66 del T18 lote 02 (feat/t18-flashover, 08/11/2026); + 90 del T20 lote 02 (feat/t20-forestales, 08/11/2026); + 80 del T8 lote 02 (feat/t8-fuego-lote02, 08/11/2026); + 16 del T9 (feat/t9-ocultas, 08/11/2026); + 1 del T21 (EF78C163, feat/mazos-cotejados, 08/11/2026)
    expect(getVisibleTopics().map((t) => t.id)).toEqual(['tema1', 'tema2', 'tema3', 'tema4', 'tema5', 'tema6', 'tema7', 'tema8', 'tema9', 'tema10', 'tema11', 'tema12', 'tema13', 'tema14', 'tema15', 'tema16', 'tema17', 'tema18', 'tema20', 'tema21', 'tema22', 'tema23', 'tema24', 'tema25', 'tema26', 'tema27', 'tema28', 'tema29', 'tema30', 'tema31', 'tema32', 'tema33', 'tema34', 'tema35', 'tema36', 'tema37', 'tema38', 'tema39', 'tema40'].filter(TEMA_PUBLICADO));
    expect(getVisibleBloques().map((b) => b.id)).toEqual(['comun', 'especifica']);
    // T16: lote 1 y, desde el 02/11/2026 (UIT aceptada), lote 2.
    expect(getVisibleTopic('tema16')!.decks.map((d) => d.id)).toEqual(['tema16', 'tema16-lote02']);
    expect(getVisibleTopic('tema10')!.count).toBe(47);
    // T36: lotes 01 a 08, y de ellos solo las fichas revisadas sueltas (recallCardReview.ts).
    expect(getVisibleTopic('tema36')!.decks.map((d) => d.id)).toEqual(['tema36-lote01', 'tema36-lote02', 'tema36-lote03', 'tema36-lote04', 'tema36-lote05', 'tema36-lote06', 'tema36-lote07', 'tema36-lote08']);
    expect(getVisibleTopic('tema36')!.count).toBe(365);
    expect(canAccessTopic(getRecallTopic('tema5')!)).toBe(true); // abierto el 02/11/2026 (feat/t5-rri)
    expect(getAccessibleDecks().every((d) => d.revision === 'revisado')).toBe(true);
  });

  it('la sesión diaria solo toma fichas de mazos revisados', async () => {
    const pool = await loadRecallPoolForPlan();
    expect(pool).toHaveLength(4006 - totalRetenidasPorDerechos()); // #338: 3.450 con INSST, CEIS y DGT pendientes; // + 203 del T17 lote 02 (feat/t17-primeros-auxilios, 08/11/2026); + 88 del T14 lote 02 (feat/t14-prioritarios, 08/11/2026); + 81 del T24 lote 02 (feat/t24-velutina, 08/11/2026); + 66 del T18 lote 02 (feat/t18-flashover, 08/11/2026); + 90 del T20 lote 02 (feat/t20-forestales, 08/11/2026); 3.346 + 80 del T8 lote 02 (feat/t8-fuego-lote02, 08/11/2026)
    expect(pool.every((c) => c.revision === 'revisado')).toBe(true);
    expect(new Set(pool.map((c) => c.deckId))).toEqual(new Set(PUBLICADOS_ALUMNO));
  });
});

describe('propietario y admin de revisión', () => {
  it('el propietario (id o email en VITE_REVISION_OWNERS) ve también los pendientes', () => {
    vi.stubEnv('VITE_REVISION_OWNERS', 'owner-uuid, jm@example.com');
    setRevisionViewer({ id: 'otra-cuenta', email: 'alumno@example.com' });
    expect(canSeePendingDecks()).toBe(false);
    setRevisionViewer({ id: 'owner-uuid' });
    expect(canSeePendingDecks()).toBe(true);
    expect(getVisibleDecks()).toHaveLength(RECALL_DECKS.length);
    setRevisionViewer({ id: 'x', email: 'JM@example.com' });
    expect(canSeePendingDecks()).toBe(true);
    // Sin sesión no hay propietario aunque el email coincida.
    setRevisionViewer({ id: null, email: 'jm@example.com' });
    expect(canSeePendingDecks()).toBe(false);
  });

  it('VITE_FEATURE_REVISION_ADMIN=true muestra todo', () => {
    vi.stubEnv('VITE_FEATURE_REVISION_ADMIN', 'true');
    expect(isRevisionAdminEnabled()).toBe(true);
    expect(getVisibleTotalCards()).toBe(RECALL_DECKS.reduce((n, d) => n + d.count, 0));
  });

  it('la clave de localStorage solo vale en desarrollo, nunca en producción', () => {
    window.localStorage.setItem(REVISION_ADMIN_STORAGE_KEY, '1');
    vi.stubEnv('DEV', true);
    expect(isRevisionAdminEnabled()).toBe(true);
    vi.stubEnv('DEV', false);
    expect(isRevisionAdminEnabled()).toBe(false);
    expect(canSeePendingDecks()).toBe(false);
  });
});
