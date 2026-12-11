/**
 * Estado de revisión humana de cada mazo de recuerdo (P1).
 *
 * - 'revisado': TODAS las fichas del mazo se han revisado a mano (según su informe de
 *   calidad en /workspace/temaNN*_calidad.md) o el propietario lo ha decidido así
 *   (temas 35, 38, 39 y 40). El alumno lo ve publicado.
 * - 'pendiente': solo se ha revisado una muestra (normalmente 20 fichas) o ninguna a mano.
 *   Solo lo ven el propietario o un administrador de revisión (src/utils/revisionAccess.ts).
 *
 * Un mazo que no aparezca aquí se trata como 'pendiente' (lo seguro por defecto).
 * Detalle y motivos: docs/REVISION_MAZOS.md.
 */

export type RecallRevision = 'revisado' | 'pendiente';

export interface DeckReview {
  revision: RecallRevision;
  /** Por qué está en ese estado (fichas revisadas a mano / total). */
  motivo: string;
  /** Informe de calidad de origen. */
  informe: string;
}

/**
 * Mazos con revisión completa. El resto queda «pendiente de revisión». El motivo y el informe de cada uno están en
 * recallReviewMotivos.ts (`REVIEWED_DECKS`); un test comprueba que esta lista y aquel registro coinciden.
 */
export const MAZOS_REVISADOS: ReadonlySet<string> = new Set([
  'tema10-lote02',
  'tema16',
  'tema16-lote02',
  'tema17',
  'tema24',
  'tema25',
  'tema25-lote03',
  'tema20-lote02',
  'tema18-lote02',
  'tema24-lote02',
  'tema14-lote02',
  'tema17-lote02',
  'tema1',
  'tema2',
  'tema3',
  'tema6',
  'tema7',
  'tema31',
  'tema34-lote01',
  'tema34-lote02',
  'tema34-lote03',
  'tema10',
  'tema22',
  'tema22-lote02',
  'tema14',
  'tema28',
  'tema12',
  'tema12-lote02',
  'tema28-lote02',
  'tema33',
  'tema23',
  'tema13',
  'tema13-lote02',
  'tema4',
  'tema20',
  'tema23-lote02',
  'tema29',
  'tema30',
  'tema8',
  'tema8-lote02',
  'tema32',
  'tema26',
  'tema27',
  'tema27-lote02',
  'tema33-lote02',
  'tema35',
  'tema37',
  'tema11',
  'tema18',
  'tema5',
  'tema9',
  // 08/11/2026 (feat/mazos-cotejados): mazos con todas sus fichas cotejadas una a una (o retiradas por fuera del epígrafe).
  'tema15',
  'tema21',
  'tema21-lote02',
  'tema36-lote01',
  'tema36-lote02',
  'tema36-lote03',
  'tema36-lote04',
  'tema36-lote05',
  'tema36-lote06',
  'tema36-lote07',
  'tema36-lote08',
  'tema38',
  'tema39',
  'tema40',
  // 08/11/2026 (feat/supuestos-lote1): lote 1 de supuestos prácticos cotejado pregunta a pregunta.
  'supuesto-t21-ve-01',
  'supuesto-t32-vivienda-01',
  'supuesto-t33-agua-01',
  // 08/11/2026 (feat/supuestos-lote2): lote 2 de supuestos prácticos (T9 y T22) cotejado pregunta a pregunta.
  'supuesto-t9-hidrostatica-01',
  'supuesto-t9-pascal-arquimedes-01',
  'supuesto-t9-caudal-01',
  'supuesto-t9-bernoulli-perdidas-01',
  'supuesto-t9-descarga-chorro-01',
  'supuesto-t9-bombeo-01',
  'supuesto-t22-poleas-01',
]);

/** Estado de revisión de un mazo (`pendiente` si no consta revisión completa). */
export function getDeckRevision(deckId: string): RecallRevision {
  return MAZOS_REVISADOS.has(deckId) ? 'revisado' : 'pendiente';
}
