import { describe, expect, it } from 'vitest';
import { isCardRetenidaPorDerechos, retenidasPorDerechos } from './derechosFuentes';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TEMA32_RECALL_CARDS } from './tema32Recall';
import { TEMA9_RECALL_CARDS } from './tema9Recall';
import { TEMA15_RECALL_CARDS } from './tema15Recall';
import { TEMA16_LOTE02_RECALL_CARDS } from './tema16Lote02Recall';
import { getDeckRevision } from './recallReview';
import { isCardVisible } from './recallRegistry';

/** Comprobación literal del 01/11/2026 (scripts/verificar-fichas-literal.py): solo se ven las fichas «ok». */
const V = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/abrir-t32-t9-t15.json'), 'utf8')) as {
  mazos: Record<string, { id: string; estado: string }[]>;
};
const MAZOS = { tema32: TEMA32_RECALL_CARDS, tema9: TEMA9_RECALL_CARDS, tema15: TEMA15_RECALL_CARDS } as const;
const ACEPTADA = /https:\/\/(?:eur-lex\.europa\.eu\/legal-content\/ES\/TXT\/HTML\/\?uri=CELEX:02012R0547-20170109|www\.miteco\.gob\.es\/content\/dam\/miteco\/es\/energia\/files-1\/Eficiencia\/RITE\/documentosreconocidosrite\/Gu%C3%ADas%20t%C3%A9cnicas\/Guia_Bombas_Ventiladores\.pdf#page=\d+|search\.itu\.int\/history\/HistoryDigitalCollectionDocLibrary\/1\.49\.48\.es\.301\.pdf#page=\d+|www\.(boe\.es\/buscar\/act\.php\?id=BOE-A-\d{4}-\d+#[\w-]+|codigotecnico\.org\/pdf\/Documentos\/\w+\/DB\w+\.pdf#page=\d+|insst\.es\/documents\/94886\/\d+\/(ntp_221|ntp_362|841\+web|842\+web|Gu%C3%ADa\+t%C3%A9cnica\+para\+la\+evaluaci%C3%B3n\+y\+prevenci%C3%B3n\+de\+los\+riesgos\+relativos\+a\+la\+utilizaci%C3%B3n\+de\+los\+equipos\+de\+trabajo)\.pdf#page=\d+))/;
// UIT aceptada como fuente oficial por José (02/11/2026, feat/t16-abrir-uit): solo el Reglamento de Radiocomunicaciones, ed. 2024, vol. 1.
// INSST aceptado como fuente oficial por el propietario (01/11/2026, feat/fichas-insst): NTP 221, 841 y 842 y Guía técnica de equipos de trabajo;
// NTP 362 (T9) desde el 02/11/2026 (feat/t9-ntp362), con el PDF vigente de insst.es y página.
// EUR-Lex y MITECO aceptados por José el 02/11/2026 (feat/t9-fuentes-ue); el IDAE solo si el texto se verifica al pie de la letra:
// la guía técnica de bombas del IDAE (PDF de miteco.gob.es, con página) y el Reglamento (UE) 547/2012 consolidado (EUR-Lex).

// PR #338 (14/12/2026): las fichas de familias con derechos pendientes (derechosFuentes.ts) no se ven; las cifras
// se expresan como «total del cotejo − retenidas» para que vuelvan solas al total cuando José acepte la familia.
const ret = (id: string) => retenidasPorDerechos(id).size;

describe('T32, T9 y T15: se abren solo las fichas literales con fuente aceptada', () => {
  it.each(Object.keys(MAZOS))('%s: la verificación cubre todas sus fichas', (m) => {
    // T32 se publica entero; T9 también desde el 08/11/2026 (feat/t9-ocultas, 84 de 84) y T15 desde el 08/11/2026 (feat/mazos-cotejados, 92 de 92).
    expect(getDeckRevision(m)).toBe('revisado');
    expect(V.mazos[m].map((x) => x.id).sort()).toEqual(MAZOS[m as keyof typeof MAZOS].map((c) => c.id).sort());
  });
  it('cuántas se abren: T32 91 de 91, T9 84 de 84, T15 92 de 92', () => {
    const vistas = (m: keyof typeof MAZOS) => MAZOS[m].filter((c) => isCardVisible(m, c.id)).length;
    expect([vistas('tema32'), vistas('tema9'), vistas('tema15')]).toEqual([91, 84 - ret('tema9'), 92]);
  });
  it.each(Object.keys(MAZOS))('%s: visible ⇔ «ok» en la comprobación literal, con cita y enlace a BOE, CTE, INSST, IDAE/MITECO o EUR-Lex aceptado', (m) => {
    const estado = new Map(V.mazos[m].map((x) => [x.id, x.estado]));
    for (const c of MAZOS[m as keyof typeof MAZOS]) {
      const visible = isCardVisible(m, c.id);
      expect(visible, c.id).toBe(estado.get(c.id) === 'ok' && !isCardRetenidaPorDerechos(c.id));
      if (visible) expect(c.fuente, c.id).toMatch(ACEPTADA);
    }
  });
  it('las visibles que citan IDAE/MITECO o EUR-Lex son solo del T9 y de los documentos aceptados; ningún documento del INSST no aceptado', () => {
    for (const [m, cards] of Object.entries(MAZOS)) {
      for (const c of cards.filter((x) => isCardVisible(m, x.id))) {
        if (/miteco|idae|eur-lex/i.test(c.fuente)) {
          expect(m, c.id).toBe('tema9');
          expect(c.fuente, c.id).toMatch(/^(IDAE, Guía técnica «Selección de equipos de transporte de fluidos» \(2012\), .*Guia_Bombas_Ventiladores\.pdf#page=\d+|Reglamento \(UE\) 547\/2012 .*CELEX:02012R0547-20170109)$/);
        }
        if (/insst/i.test(c.fuente)) expect(c.fuente, c.id).toMatch(/^(NTP 221|NTP 362|NTP 841|NTP 842|Guía técnica de equipos de trabajo) \(INSST\)/);
      }
    }
  });
  it('tema16-lote02 (UIT): las 21 visibles, «abierta» en data/verificacion/t16-lote02.json y con enlace al RR 2024 de itu.int', () => {
    const T16 = JSON.parse(readFileSync(resolve(__dirname, '../../data/verificacion/t16-lote02.json'), 'utf8')) as { fichas: { id: string; estado: string }[] };
    const estado = new Map(T16.fichas.map((x) => [x.id, x.estado]));
    expect(TEMA16_LOTE02_RECALL_CARDS).toHaveLength(21);
    for (const c of TEMA16_LOTE02_RECALL_CARDS) {
      expect(isCardVisible('tema16-lote02', c.id), c.id).toBe(estado.get(c.id) === 'abierta');
      expect(c.fuente, c.id).toMatch(ACEPTADA);
      expect(c.fuente, c.id).toMatch(/^RR UIT 2024, (núm|cuadro|art)/);
    }
  });
});
