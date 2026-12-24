import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TEMA19_LOTE01_RECALL_CARDS as CARDS, TEMA19_LOTE01_RECALL_META as META } from './tema19Lote01Recall';
import { getDeckRevision } from './recallReview';

const xml = readFileSync(resolve(__dirname, '../../data/fuentes/BOE-A-2025-7190/texto.xml'), 'utf8');

describe('tema 19 · lote 1 (RSCIEI, tabla 1.3.5)', () => {
  it('sigue pendiente de revisión humana: el alumno no lo ve', () => {
    expect(getDeckRevision('tema19-lote01')).toBe('pendiente');
  });

  it('cada cifra está en el texto oficial y cita la fuente', () => {
    expect(CARDS.length).toBe(META.count);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
    expect(new Set(CARDS.map((c) => c.concepto)).size).toBe(CARDS.length);
    for (const c of CARDS) {
      expect(xml).toContain(c.respuesta.split(' ')[0]);
      expect(c.fuente).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2025-7190');
    }
  });
});
