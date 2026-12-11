# Mazos ya cotejados que pasan a «revisado» (08/11/2026, rama feat/mazos-cotejados)

Misma pauta que feat/t9-ocultas con `tema9`: un mazo cuyas fichas están **todas** cotejadas una a una con su fuente oficial
(o retiradas por fuera del epígrafe en `OUT_OF_SYLLABUS_CARDS`) deja de ser «pendiente» con fichas sueltas
(`REVIEWED_CARDS_IN_PENDING_DECKS`) y pasa a `MAZOS_REVISADOS`. Promocionar **no abre fichas**: el alumno ya veía las mismas
como mazo parcial. La única ficha nueva es `CPEI-T21-OF-EF78C163`.

## Comprobación previa

Para cada mazo pendiente se cargaron todas sus fichas (`loadRawRecallDeckCards`) y se miró si cada una está en la lista de
revisadas sueltas o en la de fuera del epígrafe (test temporal, no guardado):

| Mazo | Fichas | Cotejadas | Fuera del epígrafe | Sin cotejar | Decisión |
| --- | ---: | ---: | ---: | --- | --- |
| tema15 | 92 | 92 | 0 | — | revisado |
| tema21 | 42 | 42 | 0 | — | revisado |
| tema21-lote02 | 73 | 72 → 73 | 0 | EF78C163 (se abre, ver abajo) | revisado |
| tema25-lote02 | 68 | 67 | 0 | 5C738625 (errata «-0-0-», decisión de José) | **sigue pendiente** |
| tema36-lote01 | 78 | 56 | 22 | — | revisado |
| tema36-lote02 | 80 | 40 | 40 | — | revisado |
| tema36-lote03 | 80 | 40 | 40 | — | revisado |
| tema36-lote04 | 78 | 39 | 39 | — | revisado |
| tema36-lote05 | 50 | 25 | 25 | — | revisado |
| tema36-lote06 | 55 | 55 | 0 | — | revisado |
| tema36-lote07 | 55 | 55 | 0 | — | revisado |
| tema36-lote08 | 55 | 55 | 0 | — | revisado |

## Fuentes de cada mazo (ya documentadas; aquí no se coteja nada nuevo salvo EF78C163)

- **tema15** (92/92): 33 literales del BOE (RD 1644/2008, RD 1215/1997, REBT ITC-BT-40; feat/abrir-t32-t9-t15), 3 recitadas al
  literal del anexo I del RD 1644/2008 (feat/t15-literal) y 56 literales en la página citada de las NTP 221, 841 y 842 y la Guía
  técnica de equipos de trabajo del INSST (feat/fichas-insst). `data/verificacion/abrir-t32-t9-t15.json`: 92 «ok». Informe:
  docs/REVISION_T32_T9_T15.md.
- **tema21** (42/42) y **tema21-lote02** (73/73): Manual básico de rescate en accidentes de tráfico (DGT-APRAT, ed. 2019),
  `scripts/verificar-t21-dgt.py` → 42 de 42 y 73 de 73. Informe: docs/REVISION_T21_DGT_2026-11-02.md (con suplemento de hoy).
- **tema36-lote01 a 08** (365 de 531 visibles; 166 retiradas: 165 códigos INE y la ficha meta S03, decisión del 31/10-01/11/2026):
  lote 01 con CEDEX, Inventario de Presas y red Pfafstetter del MITECO, IGN (vértices geodésicos y NGBE), RD 1545/2007, temario
  (BOP nº 135/2026), BOE-A-2003-989 (Ramsar) e INE tabla 2859; lotes 02-05, población y tramo con la tabla 2859 del INE; lotes
  06-08, límites con el WFS de Unidades Administrativas del IGN. Informe: docs/PENDIENTES_T36_T37_2026-10-31.md.
  **Repetido hoy en directo** `python3 scripts/verificar-t36-fuentes.py` (solo lectura): población 165 coinciden / 0 no; código
  INE 165 / 0; límites 165 / 0; sale con código 0. Las retiradas siguen ocultas, como en tema26, tema33-lote02, tema38 y tema39.

## CPEI-T21-OF-EF78C163

Pág. 143 del PDF de dgt.es (sha256 `9d084c2f…`): «Consiste en le emisión de vapores muy inflamables, a baja presión, que aumenta
la potencia del fuego.» La respuesta pasa de «La emisión…» (no casaba por la errata «le» del PDF) a **«Emisión de vapores muy
inflamables, a baja presión, que aumenta la potencia del fuego»**, tramo literal seguido. La pregunta no se acota.

## No se toca

- `tema25-lote02` y `CPEI-T25-OF-5C738625` (el BOE imprime «-0-0-»; decisión pendiente de José).
- T19 (excluido), T11 y T18 (huecos sin texto en las fuentes aceptadas), algoritmo de repaso.

## Efecto

- `MAZOS_REVISADOS` (+11), motivos en `recallReviewMotivos.ts`; las 11 claves salen de `REVIEWED_CARDS_IN_PENDING_DECKS`, donde
  solo queda `tema25-lote02` (67 fichas).
- Build de producción (`scripts/excluir-mazos-pendientes.ts`): estos 11 módulos viajan enteros, no como stub parcial; sus fichas
  fuera del epígrafe (códigos INE, ficha meta) quedan en el JS y las filtra la interfaz, como ya pasa en tema26, tema33-lote02,
  tema38 y tema39. Fichas en mazos pendientes: 806 → 68 (solo `tema25-lote02`).
- Total visible para el alumno: **3.345 → 3.346** (+1, EF78C163). Pestaña T21: 114 → 115.
- `docs/AUDITORIA_FICHAS.md` regenerado (`npm run auditar:fichas`): 59 mazos, 0 problemas. Los lotes de T36 figuran con «0 %»
  de enlace público: sus fuentes se citan como texto (INE tabla 2859, IGN WFS…), sin URL; no es un problema para el script, pero
  queda anotado por si se quiere añadir el enlace.
- Test nuevo: src/data/mazosCotejados.test.ts. Tests de totales, pestañas y excluir-mazos-pendientes actualizados.
