/**
 * Modelo de datos del modo «Supuestos prácticos».
 *
 * Un supuesto es un caso (enunciado + temas + fuentes) con varias preguntas. Cada pregunta es
 * de tipo test (4 opciones, una correcta) o de cálculo (resultado numérico con sus pasos), y
 * lleva SIEMPRE su explicación y su fuente oficial con localización.
 *
 * Reglas de contenido (docs/SUPUESTOS_PRACTICOS.md):
 * - Casos ORIGINALES: ni texto, ni cifras de enunciados, ni preguntas del CEP o del material
 *   interno del CPEI (que no entra en el repo ni en el bundle).
 * - Cada dato y cada respuesta sale de una fuente oficial gratuita ya usada en las fichas.
 * - Solo hay cálculo si la fórmula sale de la fuente oficial citada.
 */

export interface FuenteCitada {
  /** Fuente completa con enlace oficial (mismo formato que las fichas de recuerdo). */
  fuente: string;
  /** Artículo, apartado o página. */
  localizacion: string;
}

interface PreguntaBase extends FuenteCitada {
  id: string;
  enunciado: string;
  /** Por qué es así, con la referencia a la fuente. */
  explicacion: string;
  /** Pista breve opcional para el modo guiado (sin revelar la respuesta). */
  pista?: string;
}

export interface PreguntaTest extends PreguntaBase {
  tipo: 'test';
  /** 4 opciones en los supuestos de la app (la auditoría lo exige); de 2 a 6 en los privados. */
  opciones: readonly string[];
  /** Índice de la opción correcta. */
  correcta: number;
}

export interface PasoCalculo {
  descripcion: string;
  /** Operación aritmética con números, «+ − × /» y paréntesis; la auditoría la recalcula. */
  operacion: string;
  resultado: number;
  unidad: string;
}

export interface PreguntaCalculo extends PreguntaBase {
  tipo: 'calculo';
  /** Fórmula tal como se deduce de la fuente. */
  formula: string;
  pasos: readonly PasoCalculo[];
  /** Resultado esperado (igual al del último paso). */
  resultado: number;
  unidad: string;
  /** Margen absoluto admitido al corregir (0 = exacto). */
  tolerancia: number;
}

/**
 * Pregunta de desarrollo: el alumno escribe su respuesta y, al corregir, la compara con la
 * respuesta modelo y se autoevalúa. Pensada para los supuestos privados importados.
 */
export interface PreguntaDesarrollo extends PreguntaBase {
  tipo: 'desarrollo';
  respuestaModelo: string;
}

export type PreguntaSupuesto = PreguntaTest | PreguntaCalculo | PreguntaDesarrollo;

export interface GuiaDidactica {
  /** Qué tema, apartado o norma conviene leer antes de abordar el caso (1–2 líneas). */
  readonly queLeerPrimero: string;
  /** 3–5 conceptos, datos o fórmulas clave a memorizar antes (sin revelar la respuesta exacta). */
  readonly conceptosClave: readonly string[];
  /** Primer paso práctico para plantear el caso desde cero. */
  readonly primerPaso: string;
}

export interface Supuesto {
  /** Id estable; es también la clave de revisión en src/data/recallReview.ts. */
  id: string;
  titulo: string;
  /** Temas del anexo I (parte específica: 8 a 40). */
  temas: readonly number[];
  enunciado: string;
  /** Fuentes oficiales del caso (resumen; el detalle va en cada pregunta). */
  fuentes: readonly string[];
  /**
   * «original»: escrito para BomberoPro (los del repo). «privado»: importado por el usuario en
   * su dispositivo (src/data/supuestos/supuestosPrivados.ts); nunca entra en el repo ni en el build.
   */
  autoria: 'original' | 'privado';
  /** Guía didáctica opcional para abordar el caso desde cero («Antes de empezar»). */
  guiaDidactica?: GuiaDidactica;
  preguntas: readonly PreguntaSupuesto[];
}
