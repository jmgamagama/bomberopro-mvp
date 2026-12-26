// Simulacro de muestra sin cuenta: 25 preguntas en el build público, reparto de las bases y formato de examen.
import { describe, expect, it } from 'vitest';
import { MUESTRA_SIMULACRO_EXTRA, MUESTRA_SIMULACRO_MICROCONCEPTS } from './muestraSimulacro';
import { INITIAL_MICROCONCEPTS, INITIAL_QUESTIONS, PREGUNTAS_MUESTRA_SIMULACRO } from './initialData';
import { INITIAL_QUESTIONS_INTERNOS } from './initialDataInterno';

const internos = new Set(INITIAL_QUESTIONS_INTERNOS.map((q) => q.id));
/** Lo que ve un invitado en producción: sin las fixtures internas que Vitest conserva. */
const publico = PREGUNTAS_MUESTRA_SIMULACRO.filter((q) => !internos.has(q.id));

describe('simulacro de muestra sin cuenta', () => {
  it('en el build público son 25, con 8 de los temas 35-40 (≈30 %, como las bases)', () => {
    expect(publico).toHaveLength(25);
    const locales = publico.filter((q) => (q.tema?.numero ?? 0) >= 35);
    expect(locales).toHaveLength(8);
    expect(new Set(publico.map((q) => q.id)).size).toBe(25);
  });

  it('la ampliación no trae material interno del CPEI (T38, T40 ni plataforma SOS)', () => {
    for (const q of MUESTRA_SIMULACRO_EXTRA) {
      expect([38, 40], q.id).not.toContain(q.tema?.numero);
      expect(q.fuente ?? '', q.id).not.toMatch(/SOS|ITF|PT0\d|\.docx|Drive/i);
    }
  });

  it('formato del examen: 3 opciones distintas, correcta entre ellas, fuente, cita y microconcepto', () => {
    const mcs = new Set(INITIAL_MICROCONCEPTS.map((m) => m.id));
    for (const q of MUESTRA_SIMULACRO_EXTRA) {
      expect(q.options, q.id).toHaveLength(3);
      expect(new Set(q.options).size, q.id).toBe(3);
      expect(q.options, q.id).toContain(q.correct_answer);
      expect(q.fuente, q.id).toBeTruthy();
      expect(q.cita, q.id).toBeTruthy();
      expect(q.question, q.id).not.toMatch(/M RI|según.*según/i);
      expect(mcs.has(q.microconcept_id), q.id).toBe(true);
    }
    expect(MUESTRA_SIMULACRO_MICROCONCEPTS).toHaveLength(MUESTRA_SIMULACRO_EXTRA.length);
  });

  it('la demo y el entrenamiento de invitado no cambian: solo usan INITIAL_QUESTIONS', () => {
    for (const q of MUESTRA_SIMULACRO_EXTRA) expect(INITIAL_QUESTIONS.map((x) => x.id)).not.toContain(q.id);
  });
});
