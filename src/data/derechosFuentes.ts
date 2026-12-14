/**
 * Estado de derechos de uso por familia de fuente (PR #338, propuesta de separación reversible, 14/12/2026).
 *
 * Por qué: la PR #338 abre 1.120 fichas. Tres familias tienen derechos de uso comercial (plan Pro de pago)
 * sin acreditar por escrito: CEIS Guadalajara (CC BY-NC-SA 4.0, no comercial), INSST (aviso de las NTP:
 * «reproducción sin ánimo de lucro») y DGT-APRAT (el aviso legal de dgt.es reserva los derechos).
 * Mientras no haya permiso escrito, sus fichas de la #338 quedan FUERA de la vista del alumno (gratis y Pro) y
 * fuera del bundle de producción. No se borra ni se mueve ningún fichero de fichas ni de data/fuentes/.
 *
 * Cómo se activa una familia cuando José tenga el permiso: cambiar su `estado` a 'aceptado' aquí (y anotar el
 * documento en docs/INVENTARIO_DERECHOS_FUENTES_338.md). Nada más: el filtro lee este registro.
 *
 * Alcance: solo las fichas que abre la #338 (FICHAS_338_POR_FAMILIA). Las fichas INSST ya publicadas antes de la
 * #338 (main, 4baebb0) no cambian aquí: es una decisión aparte de José (ver el inventario).
 *
 * Supuestos prácticos: los 10 casos (65 preguntas) que la #338 publica quedan también fuera mientras no conste
 * revisión humana de su procedencia (AGENTS.md: nada de supuestos inéditos no autorizados en el repo público).
 */
import { FICHAS_338_POR_FAMILIA } from './derechosFuentes338';

export type FamiliaFuente = 'BOE' | 'CTE' | 'MITECO' | 'DOE' | 'EUR-Lex' | 'RRI-CPEI' | 'INSST' | 'CEIS' | 'DGT';
export type EstadoDerechos = 'aceptado' | 'pendiente';

export interface DerechosFamilia {
  estado: EstadoDerechos;
  /** Licencia o aviso conocido (resumen, sin copiar el texto de las fichas). */
  licencia: string;
  /** Enlace oficial a la licencia o al aviso. */
  enlace: string;
  /** Qué falta para pasar a 'aceptado' (vacío si ya lo está). */
  falta: string;
}

export const FAMILIAS_FUENTE: readonly FamiliaFuente[] = ['BOE', 'CTE', 'MITECO', 'DOE', 'EUR-Lex', 'RRI-CPEI', 'INSST', 'CEIS', 'DGT'];

/** Registro editable. Postura prudente por defecto: INSST, CEIS y DGT pendientes. */
export const ESTADO_DERECHOS: Readonly<Record<FamiliaFuente, DerechosFamilia>> = {
  BOE: { estado: 'aceptado', licencia: 'Disposiciones normativas: sin derechos de autor (art. 13 LPI); reutilización de boe.es con cita', enlace: 'https://www.boe.es/informacion/aviso_legal/index.php', falta: '' },
  CTE: { estado: 'aceptado', licencia: 'Documento Básico del CTE (RD 314/2006), texto normativo; codigotecnico.org', enlace: 'https://www.codigotecnico.org/', falta: '' },
  MITECO: { estado: 'aceptado', licencia: 'Aviso legal de miteco.gob.es: uso total o parcial sin autorización expresa citando la fuente, salvo contenidos con derechos de terceros (incluye CLIF e IDAE)', enlace: 'https://www.miteco.gob.es/es/atencion-al-ciudadano/aviso-legal.html', falta: '' },
  DOE: { estado: 'aceptado', licencia: 'Disposiciones normativas del DOE: sin derechos de autor (art. 13 LPI)', enlace: 'https://doe.juntaex.es/', falta: '' },
  'EUR-Lex': { estado: 'aceptado', licencia: 'Reutilización autorizada con cita (Decisión 2011/833/UE)', enlace: 'https://eur-lex.europa.eu/content/legal-notice/legal-notice.html', falta: '' },
  'RRI-CPEI': { estado: 'aceptado', licencia: 'Reglamento publicado en el BOP de Badajoz: texto normativo (art. 13 LPI)', enlace: 'https://www.dip-badajoz.es/bop/', falta: '' },
  INSST: {
    estado: 'pendiente',
    licencia:
      'Dos textos que no casan: el aviso legal de insst.es permite reutilizar sus documentos con fines comerciales (Ley 37/2007) citando la fuente y la fecha, pero cada NTP dice «se autoriza su reproducción sin ánimo de lucro». La Enciclopedia OIT es una traducción de una obra de la OIT (derechos de la OIT)',
    enlace: 'https://www.insst.es/informacion-general/aviso-legal',
    falta:
      'Confirmación escrita del INSST (dpto.comunicacion@insst.mites.gob.es) de que el aviso legal general cubre las NTP y los temas en un servicio de pago; para la Enciclopedia OIT, además, la postura de la OIT. Guardarla en docs/legal/',
  },
  CEIS: {
    estado: 'pendiente',
    licencia: 'Manual de incendios v6 (CEIS Guadalajara y Grupo Tragsa): CC BY-NC-SA 4.0, prohíbe el uso comercial y obliga a compartir igual',
    enlace: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es',
    falta: 'Autorización escrita del CEIS Guadalajara (manualesbb@ceisguadalajara.es) para uso comercial, o dejar el mazo solo en el plan gratuito con licencia CC BY-NC-SA',
  },
  DGT: {
    estado: 'pendiente',
    licencia:
      'Manual básico de rescate en accidentes de tráfico (DGT-APRAT, 2019). El aviso legal de dgt.es reserva los derechos: prohíbe la reproducción, distribución o comercialización no autorizadas salvo uso personal y privado',
    enlace: 'https://www.dgt.es/contenido/aviso-legal/',
    falta: 'Permiso escrito de la DGT (titular del manual) para usar fragmentos en un servicio de pago, guardado en docs/legal/',
  },
};

