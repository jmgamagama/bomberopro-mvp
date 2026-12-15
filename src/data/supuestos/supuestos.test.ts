// @vitest-environment jsdom
// Supuestos prácticos: contenido auditado, índice coherente, corrección local y revisión.
import '../../test/setup';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROCEDENCIA_SUPUESTOS, isSupuestoProcedenciaPendiente } from '../derechosFuentes';
import { SUPUESTOS, SUPUESTOS_LOTE1 } from './supuestosData';
import { SUPUESTOS_LOTE2 } from './supuestosLote2';
import { SUPUESTOS_INDEX, getVisibleSupuestos, loadSupuestos } from './supuestosRegistry';
import { auditSupuesto, auditSupuestos, evaluarOperacion } from './supuestosAudit';
import {
  SUPUESTOS_STORAGE_KEY,
  corregirSupuesto,
  esCorrecta,
  guardarResultado,
  leerUltimosResultados,
  parseNumeroUsuario,
} from './supuestosCorreccion';
import { REVIEWED_DECKS } from '../recallReviewMotivos';
import { setRevisionViewer } from '../../utils/revisionAccess';
import { resetLocalDataOwnerForTests, setLocalDataOwner } from '../../utils/localOwner';
import type { PreguntaCalculo, Supuesto } from './supuestosTypes';

function jsonFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? jsonFiles(p) : p.endsWith('.json') ? [p] : [];
  });
}

describe('contenido de los supuestos', () => {
  it('pasa la auditoría editorial sin incidencias', () => {
    expect(auditSupuestos(SUPUESTOS)).toEqual([]);
  });

  it('son 10 casos originales (3 de normativa y 7 de cálculo), con cálculos', () => {
    expect(SUPUESTOS_LOTE1).toHaveLength(3);
    expect(SUPUESTOS).toEqual([...SUPUESTOS_LOTE1, ...SUPUESTOS_LOTE2]);
    expect(SUPUESTOS).toHaveLength(10);
    expect(SUPUESTOS.every((s) => s.autoria === 'original')).toBe(true);
    expect(SUPUESTOS.flatMap((s) => s.preguntas).some((p) => p.tipo === 'calculo')).toBe(true);
  });

  it('lote 1: cada enlace citado ya se usa en las fichas de recuerdo (fuentes conocidas)', () => {
    // El lote 2 cita fuentes nuevas verificadas con curl (FUENTES_LOTE2_VERIFICADAS, supuestosLote2.test.ts).
    const corpus = jsonFiles(join(process.cwd(), 'data')).map((f) => readFileSync(f, 'utf8')).join('\n');
    for (const s of SUPUESTOS_LOTE1)
      for (const p of s.preguntas) {
        const url = p.fuente.match(/https?:\/\/\S+/)![0];
        expect(corpus.includes(url), `${p.id}: ${url}`).toBe(true);
      }
  });

  it('no cita material del CEP ni del CPEI', () => {
    const texto = JSON.stringify(SUPUESTOS).toLowerCase();
    for (const prohibido of ['cep ', 'cpei', 'cualificación en técnicas', 'academia']) expect(texto).not.toContain(prohibido);
  });

  it('el índice ligero coincide con el contenido', () => {
    expect(
      SUPUESTOS_INDEX.map(({ id, titulo, temas, numPreguntas }) => ({ id, titulo, temas, numPreguntas })),
    ).toEqual(SUPUESTOS.map((s) => ({ id: s.id, titulo: s.titulo, temas: s.temas, numPreguntas: s.preguntas.length })));
  });

  it('loadSupuestos carga el mismo contenido', async () => {
    expect(await loadSupuestos()).toBe(SUPUESTOS);
  });
});

describe('auditoría de supuestos', () => {
  const base = SUPUESTOS[2];
  it('detecta un paso de cálculo mal hecho, una opción repetida y un enlace no oficial', () => {
    const calc = base.preguntas.find((p) => p.tipo === 'calculo') as PreguntaCalculo;
    const roto: Supuesto = {
      ...base,
      temas: [3],
      preguntas: [
        { ...calc, pasos: [{ ...calc.pasos[0], resultado: 26 }] },
        { ...SUPUESTOS[0].preguntas[0], fuente: `${SUPUESTOS[0].preguntas[0].localizacion}. https://example.com/x` },
        ...(SUPUESTOS[0].preguntas[1].tipo === 'test'
          ? [{ ...SUPUESTOS[0].preguntas[1], opciones: ['a', 'a', 'b', 'c'] as const }]
          : []),
      ],
    };
    const problemas = auditSupuesto(roto).map((i) => i.problema).join(' | ');
    expect(problemas).toMatch(/fuera de la parte específica/);
    expect(problemas).toMatch(/paso 1: 20 \+ 5 ≠ 26/);
    expect(problemas).toMatch(/enlace no oficial/);
    expect(problemas).toMatch(/opciones repetidas/);
  });

  it('evaluarOperacion calcula sin eval', () => {
    expect(evaluarOperacion('2 × 160 × 60')).toBe(19200);
    expect(evaluarOperacion('(20 + 5) * 2')).toBe(50);
    expect(evaluarOperacion('7,5 / 2,5')).toBe(3);
    expect(evaluarOperacion('2 + alert(1)')).toBeNull();
  });
});

