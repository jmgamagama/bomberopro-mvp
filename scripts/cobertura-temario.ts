/**
 * Mapa de cobertura del temario (anexo I del BOP de Badajoz n.º 135/2026) por apartado del epígrafe.
 *
 * Uso:
 *   npm run cobertura:temario                       → imprime el resumen
 *   npm run cobertura:temario -- --doc <fichero.md>  → reescribe la parte generada del informe (entre marcadores)
 *   npm run cobertura:temario -- --json <fichero>    → vuelca los datos
 *   npm run cobertura:temario -- --repo <ruta>       → mide otro checkout (p. ej. una rama sin fusionar)
 *   npm run cobertura:temario -- --muestra 120      → muestra fija (semilla 20261205) de fichas visibles de T1-T37 con
 *                                                     su apartado, para revisar a mano el acierto del clasificador
 *
 * Sin red ni base de datos: solo lee src/data/tema*Recall.ts, la revisión (recallReview, recallCardReview) y
 * public/material. Las preguntas del banco y los conceptos viven en Supabase y NO se miden aquí.
 * De los temas 38-40 (material interno del CPEI) solo se usan el id y el recuento: nunca se escribe su texto.
 * Método y margen de error: docs/COBERTURA_TEMARIO_BOP135_2026-12-05.md.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EPIGRAFES_BOP_135_2026 } from '../src/data/temarioOficialBop135';
import { APARTADOS, type ApartadoDef } from './coberturaTemarioApartados';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(opt('--repo') ?? '.');
const INTERNOS = new Set([38, 39, 40]);
/** Preguntas del test (BOP 135/2026, base de la primera prueba): 50, el 30 % de los temas 35-40. */
const PREGUNTAS = 50;
const PESO_TEMA = (t: number) => (t >= 35 ? (PREGUNTAS * 0.3) / 6 : (PREGUNTAS * 0.7) / 34);
const CUBIERTO_MIN = 3;

export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

interface Ficha { id: string; concepto: string; respuesta: string; fuente: string; localizacion: string; apartado: string }
interface FichaTema { deck: string; tema: number; visible: boolean; c: Ficha }

async function cargarFichas(): Promise<FichaTema[]> {
  const dir = `${ROOT}/src/data`;
  const imp = (f: string) => import(pathToFileURL(`${dir}/${f}`).href);
  const rev = await imp('recallReview.ts');
  const card = await imp('recallCardReview.ts');
  const out: FichaTema[] = [];
  for (const f of readdirSync(dir).filter((x) => /^tema\d+.*Recall\.ts$/.test(x)).sort()) {
    const mod = await imp(f);
    const meta = Object.entries(mod).find(([k]) => k.endsWith('_RECALL_META'))?.[1] as { tema: number; lote?: string } | undefined;
    const cards = Object.entries(mod).find(([k]) => k.endsWith('_RECALL_CARDS'))?.[1] as Ficha[] | undefined;
    if (!meta || !cards) continue; // módulos parciales (tema39PublicoRecall, tema39SosRecall) los reúne tema39Recall
    const deck = `tema${meta.tema}${meta.lote ? `-${meta.lote}` : ''}`;
    const revisado = rev.MAZOS_REVISADOS.has(deck);
    for (const c of cards) {
      const visible = revisado ? !card.isCardOutOfSyllabus(c.id) : card.isCardReviewedInPendingDeck(deck, c.id);
      out.push({ deck, tema: meta.tema, visible, c });
    }
  }
  return out;
}

const RX = new Map<string, RegExp>();
const rx = (s: string) => { let r = RX.get(s); if (!r) { r = new RegExp(s, 'm'); RX.set(s, r); } return r; };
const hits = (kw: readonly string[] | undefined, t: string) => (kw ?? []).reduce((n, k) => n + (rx(k).test(t) ? 1 : 0), 0);
const articulo = (s: string): number | undefined => {
  const m = norm(s).match(/\bart(?:iculo|\.)\s*(\d+)/);
  return m ? Number(m[1]) : undefined;
};
const enRango = (n: number | undefined, r?: ApartadoDef['art']) => n !== undefined && !!r?.some(([a, b]) => n >= a && n <= b);

