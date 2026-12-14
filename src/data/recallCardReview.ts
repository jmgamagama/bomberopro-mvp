/**
 * Fichas sueltas que NO cuentan como revisadas aunque su mazo lo esté (auditoría 26/10/2026, A-EPI).
 * Motivo: contenido claramente fuera del epígrafe del anexo I (BOP Badajoz n.º 135, 17/07/2026):
 *  - Tema 36 pide «municipios: denominación, ubicación y límites administrativos»: el código INE no está.
 *  - Tema 38 enuncia solo tres ITF (Horario, EPIs y vestuario, Limpieza): la ITF de EPIs de uso colectivo no está.
 *  - Tema 39 pide el «Manual software de navegación S.O.S. Profesional»: el SOS «Módulo de personal»
 *    (calendario, tareas, guardias, sesión) no es navegación.
 * El alumno no las ve (se filtran al cargar el mazo); el propietario o el admin de revisión sí.
 * También se retiran fichas sin fuente oficial verificable (auditoría de localizaciones, 31/10/2026):
 *  - Tema 35: prefijo BA de las provinciales y «carreteras estatales que estructuran Badajoz»; no constan
 *    en el Decreto 98/2008 ni en la Ley 37/2015 (anexo II no asigna provincias ni «principales»).
 * Dudosas (se mantienen, a decidir por JM): audit/fuera-de-epigrafe-dudosas.md.
 *
 * PR #338 (14/12/2026): el alumno tampoco ve las fichas de la #338 cuya familia de fuente tiene los derechos
 * «pendientes» (derechosFuentes.ts: INSST, CEIS y DGT por defecto). Entran en las mismas funciones de retirada
 * (`isCardOutOfSyllabus`, `outOfSyllabusCount` y las revisadas sueltas) para que toda la app las trate igual.
 */
import { isCardRetenidaPorDerechos, retenidasPorDerechos } from './derechosFuentes';

