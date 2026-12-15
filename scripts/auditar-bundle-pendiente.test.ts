import { describe, expect, it } from 'vitest';
import { findPendingCardLeaks, findPendingSupuestoLeaks, precacheUrls } from './auditar-bundle-pendiente-lib';

describe('auditoría del bundle público de fichas pendientes', () => {
  const pending = {
    deckId: 'tema-ejemplo',
    card: { id: 'CARD-001', concepto: 'Pregunta pendiente completa', respuesta: 'Respuesta pendiente completa' },
  };

  it('detecta una ficha completa en un artefacto público', () => {
    expect(findPendingCardLeaks([pending], [{
      path: 'dist/assets/index.js',
      content: 'CARD-001 Pregunta pendiente completa Respuesta pendiente completa',
    }])).toEqual([{ deckId: 'tema-ejemplo', cardId: 'CARD-001', assetPaths: ['dist/assets/index.js'] }]);
  });

  it('no considera una fuga un ID que aparece solo en metadatos de revisión', () => {
    expect(findPendingCardLeaks([pending], [{
      path: 'dist/assets/index.js',
      content: 'CARD-001',
    }])).toEqual([]);
  });

  it('detecta la ficha aunque Vite reparta sus campos entre chunks distintos', () => {
    expect(findPendingCardLeaks([pending], [
      { path: 'dist/assets/review.js', content: 'CARD-001' },
      { path: 'dist/assets/concepts.js', content: 'Pregunta pendiente completa' },
      { path: 'dist/assets/answers.js', content: 'Respuesta pendiente completa' },
    ])).toEqual([{
      deckId: 'tema-ejemplo',
      cardId: 'CARD-001',
      assetPaths: ['dist/assets/answers.js', 'dist/assets/concepts.js', 'dist/assets/review.js'],
    }]);
  });
});

describe('auditoría del bundle público de supuestos pendientes', () => {
  const caso = {
    id: 'supuesto-ejemplo',
    titulo: 'Título ficticio de un caso pendiente de revisión',
    enunciado: 'Enunciado ficticio del caso pendiente que nunca debe viajar en el artefacto.',
    preguntas: [{
      enunciado: 'Pregunta ficticia número uno del caso pendiente.',
      explicacion: 'Explicación ficticia de la pregunta número uno del caso.',
      opciones: ['Opción ficticia A bastante larga para la prueba', 'Opción ficticia B bastante larga para la prueba'],
    }],
  };

  it('detecta el enunciado del caso en un chunk perezoso', () => {
    expect(findPendingSupuestoLeaks([caso], [
      { path: 'dist/assets/index.js', content: 'sin nada' },
      { path: 'dist/assets/supuestosData-x.js', content: `const S=[{enunciado:"${caso.enunciado}"}]` },
    ])).toEqual([{ supuestoId: 'supuesto-ejemplo', coincidencias: 1, assetPaths: ['dist/assets/supuestosData-x.js'] }]);
  });

  it('detecta también el texto escapado como cadena JSON (saltos de línea, comillas)', () => {
    const conComillas = { ...caso, enunciado: 'Enunciado con "comillas" y\nsalto de línea, bastante largo para ser distintivo.' };
    const escapado = JSON.stringify(conComillas.enunciado).slice(1, -1);
    expect(findPendingSupuestoLeaks([conComillas], [{ path: 'dist/sw.js', content: `x="${escapado}"` }]).map((l) => l.supuestoId)).toEqual(['supuesto-ejemplo']);
  });

  it('detecta una pregunta o una explicación suelta, no solo el enunciado del caso', () => {
    expect(findPendingSupuestoLeaks([caso], [{ path: 'dist/assets/a.js', content: caso.preguntas[0].explicacion }])).toHaveLength(1);
    expect(findPendingSupuestoLeaks([caso], [{ path: 'dist/assets/a.js', content: caso.preguntas[0].enunciado }])).toHaveLength(1);
  });

  it('no da fuga por frases cortas ni por opciones que coinciden con una ficha publicada', () => {
    expect(findPendingSupuestoLeaks([caso], [{ path: 'dist/assets/a.js', content: `Pregunta corta ${caso.preguntas[0].opciones![0]}` }])).toEqual([]);
  });

  it('un dist limpio no da fugas', () => {
    expect(findPendingSupuestoLeaks([caso], [{ path: 'dist/assets/index.js', content: 'const S=[],U=[];export{S as SUPUESTOS}' }])).toEqual([]);
  });

  it('lee las entradas del precaché del service worker', () => {
    const sw = 'precacheAndRoute([{url:"assets/index-abc.js",revision:null},{url:"index.html",revision:"1a2b"},{url:"assets/index-abc.js",revision:null}])';
    expect(precacheUrls(sw)).toEqual(['assets/index-abc.js', 'index.html']);
  });
});
