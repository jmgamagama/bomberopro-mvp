import { describe, expect, it } from 'vitest';
import { isCardRetenidaPorDerechos, retenidasPorDerechos, totalRetenidasPorDerechos } from './derechosFuentes';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TEMA9_RECALL_CARDS } from './tema9Recall';
import { getDeckRevision } from './recallReview';
import { getVisibleTotalCards, isCardVisible } from './recallRegistry';

/**
 * feat/t9-ntp362 (02/11/2026): las 11 fichas del T9 que citan la NTP 362 del INSST, cotejadas al literal con el PDF vigente
 * de insst.es (scripts/verificar-t9-ntp362.py → data/verificacion/t9-ntp362.json). Se abren solo las «abierta».
 */
const V = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t9-ntp362.json'), 'utf8')) as {
  script: string;
  fuente: { pdf: string; web: string; sha256: string };
  fichas: { id: string; estado: string; respuesta: string; fuente: string; pagina?: number; motivo?: string }[];
};
const PDF = 'https://www.insst.es/documents/94886/7875530/ntp_362.pdf';
const card = (id: string) => TEMA9_RECALL_CARDS.find((c) => c.id === id)!;

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('T9 · NTP 362 (INSST): solo se abren las fichas literales con página del PDF vigente', () => {
  it('la verificación cubre las 11 fichas de la NTP 362, con la respuesta y la cita actuales', () => {
    expect(V.script).toBe('scripts/verificar-t9-ntp362.py');
    expect(V.fuente.pdf).toBe(PDF);
    expect(V.fuente.sha256).toMatch(/^[0-9a-f]{64}$/);
    const ntp362 = TEMA9_RECALL_CARDS.filter((c) => /NTP 362/.test(c.fuente));
    expect(V.fichas.map((x) => x.id).sort()).toEqual(ntp362.map((c) => c.id).sort());
    for (const x of V.fichas) {
      expect(x.respuesta, x.id).toBe(card(x.id).respuesta);
      expect(x.fuente, x.id).toBe(card(x.id).fuente);
    }
  });

  it('11 abiertas: 8 literales y 3 fórmulas transcritas a mano desde la imagen del PDF (feat/t9-fuentes-ue); visible ⇔ «abierta»', () => {
    expect(V.fichas.filter((x) => x.estado === 'abierta')).toHaveLength(11);
    expect(V.fichas.filter((x) => x.estado === 'oculta')).toHaveLength(0);
    expect(V.fichas.filter((x) => 'metodo' in x).map((x) => x.id).sort()).toEqual([
      'CPEI-T09-OF-0F2FD506', 'CPEI-T09-OF-B4A1C5E5', 'CPEI-T09-OF-D493D3E9',
    ]);
    for (const x of V.fichas) {
      expect(isCardVisible('tema9', x.id), x.id).toBe(x.estado === 'abierta' && !isCardRetenidaPorDerechos(x.id));
      if (x.estado === 'oculta') expect(x.motivo, x.id).toBeTruthy();
    }
  });

  it('cada abierta cita el PDF de insst.es con #page=N y «pág. N» en la localización', () => {
    for (const x of V.fichas.filter((y) => y.estado === 'abierta')) {
      const c = card(x.id);
      expect(c.fuente, x.id).toBe(`${c.localizacion}. INSST-NTP362, PDF oficial de insst.es (1995): ${PDF}#page=${x.pagina}`);
      expect(c.localizacion, x.id).toMatch(new RegExp(`^NTP 362 \\(INSST\\), .*, pág\\. ${x.pagina}$`));
    }
  });

  it('respuestas reescritas al literal del PDF', () => {
    expect(card('CPEI-T09-OF-303FA8EC').respuesta).toBe('Es el producto de la velocidad v del fluido por el área A de la sección transversal del flujo');
    expect(card('CPEI-T09-OF-54865783').concepto).toBe('Según la NTP 362 del INSST, ¿para qué tipo de flujo es válida la ecuación de Bernoulli?');
    expect(card('CPEI-T09-OF-377EBBDC').respuesta).toMatch(/es decir Cd = Cv x Cc$/);
    expect(card('CPEI-T09-OF-0B46FCC3').respuesta).toBe('Aproximadamente 0,81');
    expect(card('CPEI-T09-OF-3869B3CE').respuesta).toBe('f = 64/Re');
  });

  it('fórmulas transcritas a mano desde la imagen del PDF (págs. 3 y 7), con exponentes explícitos', () => {
    expect(card('CPEI-T09-OF-0F2FD506').respuesta).toBe('v2 = [2 (ph − pa) ρ^-1 + 2 gh]^(1/2)');
    expect(card('CPEI-T09-OF-D493D3E9').respuesta).toBe('Qm = Cd Aρ(2gh)^(1/2)');
    expect(card('CPEI-T09-OF-B4A1C5E5').respuesta).toBe('x = v (2y/g)^(1/2)');
    expect(V.fichas.find((x) => x.id === 'CPEI-T09-OF-B4A1C5E5')!.pagina).toBe(7);
  });

  it('T9 revisado (84 de 84 visibles tras feat/t9-ocultas, 08/11/2026; 68 tras feat/t9-fuentes-ue); total visible 3.329 → 3.345', () => {
    expect(getDeckRevision('tema9')).toBe('revisado');
    expect(TEMA9_RECALL_CARDS.filter((c) => isCardVisible('tema9', c.id))).toHaveLength(84 - ret('tema9'));
    expect(getVisibleTotalCards()).toBe(4006 - totalRetenidasPorDerechos()); // #338: 3.450 con INSST, CEIS y DGT pendientes // + 203 del T17 lote 02 (feat/t17-primeros-auxilios, 08/11/2026); + 88 del T14 lote 02 (feat/t14-prioritarios, 08/11/2026); + 81 del T24 lote 02 (feat/t24-velutina, 08/11/2026); + 66 del T18 lote 02 (feat/t18-flashover, 08/11/2026); + 90 del T20 lote 02 (feat/t20-forestales, 08/11/2026); + 80 del T8 lote 02 (feat/t8-fuego-lote02, 08/11/2026); + 1 del T21 (EF78C163, feat/mazos-cotejados, 08/11/2026); + 16 del T9 (feat/t9-ocultas, 08/11/2026); + 5 del T25 (feat/t25-ocultas, 08/11/2026); + 28 del T5 (feat/t5-rri, 02/11/2026); // 2.929 + 114 del T21 (feat/t21-dgt, 02/11/2026); + 109 del T25 (feat/t25-adr, 02/11/2026); + 57 del T11 (feat/t11-espuma, 02/11/2026); + 87 del T18 (feat/t18-estructurales, 02/11/2026)
  });
});
