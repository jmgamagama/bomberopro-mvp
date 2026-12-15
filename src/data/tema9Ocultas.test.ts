import { describe, expect, it } from 'vitest';
import { isCardRetenidaPorDerechos } from './derechosFuentes';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TEMA9_RECALL_CARDS } from './tema9Recall';
import { getDeckRevision } from './recallReview';
import { REVIEWED_DECKS } from './recallReviewMotivos';
import { REVIEWED_CARDS_IN_PENDING_DECKS } from './recallCardReview';
import { isCardVisible } from './recallRegistry';

/**
 * feat/t9-ocultas (08/11/2026): las 16 fichas del T9 que seguían ocultas, cotejadas con su fuente oficial vigente
 * (scripts/verificar-fichas-literal.py → data/verificacion/t9-ocultas.json; docs/REVISION_T9_OCULTAS_2026-11-08.md).
 */
type Ficha = {
  id: string; estado: string; concepto: string; respuesta: string; fuente: string; origen: string;
  via: 'transcrita' | 'fragmentos' | 'literal_pregunta_acotada'; pagina?: number; bloque?: string;
  capa_texto?: string[]; fragmentos?: string[]; fila?: string;
};
const V = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t9-ocultas.json'), 'utf8')) as {
  rama: string; script: string; fuentes: { IDAE_BOMBAS: { url: string; sha256: string } }; fichas: Ficha[];
};
const A = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/abrir-t32-t9-t15.json'), 'utf8')) as {
  mazos: Record<string, { id: string; estado: string }[]>;
};
const card = (id: string) => TEMA9_RECALL_CARDS.find((c) => c.id === id)!;
// Misma normalización básica que el script (sin tildes, mayúsculas ni puntuación) para comprobar la unión de fragmentos.
const norm = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^0-9a-zñ%°/,.=<>≥≤]+/g, ' ').replace(/(?<=\d)[.,](?=\d)/g, 'DEC').replace(/[.,]/g, ' ').replace(/DEC/g, ',')
  .replace(/\s+/g, ' ').trim();

describe('T9 · las 16 ocultas (feat/t9-ocultas)', () => {
  it('la verificación cubre las 16, con la respuesta y la cita actuales, y las 16 se abren', () => {
    expect(V.rama).toBe('feat/t9-ocultas');
    expect(V.fuentes.IDAE_BOMBAS.sha256).toMatch(/^d9fa0d48/);
    expect(V.fichas).toHaveLength(16);
    for (const x of V.fichas) {
      expect(x.estado, x.id).toBe('abierta');
      expect(x.respuesta, x.id).toBe(card(x.id).respuesta);
      expect(x.concepto, x.id).toBe(card(x.id).concepto);
      expect(x.fuente, x.id).toBe(card(x.id).fuente);
      expect(isCardVisible('tema9', x.id), x.id).toBe(!isCardRetenidaPorDerechos(x.id));
    }
    const via = (v: Ficha['via']) => V.fichas.filter((x) => x.via === v).length;
    expect([via('transcrita'), via('fragmentos'), via('literal_pregunta_acotada')]).toEqual([11, 4, 1]);
  });

  it('T9 queda revisado: 84 de 84 «ok» en la comprobación literal y sin lista parcial', () => {
    expect(A.mazos.tema9).toHaveLength(84);
    expect(A.mazos.tema9.every((x) => x.estado === 'ok')).toBe(true);
    expect(getDeckRevision('tema9')).toBe('revisado');
    expect(REVIEWED_DECKS.tema9?.informe).toBe('docs/REVISION_T9_OCULTAS_2026-11-08.md');
    expect(REVIEWED_CARDS_IN_PENDING_DECKS.tema9).toBeUndefined();
    expect(TEMA9_RECALL_CARDS.every((c) => isCardVisible('tema9', c.id) === !isCardRetenidaPorDerechos(c.id))).toBe(true);
  });

  it('fragmentos: la respuesta es exactamente la unión de los fragmentos, sin palabras añadidas', () => {
    for (const x of V.fichas.filter((y) => y.via === 'fragmentos')) {
      expect(x.fragmentos!.length, x.id).toBeGreaterThan(1);
      expect(norm(x.respuesta), x.id).toBe(x.fragmentos!.map(norm).join(' '));
      if (x.fila) expect(norm(x.fila), x.id).toContain(norm(x.fragmentos![0]));
    }
  });

  it('transcritas desde la imagen del PDF del IDAE: página citada y formas aplanadas registradas', () => {
    for (const x of V.fichas.filter((y) => y.via === 'transcrita')) {
      expect(x.origen, x.id).toBe('IDAE');
      expect(x.fuente, x.id).toMatch(new RegExp(`Guia_Bombas_Ventiladores\\.pdf#page=${x.pagina}$`));
      expect(x.capa_texto!.length, x.id).toBeGreaterThan(0);
    }
    expect(card('CPEI-T09-OF-22662AE4').respuesta).toBe('NPSH = (pe − pv)/(ρg) + ve^2/(2g)');
    expect(card('CPEI-T09-OF-33B3CFC6').respuesta).toMatch(/^Re = ρvD\/μ, donde ρ es la densidad del fluido/);
    expect(card('CPEI-T09-OF-2A9527A7').respuesta).toBe('T (°C): 20; Presión de vapor pv: 2.344,2 Pa; 0,24 m c.a.');
  });

  it('A83C1878: la pregunta se acota al párrafo de las bombas monobloc (la respuesta no une dos párrafos)', () => {
    const c = card('CPEI-T09-OF-A83C1878');
    expect(c.concepto).toMatch(/bombas compactas o monobloc\?$/);
    expect(c.respuesta).not.toMatch(/bancada/);
    expect(c.respuesta).toMatch(/equipos contra incendios$/);
  });
});
