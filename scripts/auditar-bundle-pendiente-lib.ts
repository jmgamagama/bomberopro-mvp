interface PublicAsset {
  path: string;
  content: string;
}

export interface RecallCardPayload {
  id: string;
  concepto: string;
  respuesta: string;
}

export interface PendingCardLeak {
  deckId: string;
  cardId: string;
  assetPaths: string[];
}

/**
 * Busca si los tres campos de una ficha pendiente aparecen en el conjunto de archivos públicos.
 * Vite puede repartir módulos entre chunks; la separación física entre archivos no hace que el
 * contenido deje de ser descargable o reconstruible por el navegador.
 */
export function findPendingCardLeaks(
  cards: readonly { deckId: string; card: RecallCardPayload }[],
  assets: readonly PublicAsset[],
): PendingCardLeak[] {
  const leaks: PendingCardLeak[] = [];

  for (const { deckId, card } of cards) {
    if (!card.id || !card.concepto || !card.respuesta) continue;
    const fields = [card.id, card.concepto, card.respuesta];
    const fieldAssets = fields.map((field) => assets.filter((asset) => asset.content.includes(field)));
    if (fieldAssets.some((matches) => matches.length === 0)) continue;

    leaks.push({
      deckId,
      cardId: card.id,
      assetPaths: [...new Set(fieldAssets.flatMap((matches) => matches.map(({ path }) => path)))].sort(),
    });
  }

  return leaks;
}

/** Texto mínimo de un supuesto para el auditor (los tipos completos viven en src/data/supuestos). */
export interface SupuestoPayload {
  id: string;
  titulo: string;
  enunciado: string;
  preguntas: readonly {
    enunciado: string;
    explicacion: string;
    opciones?: readonly string[];
    pasos?: readonly { descripcion: string }[];
    respuestaModelo?: string;
  }[];
}

export interface PendingSupuestoLeak {
  supuestoId: string;
  /** Cuántos textos distintivos del supuesto aparecen en los artefactos. */
  coincidencias: number;
  assetPaths: string[];
}

/** Longitud mínima de un texto para considerarlo distintivo (evita falsos positivos con frases cortas comunes). */
export const LONGITUD_MINIMA_TEXTO = 30;

/**
 * Textos distintivos de un supuesto: título, enunciado del caso, de cada pregunta, explicaciones y pasos de cálculo.
 * Las opciones de respuesta se dejan fuera: son frases cortas que pueden coincidir con fichas publicadas de la misma fuente.
 */
export function textosDistintivosSupuesto(s: SupuestoPayload): string[] {
  const todos = [
    s.titulo,
    s.enunciado,
    ...s.preguntas.flatMap((p) => [p.enunciado, p.explicacion, p.respuestaModelo ?? '', ...(p.pasos ?? []).map((x) => x.descripcion)]),
  ];
  return [...new Set(todos.filter((t) => t && t.length >= LONGITUD_MINIMA_TEXTO))];
}

/** Formas en que un texto puede aparecer dentro de un archivo de JavaScript: tal cual y escapado como cadena JSON. */
function formasEnArchivo(texto: string): string[] {
  return [...new Set([texto, JSON.stringify(texto).slice(1, -1)])];
}

/**
 * Busca los supuestos pendientes (no revisados o con procedencia pendiente) en los archivos públicos.
 * Basta UN texto distintivo para dar la fuga: un supuesto es contenido completo aunque viaje en trozos.
 */
export function findPendingSupuestoLeaks(supuestos: readonly SupuestoPayload[], assets: readonly PublicAsset[]): PendingSupuestoLeak[] {
  const leaks: PendingSupuestoLeak[] = [];
  for (const s of supuestos) {
    const rutas = new Set<string>();
    let coincidencias = 0;
    for (const texto of textosDistintivosSupuesto(s)) {
      const donde = assets.filter((a) => formasEnArchivo(texto).some((f) => a.content.includes(f)));
      if (donde.length === 0) continue;
      coincidencias++;
      for (const a of donde) rutas.add(a.path);
    }
    if (coincidencias > 0) leaks.push({ supuestoId: s.id, coincidencias, assetPaths: [...rutas].sort() });
  }
  return leaks;
}

/**
 * Entradas del precaché del service worker (`url:"…"` del manifiesto de Workbox). Sirve para comprobar que cada archivo
 * que el navegador se descargaría por adelantado existe en dist y, por tanto, ha sido revisado por la auditoría.
 */
export function precacheUrls(swSource: string): string[] {
  return [...new Set([...swSource.matchAll(/\burl:\s*["']([^"']+)["']/g)].map((m) => m[1]))];
}