export const OUT_OF_SYLLABUS_CARDS: Readonly<Record<string, readonly string[]>> = {
  // T12 (5) y T28-lote02 (12), antes aquí por fuente solo INSST, se abren el 01/11/2026 (feat/fichas-insst): el propietario acepta el
  // INSST en general; Tema 33 «El riesgo de incendio (I)» y NTP 400 cotejados al literal con los PDF vigentes de insst.es.
  // T8 (23), antes aquí por fuente solo INSST (Tema 33 «El riesgo de incendio (I)» y Tema 41 «Explosiones» del temario del INSST),
  // se abren el 02/11/2026 (feat/insst-lotes): 23 de 23 literales en la página citada del PDF vigente de insst.es
  // (scripts/verificar-insst-lotes.py, data/verificacion/insst-lotes.json); 1 respuesta completada al literal (LIE).
  // T26: INSARAG aceptada como fuente oficial (31/10/2026); esta respuesta une dos viñetas del apdo. 6.2 y no es literal.
  'tema26': ['CPEI-T26-OF-46354134'],
  // T33-lote02: fuera del epígrafe (objeto y ámbito; abastecimiento, hidrantes, BIE y columnas secas), 31/10/2026.
  'tema33-lote02': [
    'CPEI-T33-OF-12C38A2E', 'CPEI-T33-OF-8BECA542', 'CPEI-T33-OF-D3DE288E', 'CPEI-T33-OF-74F4524A',
    'CPEI-T33-OF-C058A1AD', 'CPEI-T33-OF-3FFEFD83', 'CPEI-T33-OF-F8358585', 'CPEI-T33-OF-880AFB06',
    'CPEI-T33-OF-F8BED3D7', 'CPEI-T33-OF-54B394D7', 'CPEI-T33-OF-27C6669B', 'CPEI-T33-OF-A2ED2AEE',
    'CPEI-T33-OF-818C7871', 'CPEI-T33-OF-288169CE', 'CPEI-T33-OF-2204FAF6', 'CPEI-T33-OF-2F67DFE7',
    'CPEI-T33-OF-C279E68B', 'CPEI-T33-OF-12E30316', 'CPEI-T33-OF-714C9F36', 'CPEI-T33-OF-A942FBC2',
    'CPEI-T33-OF-0A02432D', 'CPEI-T33-OF-A5360729',
  ],
  'tema35': ['CPEI-T35-S01-D003AEE18E', 'CPEI-T35-S01-400B30628A'],
  // T36-lote01: S03-887722957A es una ficha meta (cómo se generaron las 165 fichas de límites), no contenido del epígrafe; se retira (01/11/2026).
  'tema36-lote01': [
    'CPEI-T36-S03-887722957A',
    'CPEI-T36-S02-734D640EE3', 'CPEI-T36-S02-6090DF251C', 'CPEI-T36-S02-B08849E3E1', 'CPEI-T36-S02-9A8D6DB432',
    'CPEI-T36-S02-64ABC67D70', 'CPEI-T36-S02-7C73BF41ED', 'CPEI-T36-S02-0037BF95E9', 'CPEI-T36-S02-71A23AB595',
    'CPEI-T36-S02-F26BE13AAA', 'CPEI-T36-S02-C8D4A7B9F0', 'CPEI-T36-S02-A1DB66F378', 'CPEI-T36-S02-7117FFA23D',
    'CPEI-T36-S02-7F16D4007E', 'CPEI-T36-S02-1F51847F2E', 'CPEI-T36-S02-F9795C3665', 'CPEI-T36-S02-EA0FC1FD3D',
    'CPEI-T36-S02-600F8459BF', 'CPEI-T36-S02-AA12BB0F11', 'CPEI-T36-S02-DDF05262D8', 'CPEI-T36-S02-2D925CD3DF',
    'CPEI-T36-S02-BDC822EA2C',
  ],
  'tema36-lote02': [
    'CPEI-T36-S02-47FD12BD6E', 'CPEI-T36-S02-297615769D', 'CPEI-T36-S02-934323137C', 'CPEI-T36-S02-3CF4C7A8C3',
    'CPEI-T36-S02-26AB86A0D4', 'CPEI-T36-S02-E1514C6C4E', 'CPEI-T36-S02-4D1920092C', 'CPEI-T36-S02-23166918FE',
    'CPEI-T36-S02-0515FA0056', 'CPEI-T36-S02-A4E1067663', 'CPEI-T36-S02-C856DAFEE8', 'CPEI-T36-S02-C4E4F0B97F',
    'CPEI-T36-S02-817123A0DD', 'CPEI-T36-S02-B533057D1E', 'CPEI-T36-S02-26F39F3B8A', 'CPEI-T36-S02-45F08EAC3C',
    'CPEI-T36-S02-F0911B689E', 'CPEI-T36-S02-96B1D605A6', 'CPEI-T36-S02-ADA3CCC8E0', 'CPEI-T36-S02-2CF6E62E90',
    'CPEI-T36-S02-2161B7CF7E', 'CPEI-T36-S02-9DD7A04F24', 'CPEI-T36-S02-C711EFB378', 'CPEI-T36-S02-6F1EE76649',
    'CPEI-T36-S02-C3D5CB5CBE', 'CPEI-T36-S02-F349121FC0', 'CPEI-T36-S02-C035E983C9', 'CPEI-T36-S02-B4894BAB3B',
    'CPEI-T36-S02-B9EDBF9D89', 'CPEI-T36-S02-F1E4260A8A', 'CPEI-T36-S02-496C03743E', 'CPEI-T36-S02-3D17FA8A55',
    'CPEI-T36-S02-C7E64CE2DC', 'CPEI-T36-S02-7AE70F9C4A', 'CPEI-T36-S02-6E740CE1E9', 'CPEI-T36-S02-86A8CECBF7',
    'CPEI-T36-S02-8B5B1910BC', 'CPEI-T36-S02-4A51EC0EF5', 'CPEI-T36-S02-552709F706', 'CPEI-T36-S02-4E754909DA',
  ],
  'tema36-lote03': [
    'CPEI-T36-S02-BD3D5C3AF0', 'CPEI-T36-S02-0495013259', 'CPEI-T36-S02-C8D20D9081', 'CPEI-T36-S02-4C001E076A',
    'CPEI-T36-S02-05C57BF2C2', 'CPEI-T36-S02-F876F81ACF', 'CPEI-T36-S02-0138DF0209', 'CPEI-T36-S02-1B69FABB9D',
    'CPEI-T36-S02-F04959E969', 'CPEI-T36-S02-F8D938C798', 'CPEI-T36-S02-EE2D062A35', 'CPEI-T36-S02-75F44AF0BB',
    'CPEI-T36-S02-2C7BF16826', 'CPEI-T36-S02-531F6114C8', 'CPEI-T36-S02-6D5C368B11', 'CPEI-T36-S02-2E626BD70D',
    'CPEI-T36-S02-08DD387C91', 'CPEI-T36-S02-D2618904ED', 'CPEI-T36-S02-9E79A0A25C', 'CPEI-T36-S02-B1CB5648C9',
    'CPEI-T36-S02-005A0BC6B1', 'CPEI-T36-S02-0AFDD87FBF', 'CPEI-T36-S02-CBECDF3C8E', 'CPEI-T36-S02-C7E4277449',
    'CPEI-T36-S02-8B74DC8CEB', 'CPEI-T36-S02-FD1777F96C', 'CPEI-T36-S02-D14A77A951', 'CPEI-T36-S02-F3A594C08A',
    'CPEI-T36-S02-9F17B4B43B', 'CPEI-T36-S02-BF5E4E1D90', 'CPEI-T36-S02-478BF871CF', 'CPEI-T36-S02-5965740323',
    'CPEI-T36-S02-33B5FFA622', 'CPEI-T36-S02-7255670AF8', 'CPEI-T36-S02-316B28F532', 'CPEI-T36-S02-C011F742FD',
    'CPEI-T36-S02-F72AF15955', 'CPEI-T36-S02-41DE851A06', 'CPEI-T36-S02-DF4D9C2B35', 'CPEI-T36-S02-3AAB2FC880',
  ],
  'tema36-lote04': [
    'CPEI-T36-S02-68594D9C71', 'CPEI-T36-S02-7B309950F7', 'CPEI-T36-S02-454F413966', 'CPEI-T36-S02-819AB5AE16',
    'CPEI-T36-S02-1705CD96BA', 'CPEI-T36-S02-497D42CF42', 'CPEI-T36-S02-7E911F7387', 'CPEI-T36-S02-DEBDA1EBDE',
    'CPEI-T36-S02-F9498B3DD7', 'CPEI-T36-S02-B6F5F8BF84', 'CPEI-T36-S02-5B3DAE11C1', 'CPEI-T36-S02-CC387247B5',
    'CPEI-T36-S02-13F2719D89', 'CPEI-T36-S02-1D033A083D', 'CPEI-T36-S02-0D9FBFC4CC', 'CPEI-T36-S02-15E7EBB5ED',
    'CPEI-T36-S02-AC67C1AB49', 'CPEI-T36-S02-B32938D651', 'CPEI-T36-S02-6BE1B6C7AD', 'CPEI-T36-S02-DCDC8B830F',
    'CPEI-T36-S02-D18608407E', 'CPEI-T36-S02-5BED43B4D2', 'CPEI-T36-S02-180AB52F1F', 'CPEI-T36-S02-1D18F1A3D8',
    'CPEI-T36-S02-D579593253', 'CPEI-T36-S02-25E8FB1A99', 'CPEI-T36-S02-0EB8A33AE9', 'CPEI-T36-S02-4C1079B1F4',
    'CPEI-T36-S02-A1840AF79C', 'CPEI-T36-S02-407F06E0D5', 'CPEI-T36-S02-C6858A4C8C', 'CPEI-T36-S02-934476D791',
    'CPEI-T36-S02-A479E3335D', 'CPEI-T36-S02-B3A6094A1F', 'CPEI-T36-S02-FA188DCAD1', 'CPEI-T36-S02-69F0CEC0EF',
    'CPEI-T36-S02-6568268B31', 'CPEI-T36-S02-F97FB7EA97', 'CPEI-T36-S02-4A6F512A3C',
  ],
  'tema36-lote05': [
    'CPEI-T36-S02-3E904D9066', 'CPEI-T36-S02-262765F578', 'CPEI-T36-S02-FCCD9B2836', 'CPEI-T36-S02-853A101A49',
    'CPEI-T36-S02-C21C49F32D', 'CPEI-T36-S02-D13D92812A', 'CPEI-T36-S02-0A6A5DCC8F', 'CPEI-T36-S02-73F6C9D642',
    'CPEI-T36-S02-2B7DEA4AC8', 'CPEI-T36-S02-B77D88C7BF', 'CPEI-T36-S02-9D6594229B', 'CPEI-T36-S02-3CEDD4FF84',
    'CPEI-T36-S02-E10E7EECEF', 'CPEI-T36-S02-EFB34911C2', 'CPEI-T36-S02-0746E94BDE', 'CPEI-T36-S02-4BA3F1C115',
    'CPEI-T36-S02-8524F80628', 'CPEI-T36-S02-6A0E94F59D', 'CPEI-T36-S02-5057CACF71', 'CPEI-T36-S02-24B02632E4',
    'CPEI-T36-S02-B87742374F', 'CPEI-T36-S02-1A1274C657', 'CPEI-T36-S02-E2103A00F9', 'CPEI-T36-S02-5B7C753ED6',
    'CPEI-T36-S02-DC02850501',
  ],
  // Tema 38: el anexo I (BOP nº 135) solo enuncia las ITF de Horario, EPIs y vestuario de permanencia y Limpieza de EPIs
  // en el parque. La «ITF Gestión de equipos de protección de uso colectivo» (30 fichas GES) queda como ampliación no visible
  // (decisión del propietario, 31/10/2026). Ver docs/AMPLIACION_T38_GES.md.
  'tema38': [
    'CPEI-T38-GES-001', 'CPEI-T38-GES-002', 'CPEI-T38-GES-003', 'CPEI-T38-GES-004', 'CPEI-T38-GES-005', 'CPEI-T38-GES-006',
    'CPEI-T38-GES-007', 'CPEI-T38-GES-008', 'CPEI-T38-GES-009', 'CPEI-T38-GES-010', 'CPEI-T38-GES-011', 'CPEI-T38-GES-012',
    'CPEI-T38-GES-013', 'CPEI-T38-GES-014', 'CPEI-T38-GES-015', 'CPEI-T38-GES-016', 'CPEI-T38-GES-017', 'CPEI-T38-GES-018',
    'CPEI-T38-GES-019', 'CPEI-T38-GES-020', 'CPEI-T38-GES-021', 'CPEI-T38-GES-022', 'CPEI-T38-GES-023', 'CPEI-T38-GES-024',
    'CPEI-T38-GES-025', 'CPEI-T38-GES-026', 'CPEI-T38-GES-027', 'CPEI-T38-GES-028', 'CPEI-T38-GES-029', 'CPEI-T38-GES-030',
  ],
  'tema39': [
    'CPEI-T39-SPE-001', 'CPEI-T39-SPE-002', 'CPEI-T39-SPE-003', 'CPEI-T39-SPE-004',
    'CPEI-T39-SPE-005', 'CPEI-T39-SPE-007', 'CPEI-T39-SPE-008', 'CPEI-T39-SPE-009',
    'CPEI-T39-SPE-010', 'CPEI-T39-SPE-011', 'CPEI-T39-SPE-012', 'CPEI-T39-SPE-013',
    'CPEI-T39-SPE-014', 'CPEI-T39-SPE-015', 'CPEI-T39-SPE-016', 'CPEI-T39-SPE-017',
    'CPEI-T39-SPE-018', 'CPEI-T39-SPE-019',
  ],
};

