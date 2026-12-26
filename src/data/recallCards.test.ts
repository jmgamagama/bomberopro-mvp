import { describe, expect, it } from 'vitest';
import { toRecallCards } from './recallCards';
import type { RecallDeck, RecallSourceCard } from './recallRegistry';

const deck = { id: 'tema1', topicId: 'tema1', tema: 1, shortLabel: 'T1' } as unknown as RecallDeck;
const ficha = (fuente: string, localizacion?: string) =>
  ({ id: 'x', concepto: '¿?', respuesta: 'r', fuente, localizacion }) as unknown as RecallSourceCard;

describe('toRecallCards · cita de la fuente', () => {
  it('no repite la localización si la fuente ya la incluye', () => {
    const [c] = toRecallCards(deck, [ficha('Constitución Española, Artículo 1, apdo. 1. BOE-A-1978-31229', 'Constitución Española, Artículo 1, apdo. 1')]);
    expect(c.fuente).toBe('Constitución Española, Artículo 1, apdo. 1. BOE-A-1978-31229');
  });

  it('añade la localización cuando la fuente no la trae', () => {
    const [c] = toRecallCards(deck, [ficha('BOE-A-1978-31229', 'Artículo 2')]);
    expect(c.fuente).toBe('BOE-A-1978-31229 · Artículo 2');
  });
});
