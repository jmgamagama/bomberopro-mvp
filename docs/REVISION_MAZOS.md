# Revisión humana de los mazos de recuerdo

El alumno solo ve publicados los mazos con **revisión humana completa** (`revision: 'revisado'`).
Los demás quedan **«pendiente de revisión»**: no aparecen en Recuerdo, la Sesión diaria, la
bienvenida, el tema prioritario ni las estadísticas del alumno.

- Estado por mazo: `src/data/recallReview.ts` (`REVIEWED_DECKS`; lo que no figura ahí es `pendiente`).
  Cada `RecallDeck` del registro y cada `RecallCard` llevan su campo `revision`.
- Filtro: `getVisibleDecks/Topics/Bloques/TotalCards` en `src/data/recallRegistry.ts`; `getAccessibleDecks`
  y `canAccessTopic` (plan) también excluyen los pendientes. Un tema con lotes mixtos solo muestra sus lotes revisados.

## Criterio

- **revisado**: los temas 35, 38, 39 y 40 (decisión del propietario) y los mazos cuyo informe de
  calidad indica que se revisaron a mano **todas** sus fichas (muestra = total).
- **pendiente**: el informe solo revisó una muestra (normalmente 20 fichas) o, como en el tema 36,
  solo hay comprobaciones automáticas. El tema 33 revisó a mano además sus 23 fichas numéricas,
  pero no las 67: sigue pendiente.

## Quién ve los pendientes (`src/utils/revisionAccess.ts`)

1. **Propietario**: la cuenta con sesión (la misma que `setProgressOwner` en `App.tsx`) cuyo `id` o
   `email` figure en `VITE_REVISION_OWNERS` (lista separada por comas, fijada en el build). Vacía por
   defecto: el repo no guarda el id ni el email de jmgamagama; hay que configurarlo en Vercel.
2. **Admin**: build con `VITE_FEATURE_REVISION_ADMIN=true` (p. ej. una preview interna). No usar en producción.
3. **Solo en `vite dev`**: `localStorage.mira_revision_admin_v1 = '1'`. En un build de producción se ignora.

Es un filtro de interfaz, no un control de acceso: las fichas pendientes siguen en el bundle JS.

## Estado por mazo

> 08/11/2026 (feat/mazos-cotejados): pasan a «revisado» `tema15`, `tema21`, `tema21-lote02` y `tema36-lote01` a `tema36-lote08`,
> que ya tenían todas sus fichas cotejadas una a una (o retiradas por fuera del epígrafe); se abre `CPEI-T21-OF-EF78C163`. Solo
> `tema25-lote02` sigue pendiente con fichas sueltas. Total visible: **3.346**. Ver docs/REVISION_MAZOS_COTEJADOS_2026-11-08.md.
>
> 08/11/2026 (feat/t8-fuego-lote02): se añade `tema8-lote02`, revisado, con 80 fichas literales. Total visible: **3.426**. Ver docs/REVISION_T8_FUEGO_LOTE02_2026-11-08.md.
>
> 08/11/2026 (feat/t25-bleve): se añade `tema25-lote03`, revisado, con 52 fichas literales de BLEVE y boilover. Total visible: **3.478**. Ver docs/REVISION_T25_BLEVE_2026-11-08.md.
>
> 08/11/2026 (feat/t20-forestales): se añade `tema20-lote02`, revisado, con 90 fichas literales de comportamiento, seguridad, autoprotección, táctica, autobombas y herramientas del incendio forestal. T20: 24 → 114. Total visible: **3.568**. Ver docs/REVISION_T20_FORESTALES_2026-11-08.md.
>
> 08/11/2026 (feat/t18-flashover): se añade `tema18-lote02`, revisado, con 66 fichas literales de flashover, rollover, backdraft, explosión de humo e inflamabilidad (Manual de incendios del CEIS Guadalajara, CC BY-NC-SA 4.0). T18: 87 → 153. Total visible: **3.634**. Ver docs/REVISION_T18_FLASHOVER_2026-11-08.md.
>
> 08/11/2026 (feat/t24-velutina): se añade `tema24-lote02`, revisado, con 81 fichas literales de enjambres y enjambrazón, avispa velutina, intervención, EPI y marco legal (MITECO, DOE, BOE, EUR-Lex e INSST). T24: 19 → 100. Total visible: **3.715**. Ver docs/REVISION_T24_VELUTINA_2026-11-08.md.
>
> 08/11/2026 (feat/t14-prioritarios): se añade `tema14-lote02`, revisado, con 88 fichas literales de vehículos prioritarios, carril de emergencia, señales V-1/V-2/V-16/V-24, auxilio en vías, terminología y permisos C1/C/C+E (textos consolidados vigentes del BOE: Ley sobre Tráfico, RGC, RGV, RD 159/2021 y Reglamento General de Conductores). T14: 24 → 112. Total visible: **3.803**. Ver docs/REVISION_T14_PRIORITARIOS_2026-11-08.md.