describe('corrección local', () => {
  it('parseNumeroUsuario admite formatos españoles y unidades', () => {
    expect(parseNumeroUsuario('19.200')).toBe(19200);
    expect(parseNumeroUsuario('19 200 l')).toBe(19200);
    expect(parseNumeroUsuario('30000')).toBe(30000);
    expect(parseNumeroUsuario('25 m')).toBe(25);
    expect(parseNumeroUsuario('3,5')).toBe(3.5);
    expect(parseNumeroUsuario('abc')).toBeNull();
    expect(parseNumeroUsuario('')).toBeNull();
  });

  it('corrige test y cálculo y da el resultado', () => {
    const s = SUPUESTOS[2];
    const respuestas: Record<string, number | string> = {};
    for (const p of s.preguntas) respuestas[p.id] = p.tipo === 'test' ? p.correcta : p.tipo === 'calculo' ? String(p.resultado) : '';
    expect(corregirSupuesto(s, respuestas)).toMatchObject({ aciertos: s.preguntas.length, total: s.preguntas.length, proporcion: 1 });
    const primera = s.preguntas[0];
    expect(esCorrecta(primera, '26')).toBe(false);
    expect(esCorrecta(primera, undefined)).toBe(false);
    expect(corregirSupuesto(s, {}).aciertos).toBe(0);
  });

  it('guarda el último resultado solo en este dispositivo', () => {
    window.localStorage.clear();
    resetLocalDataOwnerForTests();
    setLocalDataOwner('cuenta-a');
    guardarResultado('supuesto-x', { aciertos: 2, total: 3, proporcion: 2 / 3, porPregunta: {} }, new Date('2026-10-18T10:00:00Z'));
    expect(leerUltimosResultados()['supuesto-x']).toEqual({ aciertos: 2, total: 3, fecha: '2026-10-18T10:00:00.000Z' });
    expect(window.localStorage.getItem(`${SUPUESTOS_STORAGE_KEY}:cuenta-a`)).not.toBeNull();
    expect(window.localStorage.getItem(SUPUESTOS_STORAGE_KEY)).toBeNull();
    window.localStorage.setItem(`${SUPUESTOS_STORAGE_KEY}:cuenta-a`, '{roto');
    expect(leerUltimosResultados()).toEqual({});
  });
});

describe('aislamiento de resultados de supuestos entre cuentas', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetLocalDataOwnerForTests();
  });
  afterEach(() => resetLocalDataOwnerForTests());

  it('los resultados de Ana no aparecen al cambiar a Luis (P1 filtración entre cuentas)', () => {
    setLocalDataOwner('ana');
    guardarResultado(
      'supuesto-x',
      { aciertos: 2, total: 3, proporcion: 2 / 3, porPregunta: {} },
      new Date('2026-10-18T10:00:00Z'),
    );
    expect(leerUltimosResultados()['supuesto-x']).toEqual({
      aciertos: 2,
      total: 3,
      fecha: '2026-10-18T10:00:00.000Z',
    });

    setLocalDataOwner('luis');
    expect(leerUltimosResultados()).toEqual({});
    expect(window.localStorage.getItem(SUPUESTOS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(`${SUPUESTOS_STORAGE_KEY}:luis`)).toBeNull();
    expect(window.localStorage.getItem(`${SUPUESTOS_STORAGE_KEY}:ana`)).not.toBeNull();

    setLocalDataOwner('ana');
    expect(leerUltimosResultados()['supuesto-x']).toEqual({
      aciertos: 2,
      total: 3,
      fecha: '2026-10-18T10:00:00.000Z',
    });
  });

  it('no atribuye resultados legacy a quien inicia sesión primero', () => {
    window.localStorage.setItem(
      SUPUESTOS_STORAGE_KEY,
      JSON.stringify({ 'supuesto-de-ana': { aciertos: 1, total: 1, fecha: '2026-10-01T00:00:00.000Z' } }),
    );
    setLocalDataOwner('luis');
    expect(leerUltimosResultados()).toEqual({});
    expect(window.localStorage.getItem(SUPUESTOS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(`${SUPUESTOS_STORAGE_KEY}:luis`)).toBeNull();
    expect(window.localStorage.getItem(`${SUPUESTOS_STORAGE_KEY}:legado_sin_propietario`)).not.toBeNull();
    setLocalDataOwner('ana');
    expect(leerUltimosResultados()).toEqual({});
  });

  it('guardar directamente tampoco traspasa datos legacy entre cuentas', () => {
    window.localStorage.setItem(
      SUPUESTOS_STORAGE_KEY,
      JSON.stringify({ 'supuesto-de-ana': { aciertos: 1, total: 2, fecha: '2026-10-01T00:00:00.000Z' } }),
    );
    setLocalDataOwner('luis');
    guardarResultado('nuevo-luis', { aciertos: 2, total: 2, proporcion: 1, porPregunta: {} });
    expect(leerUltimosResultados()).toHaveProperty('nuevo-luis');
    expect(leerUltimosResultados()).not.toHaveProperty('supuesto-de-ana');
    setLocalDataOwner('ana');
    expect(leerUltimosResultados()).toEqual({});
    setLocalDataOwner('luis');
    expect(leerUltimosResultados()).toHaveProperty('nuevo-luis');
  });
});