/**
 * Familia de una ficha según su etiqueta `fuente` (una por ficha). Prioridad: las familias con derechos dudosos
 * primero (INSST > CEIS > DGT), después BOE > MITECO > CTE > DOE > EUR-Lex > RRI CPEI. `null` si no encaja.
 */
export function familiaDeFuente(fuente: string): FamiliaFuente | null {
  if (/INSST|\bNTP\b/.test(fuente)) return 'INSST';
  if (/CEIS|Manual de incendios v6/.test(fuente)) return 'CEIS';
  if (/DGT-APRAT|Manual básico de rescate/.test(fuente)) return 'DGT';
  if (/BOE-A-|\bBOE\b/.test(fuente)) return 'BOE';
  if (/MITECO|IDAE|CLIF/.test(fuente)) return 'MITECO';
  if (/CTE|DB SI|Código Técnico/.test(fuente)) return 'CTE';
  if (/DOE|Extremadura/.test(fuente)) return 'DOE';
  if (/EUR-Lex|eur-lex|DOUE|Reglamento \(UE\)|Directiva/.test(fuente)) return 'EUR-Lex';
  if (/RRI del CPEI|BOP Badajoz/.test(fuente)) return 'RRI-CPEI';
  return null;
}

/** Familias pendientes según un registro de estados (por defecto, ESTADO_DERECHOS). */
export function familiasPendientes(
  estados: Readonly<Record<FamiliaFuente, Pick<DerechosFamilia, 'estado'>>> = ESTADO_DERECHOS,
): FamiliaFuente[] {
  return FAMILIAS_FUENTE.filter((f) => estados[f].estado !== 'aceptado');
}

/** Ids retenidos (fuera de la vista del alumno) por mazo, para un registro de estados dado. */
export function fichasRetenidasPorMazo(
  estados: Readonly<Record<FamiliaFuente, Pick<DerechosFamilia, 'estado'>>> = ESTADO_DERECHOS,
): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const familia of familiasPendientes(estados)) {
    for (const [deckId, ids] of Object.entries(FICHAS_338_POR_FAMILIA[familia])) {
      const set = out.get(deckId) ?? new Set<string>();
      for (const id of ids) set.add(id);
      out.set(deckId, set);
    }
  }
  return out;
}

const RETENIDAS = fichasRetenidasPorMazo();
const RETENIDAS_TODAS = new Set([...RETENIDAS.values()].flatMap((s) => [...s]));

/** ¿Esta ficha queda fuera de la vista del alumno por derechos de su fuente pendientes? */
export function isCardRetenidaPorDerechos(cardId: string): boolean {
  return RETENIDAS_TODAS.has(cardId);
}

/** Ids retenidos por derechos en un mazo (vacío si ninguno). */
export function retenidasPorDerechos(deckId: string): ReadonlySet<string> {
  return RETENIDAS.get(deckId) ?? new Set();
}

/** Total de fichas de la #338 retenidas por derechos con el registro actual (556 por defecto: INSST 375, CEIS 66, DGT 115). */
export function totalRetenidasPorDerechos(): number {
  return RETENIDAS_TODAS.size;
}

/** Número de fichas de la #338 por familia (para el inventario y los tests). */
export function fichas338PorFamilia(): Record<FamiliaFuente, number> {
  const out = {} as Record<FamiliaFuente, number>;
  for (const f of FAMILIAS_FUENTE) out[f] = Object.values(FICHAS_338_POR_FAMILIA[f]).reduce((n, ids) => n + ids.length, 0);
  return out;
}

// ---------------------------------------------------------------------------
// Supuestos prácticos: procedencia y revisión humana
// ---------------------------------------------------------------------------

export type EstadoProcedencia = 'acreditada' | 'pendiente';

/**
 * Los 10 casos los redactó un agente (commits 0680bf6 y 53bd188, 18/10/2026, autor «Grok Bot») y los cotejó otro
 * agente (a0cf473 y 96bd2dd, 08/11/2026). No consta en git ni en docs una revisión humana ni una autorización de
 * José para publicarlos. Pasan a 'acreditada' cuando José (u otra persona que él designe) los revise y quede anotado.
 */
export const PROCEDENCIA_SUPUESTOS: Readonly<Record<string, EstadoProcedencia>> = {
  'supuesto-t21-ve-01': 'pendiente',
  'supuesto-t32-vivienda-01': 'pendiente',
  'supuesto-t33-agua-01': 'pendiente',
  'supuesto-t9-hidrostatica-01': 'pendiente',
  'supuesto-t9-pascal-arquimedes-01': 'pendiente',
  'supuesto-t9-caudal-01': 'pendiente',
  'supuesto-t9-bernoulli-perdidas-01': 'pendiente',
  'supuesto-t9-descarga-chorro-01': 'pendiente',
  'supuesto-t9-bombeo-01': 'pendiente',
  'supuesto-t22-poleas-01': 'pendiente',
};

/** ¿Falta acreditar la procedencia o la revisión humana de este supuesto? (Desconocido = pendiente.) */
export function isSupuestoProcedenciaPendiente(id: string): boolean {
  return PROCEDENCIA_SUPUESTOS[id] !== 'acreditada';
}
