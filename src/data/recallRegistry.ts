/**
 * Registro central de mazos de recuerdo (concepto → respuesta → fuente).
 *
 * Es la ÚNICA lista de temas/lotes de la app: la pantalla «Recuerdo», la Sesión
 * diaria, la bienvenida y la página de planes leen de aquí.
 *
 * El registro solo contiene METADATOS (título, nº de fichas…). Las fichas de cada
 * mazo viven en su propio módulo y se cargan BAJO DEMANDA con `loadRecallDeckCards`
 * (import dinámico → un fichero JS por mazo en el build). Así nunca se cargan los
 * 528 del tema 36 en un solo módulo, ni los 9.392 conceptos de MIRA, y no hay
 * preguntas tipo test.
 *
 * Para añadir un mazo nuevo:
 *   1. crea src/data/<mazo>Recall.ts con `<MAZO>_RECALL_META` y `<MAZO>_RECALL_CARDS`
 *      (mismo formato que los existentes);
 *   2. añade UNA entrada a DECK_SOURCES con sus metadatos y su `load` (import dinámico).
 *   Los tests comprueban que los metadatos coinciden con los del módulo.
 */

import { canAccessDeck, getPlan, PLAN_LIMITS, type Plan } from '../utils/plan';
import { getDeckRevision, type RecallRevision } from './recallReview';
import { canSeePendingDecks, pendingDecksBundled } from '../utils/revisionAccess';
import { clearServerDeckCache, readServerDeckCache, saveServerDeckCache } from './serverDeckCache';
import { getLocalDataOwner } from '../utils/localOwner';
import { isCardOutOfSyllabus, isCardReviewedInPendingDeck, outOfSyllabusCount, reviewedCardCount } from './recallCardReview';
import { retenidasPorDerechos } from './derechosFuentes';

/**
 * C1, paso 2 (auditoría 2026-10-26; migración 38): con VITE_PRO_DECKS_FROM_SERVER=true el build
 * SOLO empaqueta los mazos gratis (PLAN_LIMITS.free). Vite sustituye la bandera por una constante y
 * Rollup elimina los `import()` de los mazos Pro: sus fichas se piden a `get_recall_deck_cards`,
 * que comprueba el plan en el servidor. Desactivada por defecto hasta cargar las fichas en
 * `recall_cards` (paso pendiente): sin ella todo sigue como antes.
 */
const PRO_DECKS_FROM_SERVER = import.meta.env.VITE_PRO_DECKS_FROM_SERVER === 'true';

/**
 * Material interno del CPEI (no publicado en boletín): T38 (ITF), la parte SOS del T39 y T40 (PT01, PT03).
 * Con VITE_INTERNAL_DECKS_FROM_SERVER=true (o con la bandera Pro, que la implica) esas fichas NO entran
 * en el bundle: Vite sustituye la bandera por una constante y Rollup elimina sus `import()`. Las 107
 * fichas públicas del T39 (protocolo del BOP 224/2025) siguen en el cliente. Desactivada por defecto.
 * Activación y carga de `recall_cards`: docs/MAZOS_INTERNOS_SERVIDOR.md.
 */
const INTERNAL_DECKS_FROM_SERVER = PRO_DECKS_FROM_SERVER || import.meta.env.VITE_INTERNAL_DECKS_FROM_SERVER === 'true';

/** Mazos cuyo contenido (todo o en parte) es material interno; ver INTERNAL_DECKS_FROM_SERVER. */
export const INTERNAL_DECK_IDS: readonly string[] = ['tema38', 'tema39', 'tema40'];
/** Mazos internos solo en parte: el cliente lleva la parte pública y pide al servidor el resto. */
const PARTIAL_INTERNAL_DECK_IDS: readonly string[] = ['tema39'];

function serverOnlyDeck(): Promise<readonly RecallSourceCard[]> {
  return Promise.reject(new Error('Mazo Pro: se sirve desde el servidor.'));
}

/** Cargas incompletas (p. ej. solo la parte pública del T39 sin conexión): no se cachean ni se cuentan. */
const INCOMPLETE_LOADS = new WeakSet<readonly RecallSourceCard[]>();

/**
 * Fichas de un mazo desde el servidor (el servidor decide si el plan da acceso). Si la petición falla
 * (sin red, sesión caducada…), se usa la última copia descargada por ESTA cuenta en este dispositivo.
 */
export async function loadServerDeckCards(deckId: string): Promise<readonly RecallSourceCard[]> {
  try {
    const { supabase } = await import('../lib/supabase');
    if (!supabase) throw new Error('Sin conexión con el servidor: los mazos Pro no están disponibles sin conexión.');
    const { data, error } = await supabase.rpc('get_recall_deck_cards', { p_deck_id: deckId });
    if (error) throw error;
    const cards = (data ?? []) as RecallSourceCard[];
    saveServerDeckCache(deckId, cards);
    return cards;
  } catch (err) {
    // QA #333: si el servidor dice que la cuenta ya no tiene plan, su copia offline deja de valer.
    if (isPlanRequired(err)) {
      clearServerDeckCache(deckId);
      throw err;
    }
    const cached = readServerDeckCache(deckId);
    if (cached) return cached;
    throw err;
  }
}

function isPlanRequired(err: unknown): boolean {
  return !!err && typeof err === 'object' && /plan_required/.test(String((err as { message?: unknown }).message ?? ''));
}

/** T39 con la bandera de mazos internos: parte pública del bundle + parte SOS del servidor (o de la caché). */
async function loadPartialInternalDeck(
  deckId: string,
  loadPublic: () => Promise<readonly RecallSourceCard[]>,
): Promise<readonly RecallSourceCard[]> {
  const publicCards = await loadPublic();
  let serverCards: readonly RecallSourceCard[] = [];
  let complete = true;
  try {
    serverCards = await loadServerDeckCards(deckId);
    // QA #333: recall_cards aún vacía (bandera activada antes de la carga): se degrada a la parte pública.
    if (serverCards.length === 0) complete = false;
  } catch {
    complete = false; // sin cuenta, sin plan o sin red y sin copia: el alumno estudia la parte pública
  }
  const byId = new Map<string, RecallSourceCard>();
  for (const c of [...publicCards, ...serverCards]) byId.set(c.id, c);
  const merged = [...byId.values()].sort((a, b) => a.orden - b.orden);
  if (!complete) INCOMPLETE_LOADS.add(merged);
  return merged;
}

/**
 * ¿Se empaqueta este mazo (entero) en el cliente? Con la bandera Pro, solo los gratis. Con la de
 * mazos internos, todos menos los internos; los internos parciales (T39) se resuelven en su `load`.
 */
export function isDeckBundled(
  deckId: string,
  fromServer: boolean = PRO_DECKS_FROM_SERVER,
  internalFromServer: boolean = INTERNAL_DECKS_FROM_SERVER || fromServer,
): boolean {
  if (internalFromServer && INTERNAL_DECK_IDS.includes(deckId)) return PARTIAL_INTERNAL_DECK_IDS.includes(deckId) && !fromServer;
  if (!fromServer) return true;
  const free = PLAN_LIMITS.free.deckIds;
  return free !== 'all' && free.includes(deckId);
}