describe('revisión por mazo', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setRevisionViewer(null);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('los lotes 1 y 2 están cotejados (10 supuestos); sin procedencia acreditada (#338) el alumno no ve ninguno', () => {
    const lote1 = ['supuesto-t21-ve-01', 'supuesto-t32-vivienda-01', 'supuesto-t33-agua-01'];
    const lote2 = [
      'supuesto-t9-hidrostatica-01',
      'supuesto-t9-pascal-arquimedes-01',
      'supuesto-t9-caudal-01',
      'supuesto-t9-bernoulli-perdidas-01',
      'supuesto-t9-descarga-chorro-01',
      'supuesto-t9-bombeo-01',
      'supuesto-t22-poleas-01',
    ];
    // PR #338 (14/12/2026): redactados y cotejados por agentes, sin revisión humana que conste (derechosFuentes.ts).
    expect(Object.keys(PROCEDENCIA_SUPUESTOS)).toEqual([...lote1, ...lote2]);
    expect([...lote1, ...lote2].every(isSupuestoProcedenciaPendiente)).toBe(true);
    expect(getVisibleSupuestos()).toEqual([]);
    const cotejados = SUPUESTOS_INDEX.filter((s) => s.revision === 'revisado');
    expect(cotejados.map((s) => s.id)).toEqual([...lote1, ...lote2]);
    expect(cotejados.map((s) => s.numPreguntas)).toEqual([7, 9, 8, 6, 6, 5, 7, 5, 6, 6]);
    expect(cotejados.reduce((n, s) => n + s.numPreguntas, 0)).toBe(65);
    for (const id of lote1) {
      expect(REVIEWED_DECKS[id]?.revision).toBe('revisado');
      expect(REVIEWED_DECKS[id]?.informe).toBe('docs/REVISION_SUPUESTOS_LOTE1_2026-11-08.md');
    }
    for (const id of lote2) {
      expect(REVIEWED_DECKS[id]?.revision).toBe('revisado');
      expect(REVIEWED_DECKS[id]?.informe).toBe('docs/REVISION_SUPUESTOS_LOTE2_2026-11-08.md');
    }
    expect(SUPUESTOS_INDEX.filter((s) => s.revision === 'pendiente')).toEqual([]);
  });

  it('el build de administrador de revisión los ve todos', () => {
    vi.stubEnv('VITE_FEATURE_REVISION_ADMIN', 'true');
    expect(getVisibleSupuestos()).toHaveLength(10);
  });
});

describe('informe de auditoría', () => {
  it('cada supuesto figura en docs/AUDITORIA_FICHAS.md y, si está revisado, con su versión al día', async () => {
    const { createHash } = await import('node:crypto');
    const { canonicalSupuestoContent } = await import('./supuestosAudit');
    const doc = readFileSync(join(process.cwd(), 'docs/AUDITORIA_FICHAS.md'), 'utf-8');
    for (const s of SUPUESTOS) {
      const row = doc.split('\n').find((l) => l.startsWith(`| ${s.id} |`));
      expect(row, `${s.id} falta en el informe`).toBeDefined();
      const idx = SUPUESTOS_INDEX.find((x) => x.id === s.id)!;
      if (idx.revision !== 'revisado') continue;
      const huella = createHash('sha256').update(canonicalSupuestoContent(s)).digest('hex').slice(0, 16);
      expect(row, `${s.id}: contenido publicado cambiado sin regenerar el informe`).toContain(`\`${huella}\``);
    }
  });
});
