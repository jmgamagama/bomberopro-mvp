/**
 * PR #338 · prepara lo que necesita el E2E de la ruta del alumno (e2e/separacion-derechos-360.cjs).
 *
 * Escribe un JSON FUERA del repositorio (ruta en el primer argumento o SENTINELAS) con:
 * - visibles: por mazo, los conceptos que debe ver el alumno (misma regla que la vista del alumno);
 * - candidatas: las fichas nuevas de la #338 cuya familia no está pendiente de derechos (las «564»);
 * - retenidas: las fichas de familias pendientes (concepto y respuesta) que NO deben aparecer en ningún artefacto;
 * - supuestos: textos distintivos de los supuestos pendientes.
 * El archivo contiene texto de fichas del repo, no de T38–T40 (que no están en el repo); no se versiona.
 */
import { writeFileSync } from 'node:fs';
import { isCardOutOfSyllabus, isCardReviewedInPendingDeck } from '../src/data/recallCardReview';
import { retenidasPorDerechos } from '../src/data/derechosFuentes';
import { FICHAS_338_POR_FAMILIA } from '../src/data/derechosFuentes338';
import { getDeckRevision } from '../src/data/recallReview';
import { RECALL_DECKS, loadRawRecallDeckCards } from '../src/data/recallRegistry';
import { SUPUESTOS } from '../src/data/supuestos/supuestosData';
import { textosDistintivosSupuesto } from './auditar-bundle-pendiente-lib';

const out = process.argv[2] ?? process.env.SENTINELAS;
if (!out) throw new Error('Indica la ruta de salida (fuera del repo) como primer argumento o en SENTINELAS.');

const delta338 = new Set(Object.values(FICHAS_338_POR_FAMILIA).flatMap((porMazo) => Object.values(porMazo).flat()));
const visibles: Record<string, { topic: string; conceptos: string[] }> = {};
const candidatas: { deck: string; id: string; concepto: string }[] = [];
const retenidas: { deck: string; id: string; concepto: string; respuesta: string }[] = [];

for (const deck of RECALL_DECKS) {
  const cards = await loadRawRecallDeckCards(deck.id);
  const revisado = getDeckRevision(deck.id) === 'revisado';
  const ret = retenidasPorDerechos(deck.id);
  const vis = cards.filter((c) => (revisado ? !isCardOutOfSyllabus(c.id) : isCardReviewedInPendingDeck(deck.id, c.id)));
  if (vis.length > 0) visibles[deck.id] = { topic: deck.topicId, conceptos: vis.map((c) => c.concepto) };
  for (const c of vis) if (delta338.has(c.id)) candidatas.push({ deck: deck.id, id: c.id, concepto: c.concepto });
  for (const c of cards) if (ret.has(c.id)) retenidas.push({ deck: deck.id, id: c.id, concepto: c.concepto, respuesta: c.respuesta });
}
const supuestos = SUPUESTOS.flatMap((s) => textosDistintivosSupuesto(s));
writeFileSync(out, JSON.stringify({ visibles, candidatas, retenidas, supuestos }));
const total = Object.values(visibles).reduce((n, d) => n + d.conceptos.length, 0);
console.log(`Centinelas: ${total} fichas visibles en ${Object.keys(visibles).length} mazos, ${candidatas.length} candidatas nuevas, ${retenidas.length} retenidas, ${supuestos.length} textos de supuestos → ${out}`);