/**
 * ¿Depende este mazo (todo o en parte) del servidor? Sus fichas descargadas pertenecen a la cuenta que
 * las pidió: no se reutilizan en memoria para otra cuenta ni para el invitado (QA #333).
 */
export function isServerServedDeck(deckId: string): boolean {
  return (INTERNAL_DECKS_FROM_SERVER && INTERNAL_DECK_IDS.includes(deckId)) || !isDeckBundled(deckId);
}

export type { RecallRevision } from './recallReview';

/** Ficha de recuerdo tal como viene de los JSON limpios de cada tema. */
export interface RecallSourceCard {
  id: string;
  orden: number;
  concepto: string;
  respuesta: string;
  fuente: string;
  localizacion: string;
  apartado: string;
}

interface RecallDeckMeta {
  tema: number;
  lote?: string;
  title: string;
  count: number;
  source: string;
}

interface DeckSource {
  meta: RecallDeckMeta;
  load: () => Promise<readonly RecallSourceCard[]>;
}

export interface RecallDeck {
  /** Identificador estable: `tema40`, `tema36-lote01`… */
  id: string;
  /** Tema al que pertenece (`tema36`): agrupa los lotes en la interfaz. */
  topicId: string;
  tema: number;
  lote?: string;
  /** Etiqueta corta: `T40`, `T36·1`… */
  shortLabel: string;
  /** Etiqueta corta dentro de su tema: `Lote 1` (o la de `shortLabel` si no hay lotes). */
  loteLabel: string;
  /** Nombre legible: `tema 40`, `tema 36 lote 01`. */
  label: string;
  title: string;
  /** Nombre sin el prefijo «Tema N · » (para listas y selectores). */
  name: string;
  /** Procedencia de los datos (uso interno; no se muestra al opositor). */
  source: string;
  count: number;
  /** Revisión humana: solo los 'revisado' se publican al alumno (src/data/recallReview.ts). */
  revision: RecallRevision;
  /** Solo en la vista del alumno: mazo pendiente del que se publican únicamente sus fichas revisadas sueltas. */
  parcial?: boolean;
}

/** Bloque del temario (BOP Badajoz n.º 135/2026, anexo I): temas 1-7 parte común, 8-40 parte específica. */
export type RecallBloqueId = 'comun' | 'especifica';

export interface RecallTopic {
  /** `tema35`, `tema36`… */
  id: string;
  tema: number;
  bloque: RecallBloqueId;
  shortLabel: string;
  /** «Tema 36 (todos los lotes)» si tiene lotes; si no, el título del mazo. */
  title: string;
  name: string;
  count: number;
  decks: readonly RecallDeck[];
}

/** Nombre de los temas que se cargan por lotes (bloque del temario, tema36_lotes.md). */
// Nombre corto (del Anexo I de las bases, data/temario/cpei-badajoz-2026-anexo1.md) para los temas con varios lotes.
const TOPIC_NAMES: Record<number, string> = {
  10: 'El agua: abastecimiento, hidrantes, BIE, mangueras y lanzas',
  12: 'Mecanismos de extinción, agentes extintores y extintores portátiles',
  13: 'Equipos de protección individual para bomberos',
  16: 'Material de comunicaciones y fundamentos de las comunicaciones',
  21: 'Accidentes de tráfico y excarcelación',
  22: 'Rescate en altura y espacios confinados',
  23: 'Intervención en inundaciones, ríos y riadas',
  25: 'Mercancías peligrosas (ADR)',
  27: 'Edificios y construcciones: elementos estructurales y cargas',
  28: 'Electricidad',
  33: 'Reglamento de instalaciones de protección contra incendios (RD 513/2017)',
  34: 'Reglamento de seguridad contra incendios en los establecimientos industriales (RD 164/2025)',
  36: 'Territorio de la provincia de Badajoz: municipios, límites, orografía e hidrografía',
};

/** T39 con mazos internos en servidor: solo el módulo público viaja en el bundle. */
function tema39PublicoMasServidor(): Promise<readonly RecallSourceCard[]> {
  return loadPartialInternalDeck('tema39', () => import('./tema39PublicoRecall').then((m) => m.TEMA39_PUBLICO_RECALL_CARDS));
}

