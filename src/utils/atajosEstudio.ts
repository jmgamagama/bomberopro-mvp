/**
 * Atajos de teclado de la sesión de estudio por conceptos (pensados para ordenador).
 *
 * Por qué: en el ordenador cada clic de ratón cuesta ~1-2 s; con el teclado el alumno
 * mantiene la vista en la pregunta y responde más rápido (más repasos por minuto).
 *
 * Mapa (el mismo en todas las pantallas, de izquierda a derecha):
 * - A, B, C…  elegir opción de una pregunta tipo test.
 * - 1, 2, 3   la fila de botones de abajo: confianza en el test («Lo sé», «Creo que sí»,
 *             «Me la juego») o nota de la tarjeta de recuerdo («No lo sabía», «Dudé», «Lo sabía»).
 * - Intro o espacio: el botón principal (ver respuesta, entendido, siguiente).
 */
export type AtajoEstudio =
  | { tipo: 'opcion'; indice: number }
  | { tipo: 'fila'; indice: number }
  | { tipo: 'principal' };

interface TeclaLike {
  key: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  repeat?: boolean;
  target?: EventTarget | null;
}

/** Elementos donde una tecla escribe o tiene ya su propio efecto nativo. */
function esCampoEditable(target: EventTarget | null | undefined): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') return false;
  const el = target as HTMLElement;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable === true;
}

/** Elementos que ya reaccionan a Intro/espacio por sí mismos (evita doble acción). */
function esControlActivable(target: EventTarget | null | undefined): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') return false;
  const tag = (target as HTMLElement).tagName.toLowerCase();
  return tag === 'button' || tag === 'a' || tag === 'summary';
}

export function leerAtajo(e: TeclaLike, numOpciones: number): AtajoEstudio | null {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return null;
  if (esCampoEditable(e.target)) return null;
  const k = e.key;
  if (k === 'Enter' || k === ' ' || k === 'Spacebar') {
    return esControlActivable(e.target) ? null : { tipo: 'principal' };
  }
  if (/^[1-9]$/.test(k)) return { tipo: 'fila', indice: Number(k) - 1 };
  if (/^[a-zA-Z]$/.test(k)) {
    const i = k.toUpperCase().charCodeAt(0) - 65;
    return i < numOpciones ? { tipo: 'opcion', indice: i } : null;
  }
  return null;
}

/** Si hay una ventana modal abierta (p. ej. «Reportar pregunta»), el teclado es suyo. */
export function hayVentanaModal(doc: Document = document): boolean {
  return doc.querySelector('[role="dialog"][aria-modal="true"]') !== null;
}