> 08/11/2026 (feat/t17-primeros-auxilios): se añade `tema17-lote02`, revisado, con 203 fichas literales de primeros auxilios (NTP 524 quemaduras, NTP 469 hemorragias y shock, NTP 546 fracturas, luxaciones y esguinces y NTP 568 contusiones y heridas del INSST), sin RCP ni soporte vital básico. T17: 14 → 217. Total visible: **4.006**. Ver docs/REVISION_T17_PRIMEROS_AUXILIOS_2026-11-08.md.
>
> 14/12/2026 (PR #338, propuesta de separación): las fichas de la #338 de familias con derechos pendientes (INSST 375, CEIS 66, DGT 115) quedan fuera de la vista del alumno y del bundle (src/data/derechosFuentes.ts). Total visible por defecto: **3.450** (4.006 si José acepta las tres). Ver docs/INVENTARIO_DERECHOS_FUENTES_338.md.

Visibles para el alumno: **804** de 3402 fichas.

| Mazo | Fichas | Estado | Visibles alumno | Motivo | Informe |
|---|---:|---|---:|---|---|
| `tema1` | 129 | pendiente | 0 | muestra de 20 de 129 revisada a mano | `/workspace/tema01_calidad.md` |
| `tema2` | 121 | pendiente | 0 | muestra de 20 de 121 revisada a mano | `/workspace/tema02_calidad.md` |
| `tema3` | 66 | pendiente | 0 | muestra de 20 de 66 revisada a mano | `/workspace/tema03_calidad.md` |
| `tema4` | 28 | pendiente | 0 | muestra de 20 de 28 revisada a mano | `/workspace/tema04_calidad.md` |
| `tema5` | 28 | pendiente | 0 | muestra de 20 de 28 revisada a mano | `/workspace/tema05_calidad.md` |
| `tema6` | 94 | pendiente | 0 | muestra de 20 de 94 revisada a mano | `/workspace/tema06_calidad.md` |
| `tema7` | 64 | pendiente | 0 | muestra de 20 de 64 revisada a mano | `/workspace/tema07_calidad.md` |
| `tema8` | 25 | revisado | 25 | 2 del RIPCI y 23 literales en la página citada de los Temas 33 y 41 del INSST (PDF vigentes de insst.es), 02/11/2026 | `docs/REVISION_INSST_LOTES_2026-11-02.md` |
| `tema8-lote02` | 80 | revisado | 80 | 80 de 80 literales en la página del PDF oficial (INSST: Temas 33 y 41, Enciclopedia OIT cap. 41, NTP 379 y NTP 599; MITECO) o en el bloque del BOE consolidado (RD 656/2017 ITC MIE APQ-0/APQ-1, Ley 43/2003 de Montes) citados; 0 respuestas repetidas en el registro, 08/11/2026 (feat/t8-fuego-lote02) | `docs/REVISION_T8_FUEGO_LOTE02_2026-11-08.md` |
| `tema9` | 84 | revisado | — | 84/84 literales con su fuente oficial (BOE, CTE, NTP 362 con página, IDAE/MITECO al pie de la letra y EUR-Lex); las 16 últimas el 08/11/2026 (feat/t9-ocultas): 11 transcritas desde la imagen del PDF del IDAE, 4 con fragmentos literales (2 BOE, 2 IDAE) y 1 con la pregunta acotada | `data/tema09/tema09_calidad.md`, `docs/REVISION_T9_NTP362_2026-11-02.md`, `docs/REVISION_T9_FUENTES_UE_2026-11-02.md`, `docs/REVISION_T9_OCULTAS_2026-11-08.md` |
| `tema10` | 34 | pendiente | 0 | muestra de 20 de 34 revisada a mano | `/workspace/tema10_calidad.md` |
| `tema10-lote02` | 13 | revisado | 13 | 13/13 revisadas a mano | `/workspace/tema10_lote02_calidad.md` |
| `tema11` | 57 | revisado | 57 | 57 de 57 literales en el bloque del BOE consolidado vigente (RIPCI BOE-A-2017-6606, ITC MIE APQ-1 BOE-A-2017-8755, RSCIEI BOE-A-2025-7190) o en la página del PDF del INSST (Enciclopedia OIT, cap. 41) citados, 02/11/2026 | `docs/REVISION_T11_ESPUMA_2026-11-02.md` |
| `tema12` | 21 | pendiente | 0 | muestra de 20 de 21 revisada a mano | `/workspace/tema12_calidad.md` |
| `tema12-lote02` | 23 | revisado | 23 | 23 de 23 literales en la página citada de las NTP 99 y 536 del INSST, 02/11/2026 | `docs/REVISION_INSST_LOTES_2026-11-02.md` |
| `tema13` | 25 | pendiente | 0 | muestra de 20 de 25 revisada a mano | `/workspace/tema13_calidad.md` |
| `tema13-lote02` | 47 | revisado | 47 | 47 de 47 literales en la página citada (NTP 787, Guía técnica de EPI, fichas de selección y uso del INSST), 02/11/2026 | `docs/REVISION_INSST_LOTES_2026-11-02.md` |
| `tema14` | 24 | pendiente | 0 | muestra de 20 de 24 revisada a mano | `/workspace/tema14_calidad.md` |
| `tema14-lote02` | 88 | revisado | 88 | 88 de 88 literales en el bloque vigente citado del texto consolidado del BOE (RGC 33, RGCond 21, RGV 13, Ley sobre Tráfico 12, RD 159/2021 9); normas vigentes y texto publicado idéntico a la copia (SHA-256); ninguna respuesta sale de una «redacción anterior» ni repite otra del registro, 08/11/2026 (feat/t14-prioritarios) | `docs/REVISION_T14_PRIORITARIOS_2026-11-08.md` |
| `tema15` | 92 | revisado | — | 92/92 literales: 33 BOE (RD 1644/2008, RD 1215/1997, REBT ITC-BT-40), 3 recitadas al literal del RD 1644/2008 y 56 INSST (NTP 221, 841, 842 y Guía técnica de equipos de trabajo); revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/REVISION_T32_T9_T15.md` |
| `tema16` | 48 | revisado | 48 | 48/48 revisadas ficha a ficha | `/workspace/tema16_calidad.md` |
| `tema16-lote02` | 21 | revisado | 21 | 21 de 21 literales en la página citada del RR de la UIT (ed. 2024), UIT aceptada por José, 02/11/2026 (feat/t16-abrir-uit) | `docs/REVISION_T16_LOTE02_2026-11-02.md` |
| `tema17` | 14 | revisado | 14 | 14/14 revisadas a mano | `/workspace/tema17_calidad.md` |
| `tema17-lote02` | 203 | revisado | 203 | 203 de 203 literales en la(s) página(s) citada(s) de cuatro NTP del INSST (524: 59, 469: 61, 546: 48, 568: 35); PDF idénticos a los publicados (SHA-256); ninguna respuesta repite otra del registro, 08/11/2026 (feat/t17-primeros-auxilios) | `docs/REVISION_T17_PRIMEROS_AUXILIOS_2026-11-08.md` |
| `tema18` | 87 | revisado | 87 | 87 de 87 literales en la página citada del PDF del DB SI del CTE vigente (codigotecnico.org, versión de 4 de marzo de 2025, sha256 0a2e78cd…) o del capítulo 41 de la Enciclopedia OIT del INSST (sha256 5c847211…), 02/11/2026 | `docs/REVISION_T18_ESTRUCTURALES_2026-11-02.md` |
| `tema18-lote02` | 66 | revisado | 66 | 66 de 66 literales en la página citada del Manual de incendios del CEIS Guadalajara v6 (parte 3: 58; parte 1: 8), PDF publicados con SHA-256 comprobado, texto de las páginas citadas en data/fuentes; CC BY-NC-SA 4.0; 0 respuestas repetidas, 08/11/2026 (feat/t18-flashover) | `docs/REVISION_T18_FLASHOVER_2026-11-08.md` |
| `tema5` | 28 | revisado | 28 | 28 de 28 literales en el artículo citado del texto único del RRI del CPEI (BOP de Badajoz nº 149, 06/08/2012, anuncio 5370/2012; copia idéntica al anuncio publicado). Modificación de 2022 sin texto publicado: aviso de revisión visible en el tema. docs/REVISION_T5_RRI_2026-11-02.md |
| `tema20` | 24 | pendiente | 0 | muestra de 20 de 24 revisada a mano | `/workspace/tema20_calidad.md` |
| `tema20-lote02` | 90 | revisado | 90 | 90 de 90 literales en la página del PDF oficial (MITECO: protocolo OACEL, diez normas, dieciocho situaciones, atrapamientos, 12 fichas STOP y catálogo de herramientas del CLIF; INSST: documento de la CNSST de 2009), en el bloque del BOE consolidado (Ley 43/2003 de Montes, RD 38/2026 y Directriz básica de 2026) o en el artículo del Plan INFOEX consolidado (DOE) citados; 0 respuestas repetidas en el registro, 08/11/2026 (feat/t20-forestales) | `docs/REVISION_T20_FORESTALES_2026-11-08.md` |
| `tema21` | 42 | revisado | — | 42/42 literales en la página citada del manual de rescate de la DGT (ed. 2019, aceptado el 02/11/2026); revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/REVISION_T21_DGT_2026-11-02.md` |
| `tema21-lote02` | 73 | revisado | — | 73/73 literales en la página citada del manual de rescate de la DGT; EF78C163 abierta el 08/11/2026 con el literal seguido de la pág. 143; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/REVISION_T21_DGT_2026-11-02.md` |
| `tema22` | 33 | pendiente | 0 | muestra de 20 de 33 revisada a mano | `/workspace/tema22_calidad.md` |
| `tema22-lote02` | 27 | revisado | 27 | 27 de 27 literales en la página citada de las NTP 809, 843, 1170 y 1218 del INSST, 02/11/2026 | `docs/REVISION_INSST_LOTES_2026-11-02.md` |
| `tema23` | 21 | pendiente | 0 | muestra de 20 de 21 revisada a mano | `/workspace/tema23_calidad.md` |
| `tema23-lote02` | 23 | pendiente | 0 | 23 de 23 cotejadas con el texto oficial en dos pasadas, 0 errores; falta la revisión del propietario (áreas inundables: RDPH, RD 903/2010 y Directriz 2026) | `data/tema23/tema23_lote02_calidad.md` |
| `tema24` | 19 | revisado | 19 | 19/19 revisadas a mano | `/workspace/tema24_calidad.md` |
| `tema24-lote02` | 81 | revisado | 81 | 81 de 81 literales en la página, el bloque o el texto citados (MITECO: Estrategia del avispón asiático 20 y memoria técnica de Vespa spp. 6; DOE, Orden de 29/04/2021: 40; BOE: RD 209/2002 4, Ley 42/2007 2, Resolución de 7/11/2024 5; EUR-Lex 2016/1141: 2; INSST: 2), PDF publicados con SHA-256 comprobado; 0 respuestas repetidas, 08/11/2026 (feat/t24-velutina) | `docs/REVISION_T24_VELUTINA_2026-11-08.md` |
| `tema25` | 47 | revisado | 47 | 47 de 47 literales en la página citada del ADR 2025 publicado en el BOE (BOE-A-2025-77, edición vigente en 2026, con corrección de errores BOE-A-2025-8910), 02/11/2026 | `docs/REVISION_T25_ADR_2026-11-02.md` |
| `tema25-lote02` | 68 | pendiente | 67 | 62 de 68 literales en la transcripción de la página citada del ADR 2025 (caps. 2.1 y 2.2 publicados como imagen; 27 respuestas sustituidas por el literal), 02/11/2026; + 5 el 08/11/2026 (feat/t25-ocultas: tabla de 2.2.3.1.3, rúbricas C1-C4/C5-C8, M4); sigue oculta 5C738625 (el BOE imprime «-0-0-») | `docs/REVISION_T25_ADR_2026-11-02.md`, `docs/REVISION_T25_OCULTAS_2026-11-08.md` |
| `tema25-lote03` | 52 | revisado | 52 | 52 de 52 literales en la página del PDF oficial (INSST: NTP 293, NTP 294 y Enciclopedia OIT cap. 41, pág. 41.7) o en el bloque del BOE consolidado (RD 656/2017 ITC MIE APQ-1 art. 24, boil-over) citados; 0 respuestas repetidas en el registro, 08/11/2026 (feat/t25-bleve) | `docs/REVISION_T25_BLEVE_2026-11-08.md` |
| `tema26` | 60 | pendiente | 0 | muestra de 20 de 60 revisada a mano | `/workspace/tema26_calidad.md` |
| `tema27` | 22 | pendiente | 0 | muestra de 20 de 22 revisada a mano | `/workspace/tema27_calidad.md` |
| `tema27-lote02` | 30 | pendiente | 0 | 30 de 30 cotejadas con el texto oficial en dos pasadas, 0 errores; falta la revisión del propietario (respuesta al fuego: DB SI y RD 842/2013) | `data/tema27/tema27_lote02_calidad.md` |
| `tema28` | 29 | pendiente | 0 | muestra de 20 de 29 revisada a mano | `/workspace/tema28_calidad.md` |
| `tema28-lote02` | 74 | pendiente | 0 | muestra de 20 de 74 revisada a mano, 0 errores (huecos CEP 38: REBT, RD 337/2014, RD 614/2001, NTP 400) | `/workspace/tema28_lote02_calidad.md` |
| `tema29` | 81 | pendiente | 0 | muestra de 20 de 81 revisada a mano | `/workspace/tema29_calidad.md` |
| `tema30` | 87 | pendiente | 0 | muestra de 20 de 87 revisada a mano | `/workspace/tema30_calidad.md` |
| `tema31` | 83 | pendiente | 0 | muestra de 20 de 83 revisada a mano | `/workspace/tema31_calidad.md` |
| `tema32` | 91 | pendiente | 0 | muestra de 20 de 91 revisada a mano | `/workspace/tema32_calidad.md` |
| `tema33` | 67 | pendiente | 0 | muestra de 20 de 67 revisada a mano | `/workspace/tema33_calidad.md` |
| `tema33-lote02` | 30 | pendiente | 0 | 30 de 30 cotejadas con el texto oficial en dos pasadas, 0 errores; falta la revisión del propietario (mantenimiento PCI: RIPCI anexo II y RD 809/2021) | `data/tema33/tema33_lote02_calidad.md` |
| `tema34-lote01` | 58 | pendiente | 0 | muestra de 20 de 58 revisada a mano | `/workspace/tema34_lote01_calidad.md` |
| `tema34-lote02` | 39 | pendiente | 0 | muestra de 20 de 39 revisada a mano | `/workspace/tema34_lote02_calidad.md` |
| `tema34-lote03` | 35 | pendiente | 0 | muestra de 20 de 35 revisada a mano | `/workspace/tema34_lote03_calidad.md` |
| `tema35` | 150 | revisado | 150 | decisión del propietario | `/workspace/tema35_calidad.md` |
| `tema36-lote01` | 78 | revisado | 56 | 56 de 78 cotejadas una a una: INE tabla 2859, CEDEX, Inventario de Presas y red Pfafstetter del MITECO, IGN (vértices, NGBE), RD 1545/2007, temario y BOE-A-2003-989; 22 retiradas (21 códigos INE y 1 ficha meta); revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote02` | 80 | revisado | 40 | 40 de 80 cotejadas una a una: poblaciones y tramo con la tabla 2859 del INE; 40 códigos INE retirados; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote03` | 80 | revisado | 40 | 40 de 80 cotejadas una a una: poblaciones y tramo con la tabla 2859 del INE; 40 códigos INE retirados; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote04` | 78 | revisado | 39 | 39 de 78 cotejadas una a una: poblaciones y tramo con la tabla 2859 del INE; 39 códigos INE retirados; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote05` | 50 | revisado | 25 | 25 de 50 cotejadas una a una: poblaciones y tramo con la tabla 2859 del INE; 25 códigos INE retirados; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote06` | 55 | revisado | 55 | 55 de 55 cotejadas una a una: límites con el WFS de Unidades Administrativas del IGN; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote07` | 55 | revisado | 55 | 55 de 55 cotejadas una a una: límites con el WFS de Unidades Administrativas del IGN; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema36-lote08` | 55 | revisado | 55 | 55 de 55 cotejadas una a una: límites con el WFS de Unidades Administrativas del IGN; revisado el 08/11/2026 (feat/mazos-cotejados) | `docs/PENDIENTES_T36_T37_2026-10-31.md` |
| `tema37` | 37 | revisado | 37 | 37 de 37 literales en la página citada del BOP de Badajoz nº 117 (22/06/2026, anuncio 2242/2026), 01/11/2026 | `docs/TEMAS_EN_PREPARACION_2026-11-01.md` |
| `tema38` | 198 | revisado | 198 | decisión del propietario | `/workspace/tema38_cambios.md` |
| `tema39` | 149 | revisado | 149 | decisión del propietario | `/workspace/tema39_cambios.md` |
| `tema40` | 213 | revisado | 213 | decisión del propietario | `/workspace/tema40_validacion.md` |

Para publicar un mazo: revisar a mano todas sus fichas, dejarlo constar en su informe de calidad y
añadirlo a `REVIEWED_DECKS` (el test `src/data/recallReview.test.ts` fija la lista y el total).

## Supuestos prácticos

Los supuestos (`src/data/supuestos/`) siguen la misma regla: cada id pasa por `getDeckRevision` y, mientras no
figure en `REVIEWED_DECKS`, es **pendiente**. El alumno solo ve los revisados; la entrada «Supuestos»
(«Casos prácticos» en el menú) aparece cuando hay alguno publicado o el alumno ha importado los suyos.
El contenido va en un chunk aparte que también viaja en el build: es un filtro de interfaz.

Nota (08/11/2026): la tabla de mazos de recuerdo de este documento puede ir detrás del código
(`src/data/recallReview.ts`); el estado vigente de cada mazo de fichas está ahí y en
`docs/AUDITORIA_FICHAS.md`. Esta sección de supuestos sí está al día.

| Supuesto | Preguntas | Estado | Motivo |
|---|---:|---|---|
| `supuesto-t21-ve-01` | 7 | revisado | 7/7 cotejadas al literal con el manual DGT-APRAT ed. 2019 (sha256 9d084c2f…); 5 respuestas reescritas (`docs/REVISION_SUPUESTOS_LOTE1_2026-11-08.md`) |
| `supuesto-t32-vivienda-01` | 9 | revisado | 9/9 cotejadas al literal con CTE DB SI 5 (sha256 0a2e78cd…, págs. 36-37), Guía técnica de EPI y NTP 787 del INSST; 3 respuestas reescritas |
| `supuesto-t33-agua-01` | 8 | revisado | 8/8 cotejadas con el RIPCI BOE-A-2017-6606 (últ. act. publicada 03/09/2025); 3 cálculos con cifras del reglamento (2×160×60=19.200 l y 500×60=30.000 l) |
| `supuesto-t9-hidrostatica-01` | 6 | revisado | 6/6: OpenStax 14.1, 14.2 y 14.6 (fuente educativa) y RD 2032/2009 tabla 8 (1 bar = 10⁵ Pa); 2 respuestas reescritas (`docs/REVISION_SUPUESTOS_LOTE2_2026-11-08.md`) |
| `supuesto-t9-pascal-arquimedes-01` | 6 | revisado | 6/6: OpenStax 14.3 y 14.4; 1 respuesta reescrita al literal («flotará») |
| `supuesto-t9-caudal-01` | 5 | revisado | 5/5: OpenStax 14.5 (Q = Av, ecs. 14.13 y 14.14, ejemplo 14.5) |
| `supuesto-t9-bernoulli-perdidas-01` | 7 | revisado | 7/7: OpenStax 14.6 y artículo docente UPV (Bernoulli real y Darcy-Weisbach, págs. 4-5); 1 respuesta reescrita al literal |
| `supuesto-t9-descarga-chorro-01` | 5 | revisado | 5/5: OpenStax 3.5, 9.2, 14.5 y 14.6; 1 pregunta acotada |
| `supuesto-t9-bombeo-01` | 6 | revisado | 6/6: guía de bombas del IDAE al pie de la letra (págs. impresas 14, 24 y 25; PDF sha256 d9fa0d48…) y OpenStax 7.4 y 8.1; 1 pregunta acotada |
| `supuesto-t22-poleas-01` | 6 | revisado | 6/6: recurso «Pasear sin barreras» 3.3 de la Xunta y OpenStax 7.4 y 8.1; 2 respuestas reescritas al literal y 1 pregunta acotada |

Para publicar un supuesto: revisar a mano cada pregunta contra su fuente y añadir su id a `REVIEWED_DECKS`.

