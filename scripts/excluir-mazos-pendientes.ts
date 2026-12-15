/**
 * C1 (auditoría 26/10/2026), paso 1: los mazos «pendientes de revisión» NO viajan en el bundle de producción.
 *
 * Antes, las 3.402 fichas (incluidas las 2.598 de mazos pendientes) iban en el JS público y el service
 * worker las precacheaba; el filtro `isDeckVisible` era solo de interfaz. Este plugin de Vite sustituye,
 * en `vite build`, cada módulo de un mazo pendiente por un stub con las mismas exportaciones vacías.
 *
 * - `vite dev` y Vitest no usan el plugin (apply: 'build').
 * - Una build interna de revisión puede incluirlos con VITE_INCLUDE_PENDING_DECKS=true.
 * - Los supuestos prácticos sin revisión o sin procedencia acreditada se quitan de sus módulos (y de su índice) en la build.
 * - Los mazos revisados (gratis o Pro) siguen en el bundle. Paso 2 pendiente: servir las fichas desde el
 *   servidor con comprobación de plan (ver audit/2026-10-26.md, ticket #1).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import type { Plugin } from 'vite';
import { getDeckRevision } from '../src/data/recallReview';
import { REVIEWED_CARDS_IN_PENDING_DECKS } from '../src/data/recallCardReview';
import { isSupuestoProcedenciaPendiente, retenidasPorDerechos } from '../src/data/derechosFuentes';

/** Extrae de recallRegistry.ts el par (id de mazo → módulo) de cada entrada de DECK_SOURCES. */
export function deckModulesFromRegistry(source: string): { deckId: string; module: string }[] {
  const out: { deckId: string; module: string }[] = [];
  // `load` puede llevar delante una bandera de servidor (PRO_DECKS_FROM_SERVER / INTERNAL_DECKS_FROM_SERVER
  // ? serverOnlyDeck() | tema39PublicoMasServidor() : …).
  const re = /meta:\s*\{([^{}]*?)\},\s*load:\s*\(\)\s*=>\s*(?:[A-Z_]+_FROM_SERVER\s*\?\s*\w+\(\)\s*:\s*)?import\('\.\/([\w-]+)'\)/g;
  for (const m of source.matchAll(re)) {
    const tema = /tema:\s*(\d+)/.exec(m[1])?.[1];
    const lote = /lote:\s*['"]([\w-]+)['"]/.exec(m[1])?.[1];
    if (!tema) continue;
    out.push({ deckId: `tema${tema}${lote ? `-${lote}` : ''}`, module: m[2] });
  }
  return out;
}

/** Módulos (sin extensión) de los mazos pendientes de revisión. */
export function pendingDeckModules(source: string): Set<string> {
  return new Set(deckModulesFromRegistry(source).filter((d) => getDeckRevision(d.deckId) !== 'revisado').map((d) => d.module));
}

/** Revisadas sueltas de un mazo pendiente que viajan en el bundle: sin las retenidas por derechos (#338). */
function sueltasEnBundle(deckId: string): readonly string[] {
  const retenidas = retenidasPorDerechos(deckId);
  return (REVIEWED_CARDS_IN_PENDING_DECKS[deckId] ?? []).filter((id) => !retenidas.has(id));
}

/** Mazo pendiente (por módulo) → ids de sus fichas revisadas sueltas, que sí viajan en el bundle. */
export function partialDeckModules(source: string): Map<string, readonly string[]> {
  return new Map(
    deckModulesFromRegistry(source)
      .filter((d) => getDeckRevision(d.deckId) !== 'revisado' && sueltasEnBundle(d.deckId).length)
      .map((d) => [d.module, sueltasEnBundle(d.deckId)]),
  );
}

/**
 * PR #338: mazo revisado (por módulo) → ids retenidos por derechos de su fuente (derechosFuentes.ts). Esas fichas
 * no viajan en el bundle de producción; el resto del mazo sí.
 */
export function retainedDeckModules(source: string): Map<string, readonly string[]> {
  return new Map(
    deckModulesFromRegistry(source)
      .filter((d) => getDeckRevision(d.deckId) === 'revisado' && retenidasPorDerechos(d.deckId).size > 0)
      .map((d) => [d.module, [...retenidasPorDerechos(d.deckId)]]),
  );
}

/** Stub de un mazo revisado: mismas exportaciones y todas sus fichas MENOS las retenidas por derechos. */
export function dropStubFor(original: string, drop: readonly string[]): string {
  const ids = new Set(drop);
  const names = [...original.matchAll(/export const (\w+)/g)].map((m) => m[1]);
  return names.map((n) => {
    if (!/CARDS$/.test(n)) return `export const ${n} = {};`;
    const arr = original.indexOf('= [', original.indexOf(`export const ${n}`)) + 2;
    const end = original.indexOf('\n];', arr);
    const cards = (JSON.parse(original.slice(arr, end + 2)) as { id: string }[]).filter((c) => !ids.has(c.id));
    return `export const ${n} = ${JSON.stringify(cards)};`;
  }).join('\n') + '\n';
}

/** Stub parcial: mismas exportaciones, y en el array de fichas SOLO las revisadas sueltas. */
export function partialStubFor(original: string, keep: readonly string[]): string {
  const ids = new Set(keep);
  const names = [...original.matchAll(/export const (\w+)/g)].map((m) => m[1]);
  return names.map((n) => {
    if (!/CARDS$/.test(n)) return `export const ${n} = {};`;
    const start = original.indexOf('= [', original.indexOf(`export const ${n}`)) + 2;
    const end = original.indexOf('\n];', start);
    const cards = (JSON.parse(original.slice(start, end + 2)) as { id: string }[]).filter((c) => ids.has(c.id));
    return `export const ${n} = ${JSON.stringify(cards)};`;
  }).join('\n') + '\n';
}

/**
 * PR #338 (revisión de Codex del 14/12): los supuestos prácticos también se excluyen del artefacto, no solo del menú.
 * Un supuesto no se distribuye si no está revisado o si su procedencia está pendiente (derechosFuentes.ts).
 */
const SUPUESTOS_DIR = ['src', 'data', 'supuestos'];

/** Ids del índice de supuestos (supuestosRegistry.ts). */
export function supuestosDelIndice(registrySource: string): string[] {
  return [...registrySource.matchAll(/\{\s*id:\s*'([\w-]+)',\s*titulo:/g)].map((m) => m[1]);
}

/** Supuestos que NO deben viajar en el build: no revisados o con procedencia pendiente. */
export function supuestosNoDistribuibles(supuestosRegistrySource: string): Set<string> {
  return new Set(supuestosDelIndice(supuestosRegistrySource).filter((id) => getDeckRevision(id) !== 'revisado' || isSupuestoProcedenciaPendiente(id)));
}

/**
 * Quita de un módulo TypeScript cada objeto de un array de primer nivel cuya propiedad `id` sea uno de `drop`
 * (los datos de supuestos y su índice). Usa el árbol sintáctico, no expresiones regulares sobre el texto.
 * Devuelve el código sin esos objetos y los ids quitados. El archivo del repo no se modifica.
 */
export function dropSupuestosFrom(source: string, drop: ReadonlySet<string>): { code: string; removed: string[] } {
  const sf = ts.createSourceFile('modulo.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const cuts: { start: number; end: number; id: string }[] = [];
  const idOf = (el: ts.ObjectLiteralExpression): string | undefined => {
    for (const p of el.properties) {
      if (ts.isPropertyAssignment(p) && p.name.getText(sf) === 'id' && ts.isStringLiteralLike(p.initializer)) return p.initializer.text;
    }
    return undefined;
  };
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const decl of st.declarationList.declarations) {
      const init = decl.initializer;
      if (!init || !ts.isArrayLiteralExpression(init)) continue;
      for (const el of init.elements) {
        if (!ts.isObjectLiteralExpression(el)) continue;
        const id = idOf(el);
        if (!id || !drop.has(id)) continue;
        // Quita el objeto (con sus comentarios previos) y la coma que lo sigue.
        const end = source[el.getEnd()] === ',' ? el.getEnd() + 1 : el.getEnd();
        cuts.push({ start: el.getFullStart(), end, id });
      }
    }
  }
  let code = source;
  for (const c of cuts.sort((a, b) => b.start - a.start)) code = code.slice(0, c.start) + code.slice(c.end);
  return { code, removed: cuts.map((c) => c.id) };
}

/** Código del stub: mismas exportaciones, sin fichas. */
export function stubFor(original: string): string {
  const names = [...original.matchAll(/export const (\w+)/g)].map((m) => m[1]);
  return names.map((n) => `export const ${n} = ${/CARDS$/.test(n) ? '[]' : '{}'};`).join('\n') + '\n';
}

export function excluirMazosPendientes(opts: { include?: boolean; root?: string } = {}): Plugin {
  const root = opts.root ?? process.cwd();
  const dataDir = path.join(root, 'src', 'data');
  let pending = new Set<string>();
  let partial = new Map<string, readonly string[]>();
  let retained = new Map<string, readonly string[]>();
  let supuestosFuera = new Set<string>();
  const supuestosDir = path.join(root, ...SUPUESTOS_DIR);
  return {
    name: 'bomberopro-excluir-mazos-pendientes',
    apply: 'build',
    enforce: 'pre',
    buildStart() {
      const registry = readFileSync(path.join(dataDir, 'recallRegistry.ts'), 'utf8');
      pending = opts.include ? new Set() : pendingDeckModules(registry);
      partial = opts.include ? new Map() : partialDeckModules(registry);
      retained = opts.include ? new Map() : retainedDeckModules(registry);
      supuestosFuera = opts.include ? new Set() : supuestosNoDistribuibles(readFileSync(path.join(supuestosDir, 'supuestosRegistry.ts'), 'utf8'));
    },
    load(id) {
      const file = id.split('?')[0];
      if (path.dirname(file) === supuestosDir && supuestosFuera.size > 0 && /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file)) {
        const { code, removed } = dropSupuestosFrom(readFileSync(file, 'utf8'), supuestosFuera);
        return removed.length > 0 ? code : null;
      }
      if (path.dirname(file) !== dataDir) return null;
      const mod = path.basename(file).replace(/\.tsx?$/, '');
      const drop = retained.get(mod);
      if (drop) return dropStubFor(readFileSync(file, 'utf8'), drop);
      if (!pending.has(mod)) return null;
      const keep = partial.get(mod);
      return keep ? partialStubFor(readFileSync(file, 'utf8'), keep) : stubFor(readFileSync(file, 'utf8'));
    },
  };
}
