import { describe, expect, it } from 'vitest';
import { RECALL_TOPICS } from './recallRegistry';

describe('nombres de tema en el índice', () => {
  it('ningún tema se muestra solo como «Tema N»', () => {
    const sinNombre = RECALL_TOPICS.filter((t) => /^tema \d+$/i.test(t.name.trim())).map((t) => t.tema);
    expect(sinNombre).toEqual([]);
  });
});