const ALL = new Set(Object.values(OUT_OF_SYLLABUS_CARDS).flat());

/**
 * ¿Esta ficha se retira de la vista del alumno? Por estar fuera del epígrafe (OUT_OF_SYLLABUS_CARDS) o, en la
 * #338, por tener su familia de fuente con derechos pendientes (derechosFuentes.ts).
 */
export function isCardOutOfSyllabus(cardId: string): boolean {
  return ALL.has(cardId) || isCardRetenidaPorDerechos(cardId);
}

/** Fichas retiradas de un mazo (0 si ninguna): fuera del epígrafe más retenidas por derechos, sin contar dos veces. */
export function outOfSyllabusCount(deckId: string): number {
  let n = OUT_OF_SYLLABUS_CARDS[deckId]?.length ?? 0;
  for (const id of retenidasPorDerechos(deckId)) if (!ALL.has(id)) n++;
  return n;
}

/**
 * Fichas revisadas una a una dentro de un mazo que sigue pendiente (verificadas con fuente oficial).
 * El alumno solo ve estas fichas del mazo; el resto sigue oculto hasta que se revise el lote entero.
 */
export const REVIEWED_CARDS_IN_PENDING_DECKS: Readonly<Record<string, readonly string[]>> = {
  // T25 lote 02 (02/11/2026, feat/t25-adr, docs/REVISION_T25_ADR_2026-11-02.md): ADR 2025 publicado en el BOE (BOE-A-2025-77,
  // edición vigente en 2026, con su corrección de errores BOE-A-2025-8910). Los caps. 2.1 y 2.2 están publicados como imagen:
  // respuesta entera y seguida en la transcripción literal de la página citada (scripts/verificar-t25-adr.py,
  // data/verificacion/t25-adr-transcripciones.json); 27 respuestas sustituidas por el literal. Siguen ocultas 6 de 68.
  // 08/11/2026 (feat/t25-ocultas, docs/REVISION_T25_OCULTAS_2026-11-08.md): se abren 5 de esas 6 (tabla de 2.2.3.1.3 leída por
  // «cabecera: celda», rúbricas C1-C4 y C5-C8 de 2.2.8.1.4.1 y M4, que la corrección BOE-A-2025-8910 no toca). Sigue oculta
  // 5C738625 (el BOE imprime «-0-0-» con ceros).
  'tema25-lote02': [
    'CPEI-T25-OF-67379FD7', 'CPEI-T25-OF-70248DDB', 'CPEI-T25-OF-B4A31082', 'CPEI-T25-OF-55C1E681',
    'CPEI-T25-OF-FA53A0E6', 'CPEI-T25-OF-26F13EB5', 'CPEI-T25-OF-62F1EA55', 'CPEI-T25-OF-C90181B5',
    'CPEI-T25-OF-9AABB1A7', 'CPEI-T25-OF-2B113A7F', 'CPEI-T25-OF-DBFB4CA9', 'CPEI-T25-OF-11590175',
    'CPEI-T25-OF-4AF2CAF4', 'CPEI-T25-OF-0501975D', 'CPEI-T25-OF-A9A44D5D', 'CPEI-T25-OF-595BFBDE',
    'CPEI-T25-OF-25E14C6B', 'CPEI-T25-OF-D9BC1B41', 'CPEI-T25-OF-3D79C9EF', 'CPEI-T25-OF-A8591FCF',
    'CPEI-T25-OF-527ED362', 'CPEI-T25-OF-A09D6515', 'CPEI-T25-OF-183C218C', 'CPEI-T25-OF-CF384C4F',
    'CPEI-T25-OF-A8A265E0', 'CPEI-T25-OF-C38AAF6C', 'CPEI-T25-OF-424620FB', 'CPEI-T25-OF-42D43D73',
    'CPEI-T25-OF-40F37618', 'CPEI-T25-OF-479F34FA', 'CPEI-T25-OF-4450F6BA', 'CPEI-T25-OF-9229C1DB',
    'CPEI-T25-OF-B2C2E0F3', 'CPEI-T25-OF-99DF9A80', 'CPEI-T25-OF-428CB691', 'CPEI-T25-OF-73E6D90F',
    'CPEI-T25-OF-4A114FAA', 'CPEI-T25-OF-0F2381D8', 'CPEI-T25-OF-DA885FD5', 'CPEI-T25-OF-505607B0',
    'CPEI-T25-OF-E8399826', 'CPEI-T25-OF-358A9F00', 'CPEI-T25-OF-C304B76F', 'CPEI-T25-OF-AD8C1050',
    'CPEI-T25-OF-75E8E972', 'CPEI-T25-OF-7C0CE295', 'CPEI-T25-OF-C701648F', 'CPEI-T25-OF-5DC19F1F',
    'CPEI-T25-OF-B8A1AD30', 'CPEI-T25-OF-1CE6D185', 'CPEI-T25-OF-F991C7F6', 'CPEI-T25-OF-FCCF08B8',
    'CPEI-T25-OF-901620F9', 'CPEI-T25-OF-031AD006', 'CPEI-T25-OF-5106BA4C', 'CPEI-T25-OF-2865A674',
    'CPEI-T25-OF-781D6CC8', 'CPEI-T25-OF-464F1B08', 'CPEI-T25-OF-ACA2BDD3', 'CPEI-T25-OF-1E4EA99A',
    'CPEI-T25-OF-D45ECC4A', 'CPEI-T25-OF-E68BFB5B',
    'CPEI-T25-OF-93364B71', 'CPEI-T25-OF-DAAE33DD', 'CPEI-T25-OF-FF2DDF29', 'CPEI-T25-OF-0F41B664',
    'CPEI-T25-OF-AE853C67',
  ],
  // 08/11/2026 (feat/mazos-cotejados, docs/REVISION_MAZOS_COTEJADOS_2026-11-08.md): salen de esta lista los mazos que ya tenían TODAS
  // sus fichas cotejadas aquí (o retiradas por fuera del epígrafe en OUT_OF_SYLLABUS_CARDS) y pasan a «revisado» (MAZOS_REVISADOS en
  // recallReview.ts; motivo en recallReviewMotivos.ts). No se abre ninguna ficha nueva salvo CPEI-T21-OF-EF78C163. El detalle de cada
  // lista queda en el historial de git (f365daa) y en los informes:
  //  - 'tema21' (42/42) y 'tema21-lote02' (73/73): Manual básico de rescate de la DGT (ed. 2019, PDF de dgt.es sha256 9d084c2f…), aceptado
  //    el 02/11/2026 (feat/t21-dgt, docs/REVISION_T21_DGT_2026-11-02.md). EF78C163 se abre el 08/11/2026: respuesta recortada al literal
  //    seguido de la pág. 143 («emisión de vapores muy inflamables, a baja presión, que aumenta la potencia del fuego»), sin la errata «le».
  //  - 'tema15' (92/92): 33 BOE (RD 1644/2008, RD 1215/1997, REBT ITC-BT-40) del 01/11/2026 (feat/abrir-t32-t9-t15), 3 recitadas al
  //    literal del RD 1644/2008 (feat/t15-literal) y 56 INSST (NTP 221, 841, 842 y Guía técnica de equipos de trabajo, feat/fichas-insst);
  //    docs/REVISION_T32_T9_T15.md, data/verificacion/abrir-t32-t9-t15.json (92 «ok»).
  //  - 'tema9' ya había salido el 08/11/2026 (feat/t9-ocultas): 84 de 84 literales.
  //  - 'tema36-lote01' a 'tema36-lote08': lote 01 con CEDEX, Inventario de Presas del MITECO, red Pfafstetter del MITECO, vértices y NGBE
  //    del IGN, RD 1545/2007, temario (BOP nº 135/2026), BOE-A-2003-989 (Ramsar) e INE tabla 2859; lotes 02 a 05, poblaciones y tramo con
  //    la tabla 2859 del INE; lotes 06 a 08, límites con el WFS de Unidades Administrativas del IGN (docs/PENDIENTES_T36_T37_2026-10-31.md;
  //    scripts/verificar-t36-fuentes.py repetido en directo el 08/11/2026: 165 poblaciones, 165 códigos y 165 límites coinciden).
  //    Los códigos INE y la ficha meta S03 siguen ocultos por OUT_OF_SYLLABUS_CARDS, como en tema26, tema33-lote02, tema38 y tema39.
};

const REVIEWED_SUELTAS = new Map(
  Object.entries(REVIEWED_CARDS_IN_PENDING_DECKS).map(([deck, ids]) => [deck, new Set(ids.filter((id) => !isCardOutOfSyllabus(id)))]),
);

/** ¿Esta ficha de un mazo pendiente está revisada por sí sola? */
export function isCardReviewedInPendingDeck(deckId: string, cardId: string): boolean {
  return REVIEWED_SUELTAS.get(deckId)?.has(cardId) ?? false;
}

/** Nº de fichas revisadas sueltas de un mazo pendiente (0 si ninguna). */
export function reviewedCardCount(deckId: string): number {
  return REVIEWED_SUELTAS.get(deckId)?.size ?? 0;
}