/** Índice del apartado que mejor encaja (o -1). Empate: el primero en el orden del epígrafe. */
export function clasificar(tema: number, c: Ficha): number {
  const defs = APARTADOS[tema] ?? [];
  const fuerte = norm(`${c.apartado}\n${c.concepto}`);
  const debil = norm(`${c.respuesta}\n${c.localizacion}`);
  const art = articulo(c.localizacion) ?? articulo(c.concepto);
  let best = -1; let bestScore = 0;
  defs.forEach((d, i) => {
    let s = 0;
    if (d.id) s = rx(d.id).test(c.id) ? 10 + 2 * hits(d.kw, fuerte) + hits(d.kw, debil) : 0;
    else s = 2 * hits(d.kw, fuerte) + hits(d.kw, debil) + (enRango(art, d.art) ? 3 : 0) + (d.loc && rx(d.loc).test(norm(c.localizacion)) ? 5 : 0);
    if (s > bestScore) { best = i; bestScore = s; }
  });
  return best;
}

function materialTema(tema: number): string {
  const src = readFileSync(`${ROOT}/src/data/materialTemas.ts`, 'utf8');
  const m = src.match(new RegExp(`tema: ${tema},\\s*\\n\\s*nombre: ['"][^\\n]*\\n\\s*carpeta: '([^']*)'`));
  if (!m) return '';
  const d = `${ROOT}/public/material/${m[1]}`;
  if (!existsSync(d)) return '';
  return readdirSync(d).filter((f) => /-\d+-(esquema|desarrollo|completo)\.md$/.test(f)).map((f) => readFileSync(`${d}/${f}`, 'utf8')).join('\n');
}
function capasMaterial(tema: number): string {
  const src = readFileSync(`${ROOT}/src/data/materialTemas.ts`, 'utf8');
  const m = src.match(new RegExp(`tema: ${tema},\\s*\\n\\s*nombre: ['"][^\\n]*\\n\\s*carpeta: '([^']*)'`));
  if (!m || !existsSync(`${ROOT}/public/material/${m[1]}`)) return '—';
  const fs = readdirSync(`${ROOT}/public/material/${m[1]}`);
  const n = (k: string) => fs.filter((f) => f.endsWith(`${k}.md`)).length;
  return `${n('1-esquema')}/${n('2-desarrollo')}/${n('3-completo')}`;
}
/** Solo las capas del tema (limitadas al epígrafe); *-texto-oficial.md es la norma entera y no cuenta. */
function materialCubre(d: ApartadoDef, txt: string): boolean {
  if (!txt || d.id) return false;
  const t = norm(txt);
  // Al menos dos líneas que lo traten (una mención suelta no es material del apartado).
  if (d.kw?.length && d.kw[0] !== '.' && t.split('\n').filter((l) => hits(d.kw, l) > 0).length >= 2) return true;
  if (d.art) for (const m of t.matchAll(/^#+ *art(?:iculo|\.)\s*(\d+)/gm)) if (enRango(Number(m[1]), d.art)) return true;
  return false;
}

type Estado = 'cubierto' | 'débil' | 'vacío';
interface FilaApartado { tema: number; n: number; nombre: string; fichas: number; visibles: number; material: boolean; estado: Estado; peso: number; coste: number }
interface FilaTema { tema: number; total: number; visibles: number; asignadas: number; sinEncaje: number; sinEncajeVisibles: string[]; capas: string; estado: string; apartados: FilaApartado[] }

export async function medir() {
  const fichas = await cargarFichas();
  const temas: FilaTema[] = [];
  const errores: string[] = [];
  for (let t = 1; t <= 40; t++) {
    const epi = EPIGRAFES_BOP_135_2026[t].replace(/\s+/g, ' ');
    const defs = APARTADOS[t] ?? [];
    defs.forEach((d) => { if (!epi.includes(d.texto)) errores.push(`T${t}: «${d.texto}» no está en el epígrafe del BOP`); });
    const ft = fichas.filter((f) => f.tema === t);
    const cuenta = defs.map(() => ({ fichas: 0, visibles: 0 }));
    const sinEncajeVisibles: string[] = [];
    let sinEncaje = 0;
    for (const f of ft) {
      const i = clasificar(t, f.c);
      if (i < 0) { sinEncaje++; if (f.visible) sinEncajeVisibles.push(f.c.id); continue; }
      cuenta[i].fichas++; if (f.visible) cuenta[i].visibles++;
    }
    const mat = materialTema(t);
    const pesoAp = PESO_TEMA(t) / Math.max(defs.length, 1);
    const apartados = defs.map((d, i): FilaApartado => {
      const material = materialCubre(d, mat);
      const v = cuenta[i].visibles;
      const estado: Estado = v >= CUBIERTO_MIN ? 'cubierto' : v > 0 || material ? 'débil' : 'vacío';
      return { tema: t, n: i + 1, nombre: d.etiqueta ?? d.texto, ...cuenta[i], material, estado, peso: pesoAp, coste: pesoAp * (estado === 'vacío' ? 1 : estado === 'débil' ? 0.5 : 0) };
    });
    // «todos» = cada apartado tiene al menos CUBIERTO_MIN fichas visibles. No significa tema terminado ni revisado a fondo.
    const estado = apartados.every((a) => a.estado === 'cubierto') ? 'todos' : apartados.every((a) => a.estado === 'vacío') ? 'ninguno' : 'parte';
    temas.push({ tema: t, total: ft.length, visibles: ft.filter((f) => f.visible).length, asignadas: ft.length - sinEncaje, sinEncaje, sinEncajeVisibles, capas: capasMaterial(t), estado, apartados });
  }
  if (errores.length) throw new Error(errores.join('\n'));
  return { temas, total: fichas.length, visibles: fichas.filter((f) => f.visible).length };
}

const f2 = (n: number) => n.toFixed(2).replace('.', ',');

export function markdown(r: Awaited<ReturnType<typeof medir>>): string {
  const L: string[] = [];
  const aps = r.temas.flatMap((t) => t.apartados);
  const cnt = (e: string) => r.temas.filter((t) => t.estado === e).length;
  const cntA = (e: Estado) => aps.filter((a) => a.estado === e).length;
  L.push(`Fichas leídas: **${r.total}** (visibles para el alumno: **${r.visibles}**). Temas con todos sus apartados cubiertos: ${cnt('todos')}; con parte: ${cnt('parte')}; con ninguno: ${cnt('ninguno')}. Apartados: **${aps.length}** (${cntA('cubierto')} cubiertos, ${cntA('débil')} débiles, ${cntA('vacío')} vacíos).`, '');
  L.push('### Resumen por tema', '');
  L.push('| T | Apartados cubiertos | Fichas visibles / total | Sin encaje (visibles) | Material E/D/T | Cubiertos / débiles / vacíos | Preguntas del test esperadas |');
  L.push('|---:|---|---:|---:|---|---|---:|');
  for (const t of r.temas) {
    const c = (e: Estado) => t.apartados.filter((a) => a.estado === e).length;
    L.push(`| ${t.tema} | ${t.estado} | ${t.visibles} / ${t.total} | ${t.sinEncaje} (${t.sinEncajeVisibles.length}) | ${t.capas} | ${c('cubierto')} / ${c('débil')} / ${c('vacío')} | ${f2(PESO_TEMA(t.tema))} |`);
  }
  L.push('', '### Detalle por apartado del epígrafe', '');
  L.push('«Fichas» = asignadas por el clasificador (visibles / total). «Mat.» = el material publicado del tema (esquema, desarrollo o texto oficial) lo trata. «Peso» = preguntas esperadas del test repartidas a partes iguales entre los apartados del tema.', '');
  L.push('| T.ap | Apartado (texto literal del BOP) | Fichas vis. / total | Mat. | Estado | Peso |');
  L.push('|---|---|---:|:---:|---|---:|');
  for (const a of aps) {
    const nom = a.nombre.length > 140 ? `${a.nombre.slice(0, 137)}…` : a.nombre;
    L.push(`| ${a.tema}.${a.n} | ${nom} | ${a.visibles} / ${a.fichas} | ${a.material ? 'sí' : '—'} | ${a.estado} | ${f2(a.peso)} |`);
  }
  L.push('', '### Fichas visibles que no encajan en ningún apartado de su epígrafe', '');
  L.push('Temas 38-40: solo el recuento (material interno). Lista completa con `--json`.', '');
  for (const t of r.temas.filter((x) => x.sinEncajeVisibles.length)) {
    const ids = INTERNOS.has(t.tema) ? '(ids no listados: material interno)' : t.sinEncajeVisibles.slice(0, 12).join(', ') + (t.sinEncajeVisibles.length > 12 ? ` y ${t.sinEncajeVisibles.length - 12} más` : '');
    L.push(`- T${t.tema}: ${t.sinEncajeVisibles.length} — ${ids}`);
  }
  L.push('', '### Huecos por tema: preguntas esperadas sin cobertura', '');
  L.push('Suma, por tema, del peso de sus apartados vacíos (× 1) y débiles (× 0,5). Es una cifra orientativa de cuántas de las 50 preguntas del test caerían, en promedio, en partes del tema que la app no cubre hoy.', '');
  L.push('| # | T | Preguntas esperadas del tema | Sin cobertura | Apartados vacíos |', '|---:|---:|---:|---:|---|');
  r.temas.map((t) => ({ t, coste: t.apartados.reduce((s, a) => s + a.coste, 0) })).filter((x) => x.coste > 0)
    .sort((x, y) => y.coste - x.coste || x.t.tema - y.t.tema)
    .forEach(({ t, coste }, i) => {
      const vac = t.apartados.filter((a) => a.estado === 'vacío').map((a) => `${a.tema}.${a.n}`).join(', ') || '—';
      L.push(`| ${i + 1} | ${t.tema} | ${f2(PESO_TEMA(t.tema))} | ${f2(coste)} | ${vac} |`);
    });
  const total = aps.reduce((s, a) => s + a.coste, 0);
  L.push('', `Total orientativo sin cobertura: **${f2(total)} de ${PREGUNTAS} preguntas**.`);
  return L.join('\n');
}

/** Muestra reproducible para medir a mano el acierto del clasificador (nunca incluye T38-T40). */
async function muestra(n: number) {
  const pool = (await cargarFichas()).filter((f) => f.visible && !INTERNOS.has(f.tema));
  let seed = 20261205;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const elegidas = new Set<number>();
  while (elegidas.size < Math.min(n, pool.length)) elegidas.add(Math.floor(rnd() * pool.length));
  for (const i of [...elegidas].sort((x, y) => x - y)) {
    const f = pool[i]; const k = clasificar(f.tema, f.c);
    const ap = k < 0 ? 'SIN ENCAJE' : `${f.tema}.${k + 1} ${(APARTADOS[f.tema][k].etiqueta ?? APARTADOS[f.tema][k].texto).slice(0, 60)}`;
    console.log(`${f.c.id}\t${ap}\t${f.c.concepto.replace(/\s+/g, ' ').slice(0, 140)}`);
  }
}

async function main() {
  const nm = opt('--muestra');
  if (nm) return muestra(Number(nm));
  const r = await medir();
  const md = markdown(r);
  const json = opt('--json');
  if (json) writeFileSync(json, JSON.stringify(r, null, 1));
  const doc = opt('--doc');
  if (doc) {
    const ini = '<!-- cobertura:generado:inicio -->'; const fin = '<!-- cobertura:generado:fin -->';
    const txt = readFileSync(doc, 'utf8');
    const a = txt.indexOf(ini); const b = txt.indexOf(fin);
    if (a < 0 || b < a) throw new Error(`${doc}: faltan los marcadores ${ini} / ${fin}`);
    writeFileSync(doc, `${txt.slice(0, a + ini.length)}\n${md}\n${txt.slice(b)}`);
    console.log(`${doc}: parte generada actualizada`);
  } else console.log(md);
}
main().catch((e) => { console.error(e); process.exit(1); });