const DECK_SOURCES: readonly DeckSource[] = [
  {
    meta: {
      tema: 23,
      lote: 'lote02',
      title: "Tema 23 · lote 2: áreas inundables (RDPH, RD 903/2010 y Directriz Básica de inundaciones 2026)",
      count: 23,
      source: "Hueco «áreas inundables» · RDPH (BOE-A-1986-10638, consolidado a 03/06/2026), RD 903/2010 (BOE-A-2010-11184) y Directriz Básica de inundaciones 2026 (BOE-A-2026-9160)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema23Lote02Recall').then((m) => m.TEMA23_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 33,
      lote: 'lote02',
      title: "Tema 33 · lote 2: mantenimiento e inspección de las instalaciones de protección contra incendios (RIPCI, arts. 21-22 y anexo II; RD 809/2021)",
      count: 30,
      source: "Hueco «mantenimiento» · RIPCI (BOE-A-2017-6606, consolidado a 03/09/2025) y Reglamento de equipos a presión RD 809/2021 (BOE-A-2021-16407)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema33Lote02Recall').then((m) => m.TEMA33_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 27,
      lote: 'lote02',
      title: "Tema 27 · lote 2: respuesta de los elementos constructivos al fuego (CTE DB SI: SI 6, SI 1 y anejo A; RD 842/2013)",
      count: 30,
      source: "Hueco «respuesta de los elementos constructivos al fuego» · CTE DB SI (codigotecnico.org, consolidado hasta RD 164/2025) y RD 842/2013 (BOE-A-2013-12323)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema27Lote02Recall').then((m) => m.TEMA27_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 25,
      lote: 'lote02',
      title: "Tema 25 · lote 2: clasificación ADR 2025 (clases 1 a 9, divisiones, subdivisiones y criterios de cada clase)",
      count: 68,
      source: "Huecos de clasificación · ADR 2025, Anejo A, caps. 2.1 y 2.2 (BOE-A-2025-77, BOE nº 3 de 03/01/2025); páginas publicadas como imagen, leídas una a una",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema25Lote02Recall').then((m) => m.TEMA25_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 25,
      lote: 'lote03',
      title: "Tema 25 · lote 3: explosiones físicas, BLEVE y boilover (INSST NTP 293 y 294, Enciclopedia OIT cap. 41 y RD 656/2017)",
      count: 52,
      source: "INSST (NTP 293, NTP 294 y Enciclopedia OIT cap. 41) y RD 656/2017 ITC MIE APQ-1 art. 24 (BOE-A-2017-8755); fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema25Lote03Recall').then((m) => m.TEMA25_LOTE03_RECALL_CARDS),
  },
  {
    meta: {
      tema: 28,
      lote: 'lote02',
      title: "Tema 28 · lote 2: alumbrado público, puesta a tierra, contactos, alta tensión y efectos de la corriente (REBT, RD 337/2014, RD 614/2001 y NTP 400)",
      count: 74,
      source: "Huecos CEP 38 · REBT (ITC-BT-09, 18 y 24), RD 337/2014 (ITC-RAT 01, 14 y 15), RD 614/2001 y NTP 400 (INSST); boe.es e insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema28Lote02Recall').then((m) => m.TEMA28_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 21,
      lote: 'lote02',
      title: "Tema 21 · lote 2: técnicas de corte y vehículos eléctricos, híbridos y a gas (Manual básico de rescate, DGT)",
      count: 73,
      source: "Huecos CEP · Manual básico de rescate en accidentes de tráfico (DGT-APRAT, 2019), dgt.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema21Lote02Recall').then((m) => m.TEMA21_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 15,
      title: "Tema 15 · Material de rescate: eslingas y accesorios de elevación, máquinas y herramientas portátiles, generadores (fuentes oficiales gratuitas: INSST, RD 1644/2008, RD 1215/1997 e ITC-BT-40)",
      count: 92,
      source: "Huecos CEP · INSST (NTP 221, 841 y 842; Guía técnica de equipos de trabajo), RD 1644/2008, RD 1215/1997 y REBT ITC-BT-40; boe.es e insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema15Recall').then((m) => m.TEMA15_RECALL_CARDS),
  },
  {
    meta: {
      tema: 13,
      lote: 'lote02',
      title: "Tema 13 · lote 2: protección respiratoria y equipos autónomos (INSST: NTP 787, fichas de selección y uso y Guía técnica de EPI)",
      count: 47,
      source: "Huecos CEP · INSST (NTP 787, FSU Filtros, FSU Equipos respiratorios aislantes y Guía técnica de EPI), insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema13Lote02Recall').then((m) => m.TEMA13_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 10,
      lote: 'lote02',
      title: "Tema 10 · lote 2: abastecimiento de agua y uso de BIE (NTP 420 y NTP 1035 del INSST)",
      count: 13,
      source: "Fase 5 · INSST, NTP 420 (1996) y NTP 1035 (2015), insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema10Lote02Recall').then((m) => m.TEMA10_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 12,
      lote: 'lote02',
      title: "Tema 12 · lote 2: métodos de extinción y uso de extintores (NTP 99 y NTP 536 del INSST)",
      count: 23,
      source: "Fase 5 · INSST, NTP 99 (1984) y NTP 536 (1999), insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema12Lote02Recall').then((m) => m.TEMA12_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 22,
      lote: 'lote02',
      title: "Tema 22 · lote 2: anclajes, líneas de vida, factor de caída y sistemas anticaídas (NTP 809, 843, 1170 y 1218 del INSST)",
      count: 27,
      source: "Fase 5 · INSST, NTP 809 (2008), NTP 843 (2009), NTP 1170 (2022) y NTP 1218 (2025), insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema22Lote02Recall').then((m) => m.TEMA22_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 34,
      lote: 'lote03',
      title: "Tema 34 · RD 164/2025 (RSCIEI), lote 3: requisitos constructivos (anexo II), extinción automática y control de humos (anexo III, 7 y 8) y zonas particulares (anexo IV)",
      count: 35,
      source: "Fase 5 · texto consolidado BOE-A-2025-7190 (reglamento, anexos II, III apdos. 7-8 y IV; sin modificaciones; publicado el 10/04/2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema34Lote03Recall').then((m) => m.TEMA34_LOTE03_RECALL_CARDS),
  },
  {
    meta: {
      tema: 28,
      title: "Tema 28 · Electricidad: riesgo eléctrico, redes y procedimientos (RD 614/2001, REBT y RLAT)",
      count: 29,
      source: "Fase 4 · RD 614/2001 (BOE-A-2001-11881) y REBT (BOE-A-2002-18099), sin modificaciones; publicado el 21/06/2001; RD 223/2008 (BOE-A-2008-5269), últ. act. publicada 03/09/2025",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema28Recall').then((m) => m.TEMA28_RECALL_CARDS),
  },
  {
    meta: {
      tema: 12,
      title: "Tema 12 · Mecanismos de extinción, agentes y extintores (RIPCI e INSST)",
      count: 21,
      source: "Fase 4 · RD 513/2017, RIPCI (BOE-A-2017-6606), últ. act. publicada 03/09/2025; INSST, tema «El riesgo de incendio (I)» (v. abril 2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema12Recall').then((m) => m.TEMA12_RECALL_CARDS),
  },
  {
    meta: {
      tema: 11,
      title: 'Tema 11 · Instalaciones de extinción con espuma (RIPCI, APQ-1, RSCIEI e INSST)',
      count: 57,
      source: 'RD 513/2017 RIPCI (BOE-A-2017-6606), RD 656/2017 ITC MIE APQ-1 (BOE-A-2017-8755), RD 164/2025 RSCIEI (BOE-A-2025-7190) e INSST, Enciclopedia OIT cap. 41; fichas literales',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema11Recall').then((m) => m.TEMA11_RECALL_CARDS),
  },
  {
    meta: {
      tema: 18,
      title: 'Tema 18 · Incendios estructurales (CTE DB SI e INSST)',
      count: 87,
      source: 'CTE DB SI (codigotecnico.org, versión de 4 de marzo de 2025, RD 164/2025) e INSST, Enciclopedia OIT cap. 41; fichas literales',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema18Recall').then((m) => m.TEMA18_RECALL_CARDS),
  },
  {
    meta: {
      tema: 18,
      lote: 'lote02',
      title: "Tema 18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad (Manual de incendios del CEIS Guadalajara)",
      count: 66,
      source: "CEIS Guadalajara y Grupo Tragsa, Manual de incendios v6 (2015), partes 1 y 3, licencia CC BY-NC-SA 4.0; fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema18Lote02Recall').then((m) => m.TEMA18_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 10,
      title: "Tema 10 · Abastecimiento de agua, hidrantes, BIE y columnas secas (RIPCI)",
      count: 34,
      source: "Fase 4 · RD 513/2017, RIPCI (BOE-A-2017-6606), últ. act. publicada 03/09/2025, anexo I sección 1.ª",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema10Recall').then((m) => m.TEMA10_RECALL_CARDS),
  },
  {
    meta: {
      tema: 8,
      title: "Tema 8 · Teoría del fuego y explosiones (documentos del INSST)",
      count: 25,
      source: "Fase 4 · INSST, temas oficiales del proceso selectivo: «El riesgo de incendio (I)» (v. abril 2025) y «Explosiones» (2026), insst.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema8Recall').then((m) => m.TEMA8_RECALL_CARDS),
  },
  {
    meta: {
      tema: 8,
      lote: 'lote02',
      title: "Tema 8 · lote 2: elementos del fuego, combustión, inflamabilidad, clasificación de los fuegos y explosiones (INSST, BOE y MITECO)",
      count: 80,
      source: "INSST (Temas 33 y 41, Enciclopedia OIT cap. 41, NTP 379 y NTP 599), RD 656/2017 ITC MIE APQ-0 y APQ-1 (BOE-A-2017-8755), Ley 43/2003 de Montes (BOE-A-2003-21339) y MITECO; fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema8Lote02Recall').then((m) => m.TEMA8_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 9,
      title: "Tema 9 · Hidráulica: fluidos, Bernoulli, descarga, pérdidas de carga y bombas centrífugas (BOE, INSST, IDAE/MITECO, CTE, UE)",
      count: 84,
      source: "Fase 2 · fuentes oficiales: RD 2032/2009, RD 709/2015 y RIPCI (BOE), NTP 362 (INSST), guía técnica de bombas del IDAE (documento reconocido del RITE, miteco.gob.es), CTE DB HS 4 (codigotecnico.org) y Reglamento (UE) 547/2012 (EUR-Lex)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema9Recall').then((m) => m.TEMA9_RECALL_CARDS),
  },
  {
    meta: {
      tema: 14,
      title: "Tema 14 · Vehículos prioritarios y de servicios auxiliares: RGC, RGV y RD 159/2021",
      count: 24,
      source: "Fase 3 · RGC (BOE-A-2003-23514) y RGV (BOE-A-1999-1826), últ. act. publicada 26/06/2026; RD 159/2021 (BOE-A-2021-4194), últ. act. publicada 21/12/2022",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema14Recall').then((m) => m.TEMA14_RECALL_CARDS),
  },
  {
    meta: {
      tema: 14,
      lote: 'lote02',
      title: "Tema 14 · lote 2: vehículos prioritarios, señales V, auxilio en vías, terminología y permisos C1/C/C+E (BOE)",
      count: 88,
      source: "BOE, textos consolidados vigentes: RDL 6/2015 (Ley sobre Tráfico), RD 1428/2003 (Reglamento General de Circulación), RD 2822/1998 (Reglamento General de Vehículos), RD 159/2021 (auxilio en vías públicas) y RD 818/2009 (Reglamento General de Conductores); fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema14Lote02Recall').then((m) => m.TEMA14_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 16,
      lote: 'lote02',
      title: "Tema 16 · Comunicaciones, lote 2: fundamentos, servicios, estaciones y modalidades (RR UIT 2024)",
      count: 21,
      source: "Fase 3 · Reglamento de Radiocomunicaciones de la UIT, edición de 2024, vol. 1 (arts. 1 y 2), versión oficial en español",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema16Lote02Recall').then((m) => m.TEMA16_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 27,
      title: "Tema 27 · Edificación: acciones y estados límite (CTE DB SE y DB SE-AE)",
      count: 22,
      source: "Fase 3 · CTE DB SE (RD 732/2019) y DB SE-AE (Orden VIV/984/2009), textos consolidados del Ministerio en codigotecnico.org",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema27Recall').then((m) => m.TEMA27_RECALL_CARDS),
  },
  {
    meta: {
      tema: 23,
      title: "Tema 23 · Inundaciones: Plan Estatal de Protección Civil ante el Riesgo de Inundaciones",
      count: 21,
      source: "Fase 3 · texto consolidado BOE-A-2011-14277 (Plan Estatal de Inundaciones; últ. act. publicada 03/01/2020)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema23Recall').then((m) => m.TEMA23_RECALL_CARDS),
  },
  {
    meta: {
      tema: 24,
      title: "Tema 24 · Marco legal: RD 630/2013, Catálogo español de especies exóticas invasoras",
      count: 19,
      source: "Fase 3 · texto consolidado BOE-A-2013-8565 (RD 630/2013; últ. act. publicada 19/10/2026)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema24Recall').then((m) => m.TEMA24_RECALL_CARDS),
  },
  {
    meta: {
      tema: 24,
      lote: 'lote02',
      title: "Tema 24 · lote 2: enjambres, avispa velutina, intervención, EPI y marco legal (MITECO, DOE, BOE, EUR-Lex e INSST)",
      count: 81,
      source: "MITECO (Estrategia estatal del avispón asiático y memoria técnica de Vespa spp.), DOE (Orden de 29/04/2021, protocolo extremeño del avispón asiático), BOE (RD 209/2002, Ley 42/2007 y Resolución de 7/11/2024 sobre la apicultura), EUR-Lex (Reglamento de Ejecución (UE) 2016/1141) e INSST (Guía técnica de agentes biológicos, 2024); fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema24Lote02Recall').then((m) => m.TEMA24_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 20,
      title: "Tema 20 · Incendios forestales: Plan INFOEX (Decreto 132/2022, mod. 136/2024)",
      count: 24,
      source: "Fase 3 · Plan INFOEX: artículos 6, 7, 10-13 y 16 del Decreto 132/2022 en la redacción del Decreto 136/2024 (DOE nº 215, 05/11/2024)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema20Recall').then((m) => m.TEMA20_RECALL_CARDS),
  },
  {
    meta: {
      tema: 20,
      lote: 'lote02',
      title: "Tema 20 · lote 2: comportamiento, seguridad, autoprotección, táctica, autobombas y herramientas (MITECO-CLIF, INSST, BOE y DOE)",
      count: 90,
      source: "MITECO (documentos del CLIF: protocolo OACEL, normas de combate, situaciones de atención, fichas STOP y catálogo de herramientas), INSST (CNSST 2009), BOE (Ley 43/2003 de Montes, RD 38/2026 y Directriz básica de 2026) y DOE (Plan INFOEX consolidado); fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema20Lote02Recall').then((m) => m.TEMA20_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 5,
      title: "Tema 5 · Reglamento de Régimen Interno del CPEI de Badajoz",
      count: 28,
      source: "Fase 3 · Reglamento de Régimen Interno del CPEI, texto único vigente (BOP Badajoz nº 149, anuncio 5370/2012, 06/08/2012)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema5Recall').then((m) => m.TEMA5_RECALL_CARDS),
  },
  {
    meta: {
      tema: 4,
      title: "Tema 4 · Estructura orgánica de la Diputación de Badajoz (acuerdo de 29/10/2025)",
      count: 28,
      source: "Fase 3 · acuerdo de reorganización de la estructura orgánica (BOP Badajoz nº 206, anuncio 4611/2025, 29/10/2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema4Recall').then((m) => m.TEMA4_RECALL_CARDS),
  },
  {
    meta: {
      tema: 13,
      title: "Tema 13 · Equipos de protección individual: RD 773/1997 y Reglamento (UE) 2016/425",
      count: 25,
      source: "Fase 3 · RD 773/1997 (BOE-A-1997-12735, últ. act. publicada 08/12/2021) y Reglamento (UE) 2016/425 (EUR-Lex)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema13Recall').then((m) => m.TEMA13_RECALL_CARDS),
  },
  {
    meta: {
      tema: 17,
      title: "Tema 17 · Socorrismo: desfibriladores fuera del ámbito sanitario (RD 365/2009)",
      count: 14,
      source: "Fase 3 · RD 365/2009 (BOE-A-2009-5490, texto original sin modificaciones)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema17Recall').then((m) => m.TEMA17_RECALL_CARDS),
  },
  {
    meta: {
      tema: 17,
      lote: 'lote02',
      title: "Tema 17 · lote 2: primeros auxilios (quemaduras, hemorragias y shock, fracturas, luxaciones, contusiones y heridas; NTP 469, 524, 546 y 568 del INSST)",
      count: 203,
      source: "INSST, Notas Técnicas de Prevención NTP 524 (quemaduras), NTP 469 (hemorragias y shock), NTP 546 (fracturas, luxaciones y esguinces) y NTP 568 (contusiones y heridas); guías de buenas prácticas de 1997 a 2000; fichas literales",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema17Lote02Recall').then((m) => m.TEMA17_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 21,
      title: "Tema 21 · Accidentes de tráfico: Procedimiento Unificado de Rescate (Manual básico DGT)",
      count: 42,
      source: "Fase 3 · Manual básico de rescate en accidentes de tráfico (DGT-APRAT, 2019), PDF oficial en dgt.es",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema21Recall').then((m) => m.TEMA21_RECALL_CARDS),
  },
  {
    meta: {
      tema: 22,
      title: "Tema 22 · Trabajos temporales en altura: RD 1215/1997, anexo II.4",
      count: 33,
      source: "Fase 3 · texto consolidado BOE-A-1997-17824 (RD 1215/1997, anexo II.4; últ. act. publicada 13/11/2004)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema22Recall').then((m) => m.TEMA22_RECALL_CARDS),
  },
  {
    meta: {
      tema: 25,
      title: "Tema 25 · Mercancías peligrosas: ADR 2025 (conceptos, cisternas, panel naranja, placas-etiquetas y actuación)",
      count: 47,
      source: "Fase 3 · ADR 2025, Anejos A y B (BOE-A-2025-77, BOE nº 3 de 03/01/2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema25Recall').then((m) => m.TEMA25_RECALL_CARDS),
  },
  {
    meta: {
      tema: 26,
      title: "Tema 26 · Guías INSARAG Vol. II, Manual B: Operaciones",
      count: 60,
      source: "Fase 3 · Guías INSARAG 2020, Vol. II, Manual B: Operaciones (ONU-OCHA, versión oficial en español)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema26Recall').then((m) => m.TEMA26_RECALL_CARDS),
  },
  {
    meta: {
      tema: 34,
      lote: 'lote02',
      title: "Tema 34 · RD 164/2025 (RSCIEI), lote 2: instalaciones de protección activa (anexo III)",
      count: 39,
      source: "Fase 3 · texto consolidado BOE-A-2025-7190 (reglamento, anexo III; sin modificaciones; publicado el 10/04/2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema34Lote02Recall').then((m) => m.TEMA34_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 34,
      lote: 'lote01',
      title: "Tema 34 · RD 164/2025 (RSCIEI), lote 1: articulado y caracterización (anexo I)",
      count: 58,
      source: "Fase 3 · texto consolidado BOE-A-2025-7190 (reglamento, arts. 1-18 y anexo I; sin modificaciones; publicado el 10/04/2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema34Lote01Recall').then((m) => m.TEMA34_LOTE01_RECALL_CARDS),
  },
  {
    meta: {
      tema: 32,
      title: "Tema 32 · CTE: objeto, ámbito, exigencias básicas SI y SUA, DB SI (SI 4 y SI 5) y DB SUA (SUA 4 y SUA 7)",
      count: 91,
      source: "Fase 2-3 · CTE Parte I (BOE-A-2006-5515, últ. act. 15/06/2022) y DB SI / DB SUA consolidados del Ministerio (codigotecnico.org)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema32Recall').then((m) => m.TEMA32_RECALL_CARDS),
  },
  {
    meta: {
      tema: 30,
      title: "Tema 30 · Planes especiales de Extremadura: INUNCAEX, TRANSCAEX, RADIOCAEX y PLASISMEX",
      count: 87,
      source: "Fase 3 · textos íntegros oficiales en juntaex.es de INUNCAEX (Decreto 39/2025), TRANSCAEX (Decreto 189/2019), RADIOCAEX (Decreto 200/2019) y PLASISMEX (Decreto 127/2009)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema30Recall').then((m) => m.TEMA30_RECALL_CARDS),
  },
  {
    meta: {
      tema: 29,
      title: "Tema 29 · PLATERCAEX: objetivo, alcance, estructura y operatividad",
      count: 81,
      source: "Fase 3 · PLATERCAEX (Decreto 187/2019, DOE nº 247 de 26/12/2019), texto íntegro oficial en juntaex.es (PDF de 31/01/2020)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema29Recall').then((m) => m.TEMA29_RECALL_CARDS),
  },
  {
    meta: {
      tema: 2,
      title: "Tema 2 · El Estatuto de Autonomía de Extremadura",
      count: 121,
      source: "Fase 2 · texto consolidado BOE-A-2011-1638 (Estatuto, arts. 1-48; sin modificaciones registradas desde 29/01/2011)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema2Recall').then((m) => m.TEMA2_RECALL_CARDS),
  },
  {
    meta: {
      tema: 33,
      title: "Tema 33 · RIPCI (RD 513/2017): abastecimiento de agua, hidrantes, BIE y columna seca",
      count: 67,
      source: "Fase 2 · texto consolidado BOE-A-2017-6606 (arts. 1-2 y anexo I, apdos. 2, 3, 5 y 6; últ. act. 03/09/2025)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema33Recall').then((m) => m.TEMA33_RECALL_CARDS),
  },
  {
    meta: {
      tema: 7,
      title: "Tema 7 · Ley 8/2011 de Igualdad y contra la violencia de género en Extremadura",
      count: 64,
      source: "Fase 2 · texto consolidado BOE-A-2011-6651 (Tít. Preliminar, Tít. II y Tít. IV cap. II; sin modificaciones registradas desde 25/03/2011)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema7Recall').then((m) => m.TEMA7_RECALL_CARDS),
  },
  {
    meta: {
      tema: 1,
      title: "Tema 1 · La Constitución Española de 1978: Título Preliminar y Título I",
      count: 129,
      source: "Fase 2 · texto consolidado BOE-A-1978-31229 (arts. 1-55; últ. act. 20/05/2026)",
    },
    load: () => import('./tema1Recall').then((m) => m.TEMA1_RECALL_CARDS),
  },
  {
    meta: {
      tema: 6,
      title: "Tema 6 · Ley 31/1995 de Prevención de Riesgos Laborales",
      count: 94,
      source: "Fase 2 · texto consolidado BOE-A-1995-24292 (caps. I-IV, arts. 1-32 bis; últ. act. 09/04/2026)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema6Recall').then((m) => m.TEMA6_RECALL_CARDS),
  },
  {
    meta: {
      tema: 31,
      title: "Tema 31 · RD 1215/1997: utilización de los equipos de trabajo",
      count: 83,
      source: "Fase 2 · texto consolidado BOE-A-1997-17824 (arts. 1-6, disposiciones y anexos I-II; últ. act. 13/11/2004)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema31Recall').then((m) => m.TEMA31_RECALL_CARDS),
  },
  {
    meta: {
      tema: 3,
      title: "Tema 3 · LBRL: la Provincia (organización y competencias)",
      count: 66,
      source: "Fase 2 · texto consolidado BOE-A-1985-5392 (Título III, arts. 31-38; últ. act. 03/10/2026)",
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema3Recall').then((m) => m.TEMA3_RECALL_CARDS),
  },
  {
    meta: {
      tema: 16,
      title: 'Tema 16 · El código ICAO (alfabeto radiotelefónico) y códigos Q de la UIT',
      count: 48,
      source: 'BASE MIRA tema 16, subconjunto OACI/UIT revisado ficha a ficha (RR UIT 2024 ap. 14 y art. 32/53, Rec. UIT-R M.1172, OACI Anexo 10 vol. II)',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema16Recall').then((m) => m.TEMA16_RECALL_CARDS),
  },
  {
    meta: {
      tema: 35,
      title: 'Tema 35 · Red de carreteras de Extremadura (provincia de Badajoz)',
      count: 150,
      source: 'Decreto 98/2008 + Extremadura en Cifras (JSON limpio score 100%)',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema35Recall').then((m) => m.TEMA35_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote01',
      title: 'Tema 36 · Lote 01 — Núcleo de examen: marco, municipios clave, oro/hidro/embalses',
      count: 78,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote01Recall').then((m) => m.TEMA36_LOTE01_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote02',
      title: 'Tema 36 · Lote 02 — Municipios restantes (INE + población ≤5.000): Acedera → Esparragosa de Lares',
      count: 80,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote02Recall').then((m) => m.TEMA36_LOTE02_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote03',
      title: 'Tema 36 · Lote 03 — Municipios restantes (INE + población ≤5.000): Esparragosa de la Serena → Nogales',
      count: 80,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote03Recall').then((m) => m.TEMA36_LOTE03_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote04',
      title: 'Tema 36 · Lote 04 — Municipios restantes (INE + población ≤5.000): Oliva de Mérida → Táliga',
      count: 78,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote04Recall').then((m) => m.TEMA36_LOTE04_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote05',
      title: 'Tema 36 · Lote 05 — Municipios restantes (INE + población ≤5.000): Usagre → Zarza-Capilla',
      count: 50,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote05Recall').then((m) => m.TEMA36_LOTE05_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote06',
      title: 'Tema 36 · Lote 06 — Límites administrativos: Acedera → Granja de Torrehermosa',
      count: 55,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote06Recall').then((m) => m.TEMA36_LOTE06_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote07',
      title: 'Tema 36 · Lote 07 — Límites administrativos: Guadiana → Puebla de Sancho Pérez',
      count: 55,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote07Recall').then((m) => m.TEMA36_LOTE07_RECALL_CARDS),
  },
  {
    meta: {
      tema: 36,
      lote: 'lote08',
      title: 'Tema 36 · Lote 08 — Límites administrativos: Puebla del Maestre → Zarza-Capilla',
      count: 55,
      source: 'tema36_fichas.json + tema36_lotes.json',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema36Lote08Recall').then((m) => m.TEMA36_LOTE08_RECALL_CARDS),
  },
  {
    meta: {
      tema: 37,
      title: 'Tema 37 · Plan de prevención de riesgos laborales del CPEI-Badajoz',
      count: 37,
      source: 'BOP de Badajoz nº 117, 22/06/2026, anuncio 2242/2026 (aprobación definitiva), fichas literales con página',
    },
    load: () => PRO_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema37Recall').then((m) => m.TEMA37_RECALL_CARDS),
  },
  {
    meta: {
      tema: 38,
      title: 'Tema 38 · ITF CPEI: horario, vestuario/EPIs y limpieza de EPIs',
      count: 198,
      source: 'ITF oficiales CPEI (Horario 2022, Vestuario/Limpieza/Gestión EPIs 2026) rebuild desde PDFs',
    },
    load: () => INTERNAL_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema38Recall').then((m) => m.TEMA38_RECALL_CARDS),
  },
  {
    meta: {
      tema: 39,
      title: 'Tema 39 · Protocolo de movilización CPEI + SOS operativo + SOS personal',
      count: 149,
      source: 'Protocolo movilización BOP 224/2025 + SOS operativo/personal (rebuild desde PDFs oficiales)',
    },
    load: () => INTERNAL_DECKS_FROM_SERVER ? tema39PublicoMasServidor() : import('./tema39Recall').then((m) => m.TEMA39_RECALL_CARDS),
  },
  {
    meta: {
      tema: 40,
      title: 'Tema 40 · Procedimientos de trabajo CPEI-Badajoz',
      count: 213,
      source: 'PT01 conducción (26) + PT03 amianto oficial (187)',
    },
    load: () => INTERNAL_DECKS_FROM_SERVER ? serverOnlyDeck() : import('./tema40Recall').then((m) => m.TEMA40_RECALL_CARDS),
  },
];

function defineDeck(meta: RecallDeckMeta): RecallDeck {
  const loteNumber = meta.lote ? meta.lote.replace(/^lote/i, '') : undefined;
  const shortLabel = `T${meta.tema}${loteNumber ? `·${Number(loteNumber)}` : ''}`;
  return {
    id: `tema${meta.tema}${meta.lote ? `-${meta.lote}` : ''}`,
    topicId: `tema${meta.tema}`,
    tema: meta.tema,
    lote: meta.lote,
    shortLabel,
    loteLabel: loteNumber ? `Lote ${Number(loteNumber)}` : shortLabel,
    label: `tema ${meta.tema}${loteNumber ? ` lote ${loteNumber}` : ''}`,
    title: meta.title,
    name: meta.title.replace(/^Tema\s+\d+\s*·\s*/, ''),
    source: meta.source,
    count: meta.count,
    revision: getDeckRevision(`tema${meta.tema}${meta.lote ? `-${meta.lote}` : ''}`),
  };
}

const LOADERS = new Map<string, DeckSource['load']>();

/** Todos los mazos registrados, ordenados por tema y lote (solo metadatos). */
export const RECALL_DECKS: readonly RecallDeck[] = DECK_SOURCES.map((src) => {
  const deck = defineDeck(src.meta);
  if (LOADERS.has(deck.id)) throw new Error(`Mazo de recuerdo duplicado: ${deck.id}`);
  LOADERS.set(deck.id, isDeckBundled(deck.id) ? src.load : () => loadServerDeckCards(deck.id));
  return deck;
}).sort((a, b) => a.tema - b.tema || (a.lote ?? '').localeCompare(b.lote ?? ''));

const BLOQUE_LABELS: Record<RecallBloqueId, string> = { comun: 'Parte común', especifica: 'Parte específica' };

/** Bloque al que pertenece un tema del temario (1-7 común; 8-40 específica). */
export function bloqueDeTema(tema: number): RecallBloqueId {
  return tema <= 7 ? 'comun' : 'especifica';
}

/** Agrupa una lista de mazos por tema (los lotes de un mismo tema juntos). */
function buildTopics(deckList: readonly RecallDeck[]): RecallTopic[] {
  const byTema = new Map<number, RecallDeck[]>();
  for (const deck of deckList) {
    const list = byTema.get(deck.tema) ?? [];
    list.push(deck);
    byTema.set(deck.tema, list);
  }
  return [...byTema.entries()].map(([tema, decks]) => {
    const grouped = decks.some((d) => d.lote);
    return {
      id: `tema${tema}`,
      tema,
      bloque: bloqueDeTema(tema),
      shortLabel: `T${tema}`,
      title: grouped ? `Tema ${tema} (todos los lotes)` : decks[0].title,
      name: grouped ? TOPIC_NAMES[tema] ?? `Tema ${tema}` : decks[0].name,
      count: decks.reduce((n, d) => n + d.count, 0),
      decks,
    };
  });
}

/** Temas (agrupan los lotes de un mismo tema), ordenados por número de tema. TODOS los mazos. */
export const RECALL_TOPICS: readonly RecallTopic[] = buildTopics(RECALL_DECKS);

export interface RecallBloque {
  id: RecallBloqueId;
  /** «Parte común» / «Parte específica». */
  label: string;
  topics: readonly RecallTopic[];
  count: number;
}

function buildBloques(topics: readonly RecallTopic[]): RecallBloque[] {
  return (['comun', 'especifica'] as const)
    .map((id) => {
      const list = topics.filter((t) => t.bloque === id);
      return { id, label: BLOQUE_LABELS[id], topics: list, count: list.reduce((n, t) => n + t.count, 0) };
    })
    .filter((b) => b.topics.length > 0);
}

/** Temas agrupados por bloque del temario (solo los bloques con algún tema cargado). TODOS los mazos. */
export const RECALL_BLOQUES: readonly RecallBloque[] = buildBloques(RECALL_TOPICS);

// ---------------------------------------------------------------------------
// Vista publicada (P1): el alumno solo ve los mazos con revisión completa.
// El propietario / admin de revisión ve también los «pendientes de revisión».
// ---------------------------------------------------------------------------

/** Mazos con revisión humana completa. */
export const REVIEWED_RECALL_DECKS: readonly RecallDeck[] = RECALL_DECKS.flatMap((d): RecallDeck[] => {
  // Las fichas fuera del epígrafe o retenidas por derechos (recallCardReview.ts) no cuentan para el alumno.
  // Un mazo revisado sin ninguna ficha visible (p. ej. todo de una familia con derechos pendientes) no se publica.
  if (d.revision === 'revisado') {
    const retiradas = outOfSyllabusCount(d.id);
    if (retiradas >= d.count) return [];
    return [retiradas ? { ...d, count: d.count - retiradas } : d];
  }
  // Mazo pendiente con fichas revisadas una a una: se publican solo esas.
  const n = reviewedCardCount(d.id);
  return n ? [{ ...d, revision: 'revisado', count: n, parcial: true }] : [];
});
const REVIEWED_TOPICS = buildTopics(REVIEWED_RECALL_DECKS);
const REVIEWED_BLOQUES = buildBloques(REVIEWED_TOPICS);

/** ¿Lo ve el usuario actual? Revisados siempre; pendientes solo propietario/admin. */
export function isDeckVisible(deck: RecallDeck): boolean {
  if (canSeePendingDecks()) return true;
  return deck.revision === 'revisado' ? outOfSyllabusCount(deck.id) < deck.count : reviewedCardCount(deck.id) > 0;
}

/** Mazos que ve el usuario actual. */
export function getVisibleDecks(): readonly RecallDeck[] {
  return canSeePendingDecks() ? RECALL_DECKS : REVIEWED_RECALL_DECKS;
}

/** Temas que ve el usuario actual (un tema con lotes solo muestra sus lotes visibles). */
export function getVisibleTopics(): readonly RecallTopic[] {
  return canSeePendingDecks() ? RECALL_TOPICS : REVIEWED_TOPICS;
}

/** Bloques del temario que ve el usuario actual. */
export function getVisibleBloques(): readonly RecallBloque[] {
  return canSeePendingDecks() ? RECALL_BLOQUES : REVIEWED_BLOQUES;
}

/** Número de temas del temario oficial (Bases, BOP de Badajoz nº 135, 17/07/2026): del 1 al 40. */
export const TEMAS_TEMARIO = 40;

export interface TemaEnPreparacion {
  tema: number;
  /** Nombre que ya usa la app para ese tema (solo si tiene mazo registrado); si no, vacío. */
  name: string;
}

/**
 * Temas del temario que el usuario actual NO ve porque aún no tienen fichas revisadas.
 * Se muestran como «En preparación», sin botón: no hay nada que abrir.
 */
export function getTemasEnPreparacion(): readonly TemaEnPreparacion[] {
  const visibles = new Set(getVisibleTopics().map((t) => t.tema));
  const out: TemaEnPreparacion[] = [];
  for (let tema = 1; tema <= TEMAS_TEMARIO; tema++) {
    if (visibles.has(tema)) continue;
    out.push({ tema, name: RECALL_TOPICS.find((t) => t.tema === tema)?.name ?? '' });
  }
  return out;
}

/** Tema visible por id (`tema36`) o `undefined` si no existe o no se publica. */
export function getVisibleTopic(id: string): RecallTopic | undefined {
  return getVisibleTopics().find((t) => t.id === id);
}

/**
 * ¿Ve el usuario actual esta ficha? Misma regla que la vista del alumno al cargar un mazo (`viewFor`),
 * pero sin cargar sus fichas: revisados sin las retiradas por estar fuera del epígrafe; en mazos
 * pendientes, solo las revisadas una a una. Propietario / admin de revisión: todas.
 */
export function isCardVisible(deckId: string, cardId: string): boolean {
  const deck = RECALL_DECKS.find((d) => d.id === deckId);
  if (!deck) return false;
  if (canSeePendingDecks()) return true;
  return deck.revision === 'revisado' ? !isCardOutOfSyllabus(cardId) : isCardReviewedInPendingDeck(deckId, cardId);
}

/** Fichas visibles para el usuario actual. */
export function getVisibleTotalCards(): number {
  return getVisibleDecks().reduce((sum, d) => sum + d.count, 0);
}

/**
 * Cifras del mensaje de valor: solo fichas con revisión completa (lo que ve cualquier alumno;
 * coincide con getVisibleTotalCards() salvo para el propietario, que también ve mazos pendientes).
 */
export function resumenFichasRevisadas(): { fichas: number; temas: number } {
  return {
    fichas: REVIEWED_RECALL_DECKS.reduce((n, d) => n + d.count, 0),
    temas: new Set(REVIEWED_RECALL_DECKS.map((d) => d.topicId)).size,
  };
}

export function getRecallDeck(id: string): RecallDeck {
  const deck = RECALL_DECKS.find((d) => d.id === id);
  if (!deck) throw new Error(`Mazo de recuerdo desconocido: ${id}`);
  return deck;
}

export function getRecallTopic(id: string): RecallTopic | undefined {
  return RECALL_TOPICS.find((t) => t.id === id);
}

/** Tema (`tema36`) de un id de tema o de mazo (`tema36-lote02` → `tema36`). */
export function toTopicId(id: string | null | undefined): string | null {
  if (!id) return null;
  if (getRecallTopic(id)) return id;
  return RECALL_DECKS.find((d) => d.id === id)?.topicId ?? null;
}

/** Total de fichas de recuerdo registradas en la app. */
export const RECALL_TOTAL_CARDS = RECALL_DECKS.reduce((sum, d) => sum + d.count, 0);

/** Mazos accesibles para el plan dado (por defecto, el plan actual). */
export function getAccessibleDecks(plan: Plan = getPlan()): readonly RecallDeck[] {
  return getVisibleDecks().filter((deck) => canAccessDeck(deck.id, plan));
}

/** Un tema es accesible si el plan incluye al menos uno de sus lotes. */
export function canAccessTopic(topic: RecallTopic, plan: Plan = getPlan()): boolean {
  return topic.decks.some((deck) => isDeckVisible(deck) && canAccessDeck(deck.id, plan));
}

const cardCache = new Map<string, readonly RecallSourceCard[]>();
/** Cuenta que descargó cada mazo servido (isServerServedDeck); los del bundle no la necesitan. */
const cacheOwner = new Map<string, string>();
const pending = new Map<string, Promise<readonly RecallSourceCard[]>>();

/** Fichas en memoria de un mazo, solo si pertenecen al propietario actual cuando vienen del servidor. */
function cachedCards(id: string): readonly RecallSourceCard[] | undefined {
  const cards = cardCache.get(id);
  if (cards && isServerServedDeck(id) && cacheOwner.get(id) !== getLocalDataOwner()) {
    cardCache.delete(id);
    cacheOwner.delete(id);
    return undefined;
  }
  return cards;
}

/** Fichas de un mazo ya cargado, tal como las ve el usuario actual (o `undefined` si aún no se ha pedido). */
export function getLoadedDeckCards(id: string): readonly RecallSourceCard[] | undefined {
  const cards = cachedCards(id);
  return cards && viewFor(id, cards);
}

/** Carga (una sola vez) TODAS las fichas de un mazo: import dinámico de su módulo (auditoría, revisión). */
export function loadRawRecallDeckCards(id: string): Promise<readonly RecallSourceCard[]> {
  const cached = cachedCards(id);
  if (cached) return Promise.resolve(cached);
  const served = isServerServedDeck(id);
  const owner = getLocalDataOwner();
  const pendingKey = served ? `${id}\u0000${owner}` : id;
  const inFlight = pending.get(pendingKey);
  if (inFlight) return inFlight;
  const load = LOADERS.get(id);
  if (!load) return Promise.reject(new Error(`Mazo de recuerdo desconocido: ${id}`));
  const deck = getRecallDeck(id);
  const promise = load()
    .then((cards) => {
      // Build de producción: de un mazo pendiente solo viajan sus fichas revisadas sueltas (excluir-mazos-pendientes).
      if (INCOMPLETE_LOADS.has(cards)) return cards; // parte pública sin la del servidor: se reintenta luego
      // En producción, el bundle tampoco lleva las fichas retenidas por derechos de los mazos revisados (#338).
      const sinPendientes = !pendingDecksBundled();
      const esperadas = deck.revision !== 'revisado' && sinPendientes
        ? reviewedCardCount(id)
        : sinPendientes && !served ? deck.count - retenidasPorDerechos(id).size : deck.count;
      if (cards.length !== esperadas) {
        throw new Error(`Mazo ${deck.label}: se esperaban ${deck.count} fichas y hay ${cards.length}`);
      }
      if (served) {
        // La respuesta llegó tras cambiar de cuenta: no se entrega ni se guarda para la siguiente.
        if (getLocalDataOwner() !== owner) throw new Error(`Mazo ${deck.label}: cambió la cuenta durante la descarga.`);
        cacheOwner.set(id, owner);
      }
      cardCache.set(id, cards);
      return cards;
    })
    .finally(() => pending.delete(pendingKey));
  pending.set(pendingKey, promise);
  return promise;
}

const studentView = new Map<readonly RecallSourceCard[], readonly RecallSourceCard[]>();

/**
 * Fichas de un mazo tal como las ve el usuario actual. En un mazo publicado, el alumno no recibe
 * las fichas fuera del epígrafe (recallCardReview.ts); el propietario/admin de revisión sí. Los
 * mazos pendientes ya están ocultos al alumno: al publicarlos se aplicará el mismo filtro.
 */
export function loadRecallDeckCards(id: string): Promise<readonly RecallSourceCard[]> {
  return loadRawRecallDeckCards(id).then((cards) => viewFor(id, cards));
}

function viewFor(id: string, cards: readonly RecallSourceCard[]): readonly RecallSourceCard[] {
  if (canSeePendingDecks()) return cards;
  const pendiente = getRecallDeck(id).revision !== 'revisado';
  if (pendiente ? !reviewedCardCount(id) : !outOfSyllabusCount(id)) return cards;
  let view = studentView.get(cards);
  if (!view) {
    view = pendiente
      ? cards.filter((c) => isCardReviewedInPendingDeck(id, c.id))
      : cards.filter((c) => !isCardOutOfSyllabus(c.id));
    studentView.set(cards, view);
  }
  return view;
}

function joinEs(items: readonly string[]): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

/** Resumen legible de los temas cargados: «16, 35, 36 (lotes 01 a 08), 38, 39 y 40». */
export function describeRecallCoverage(decks: readonly RecallDeck[] = RECALL_DECKS): string {
  const byTema = new Map<number, string[]>();
  for (const deck of decks) {
    const lotes = byTema.get(deck.tema) ?? [];
    if (deck.lote) lotes.push(deck.lote.replace(/^lote/i, ''));
    byTema.set(deck.tema, lotes);
  }
  const parts = [...byTema.entries()]
    .sort(([a], [b]) => a - b)
    .map(([tema, lotes]) => {
      if (lotes.length === 0) return String(tema);
      if (lotes.length === 1) return `${tema} (lote ${lotes[0]})`;
      const nums = lotes.map(Number).sort((a, b) => a - b);
      const consecutive = nums.every((n, i) => i === 0 || n === nums[i - 1] + 1);
      const sorted = [...lotes].sort();
      return consecutive
        ? `${tema} (lotes ${sorted[0]} a ${sorted[sorted.length - 1]})`
        : `${tema} (lotes ${joinEs(sorted)})`;
    });
  return joinEs(parts);
}
