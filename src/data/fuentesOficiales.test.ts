import { describe, expect, it } from 'vitest';
import { boeUrl, nombreDocumento, resolverFuente } from './fuentesOficiales';

describe('fuentes oficiales', () => {
  it('da nombre a los códigos de documento de la base de datos', () => {
    for (const c of ['EAEXT', 'LBRL', 'LIEXT', 'RD1215', 'RIPCI', 'RSCIEI']) expect(nombreDocumento(c)).not.toBe(c);
    expect(nombreDocumento('XYZ')).toBe('XYZ');
  });
  it('usa la URL oficial de los datos y le añade el artículo citado', () => {
    const f = resolverFuente('Ley 31/1995 (LPRL), Artículo 3. Ambito de aplicación, apdo. 2. BOE-A-1995-24292, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292');
    expect(f.url).toBe('https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292#a3');
    expect(f.texto).not.toContain('https://');
    expect(f.etiqueta).toBe('Ver en el BOE');
  });
  it('deduce el enlace del identificador BOE-A y respeta «bis»', () => {
    expect(resolverFuente('LPRL, Artículo 32 bis. BOE-A-1995-24292').url).toBe(boeUrl('BOE-A-1995-24292', '32bis'));
  });
  it('sin artículo único no pone ancla', () => {
    expect(resolverFuente('RD 1215/1997, anexo II, 4.3.3.b. BOE-A-1997-17824').url).toBe(boeUrl('BOE-A-1997-17824'));
  });
  it('no inventa enlaces', () => {
    expect(resolverFuente('PT01 Procedimiento de trabajo: conducción de vehículos CPEI, edición 1').url).toBeNull();
    expect(resolverFuente('Ficha', 'D98').url).toBeNull();
    expect(resolverFuente('Ficha', 'CE').url).toBe(boeUrl('BOE-A-1978-31229'));
  });
  it('reconoce los PDF del portal de transparencia de la Diputación (antes no enlazaban, bug detectado en tema 4)', () => {
    const url = 'https://transparencia.dip-badajoz.es/download/332/equipo-de-gobierno/21026/acuerdo.pdf#page=1';
    const f = resolverFuente(`Acuerdo de reorganización, pág. 1. Texto íntegro oficial: ${url}`);
    expect(f.url).toBe(url);
    expect(f.texto).not.toContain('https://');
  });
  it('enlaza al BOP de Badajoz en la página exacta citada (p. ej. tema 37)', () => {
    const url = 'https://www.dip-badajoz.es/ficheros/bop/bopedictos/2026-06-22000000_2242.pdf#page=6';
    const f = resolverFuente(`Plan de prevención de riesgos laborales del CPEI; texto íntegro oficial (BOP nº 117 de 22/06/2026): ${url}`);
    expect(f.url).toBe(url);
    expect(f.etiqueta).toBe('Ver texto oficial');
  });

  it('no deja restos «): ·» al quitar la URL de una cita con localización añadida', () => {
    const f = resolverFuente('Constitución Española, Artículo 1, apdo. 1. BOE-A-1978-31229, texto consolidado (últ. actualización 20/05/2026): https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a1 · Artículo 1 bis');
    expect(f.texto).toBe('Constitución Española, Artículo 1, apdo. 1. BOE-A-1978-31229, texto consolidado (últ. actualización 20/05/2026) · Artículo 1 bis');
    expect(f.url).toBe('https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a1');
  });
});
