# Temas «En preparación» y apertura del T37 (01/11/2026, rama feat/t37-abrir)

`getTemasEnPreparacion()` (src/data/recallRegistry.ts) lista los temas 1-40 sin ningún mazo visible para un alumno
(sin cuenta de propietario ni de administrador de revisión). Tras Merge 38 (handoff b1a16eb) salían **7 temas**;
con esta rama salen **6**. Tras feat/t21-dgt y feat/t25-adr (02/11/2026) quedaban **4**: T5, T11, T18 y T19 (excluido).
Tras feat/t11-espuma (02/11/2026) quedaban **3**: T5, T18 y T19 (excluido).
Tras feat/t18-estructurales (02/11/2026) quedaban **2**: T5 y T19 (excluido).
Tras feat/t5-rri (02/11/2026) queda **1**: T19 (excluido). Total visible para el alumno: **3.324**.
Tras feat/t25-ocultas (08/11/2026) sigue quedando **1** (T19, excluido); se abren 5 fichas más del T25. Total visible: **3.329**.
Tras feat/t9-ocultas (08/11/2026) sigue quedando **1** (T19, excluido); se abren las 16 ocultas del T9 (84 de 84, `tema9` revisado). Total visible: **3.345**.
Tras feat/mazos-cotejados (08/11/2026) sigue quedando **1** (T19, excluido); pasan a «revisado» `tema15`, `tema21`, `tema21-lote02` y `tema36-lote01` a `08` (ya cotejados ficha a ficha) y se abre `CPEI-T21-OF-EF78C163` (literal de la pág. 143 del manual de la DGT). Solo `tema25-lote02` sigue pendiente (5C738625). Total visible: **3.346**. Ver docs/REVISION_MAZOS_COTEJADOS_2026-11-08.md.
Tras feat/t8-fuego-lote02 (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema8-lote02` (80 fichas). Total visible: **3.426**.
Tras feat/t25-bleve (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema25-lote03` (52 fichas literales de BLEVE y boilover). Sigue oculta 5C738625. Total visible: **3.478**. Ver docs/REVISION_T25_BLEVE_2026-11-08.md.
Tras feat/t20-forestales (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema20-lote02` (90 fichas literales de MITECO-CLIF, INSST, BOE y DOE; T20 24 → 114). Total visible: **3.568**. Ver docs/REVISION_T20_FORESTALES_2026-11-08.md.
Tras feat/t18-flashover (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema18-lote02` (66 fichas literales del Manual de incendios del CEIS Guadalajara: flashover, backdraft, explosión de humo e inflamabilidad; T18 87 → 153). Total visible: **3.634**. Ver docs/REVISION_T18_FLASHOVER_2026-11-08.md.
Tras feat/t24-velutina (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema24-lote02` (81 fichas literales de MITECO, DOE, BOE, EUR-Lex e INSST: enjambres, avispa velutina, intervención, EPI y marco legal; T24 19 → 100). Total visible: **3.715**. Ver docs/REVISION_T24_VELUTINA_2026-11-08.md.
Tras feat/t14-prioritarios (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema14-lote02` (88 fichas literales del BOE: vehículos prioritarios, señales V, auxilio en vías, terminología y permisos C1/C/C+E; T14 24 → 112). Total visible: **3.803**. Ver docs/REVISION_T14_PRIORITARIOS_2026-11-08.md.
Tras feat/t17-primeros-auxilios (08/11/2026) sigue quedando **1** (T19, excluido); se añade `tema17-lote02` (203 fichas literales de cuatro NTP del INSST sobre primeros auxilios; T17 14 → 217). Total visible: **4.006**. Ver docs/REVISION_T17_PRIMEROS_AUXILIOS_2026-11-08.md.

Integración en `main` (11/12/2026, rama `grok/integrar-fichas-handoff-2026-12`): estos lotes llegan a main con la
decisión de JM del 11/12/2026 sobre INSST y CEIS Guadalajara (docs/PERMISOS_FUENTES.md). Desde el 18/11/2026 el T19 ya no
está excluido (decisión de JM, issue #318): sigue sin fichas y es el único tema «En preparación». Total visible: **4.006**.

| Tema | Epígrafe | Mazo(s) | Por qué no se ve | Qué haría falta |
| --- | --- | --- | --- | --- |
| ~~5~~ | Reglamento de Régimen Interno del CPEI | `tema5` (28) | **Abierto el 02/11/2026 (feat/t5-rri)** con el texto único de 2012 (BOP nº 149, 06/08/2012, anuncio 5370/2012): 28 de 28 literales en el artículo citado. La modificación puntual aprobada inicialmente el 21/06/2022 (BOP nº 145, 01/08/2022, anuncio 3393/2022) no tiene texto publicado (BOP revisados del 02/08/2022 al 02/11/2026; tampoco en el Drive de José): aviso de revisión visible en el tema (docs/REVISION_T5_RRI_2026-11-02.md). | Texto de la modificación de 2022 (expediente de la Secretaría del CPEI) para revisar los artículos afectados. |
| ~~11~~ | Instalaciones de extinción con espuma | `tema11` (57) | **Abierto el 02/11/2026 (feat/t11-espuma)**: mazo nuevo de 57 fichas literales del texto consolidado vigente del BOE (RIPCI BOE-A-2017-6606, ITC MIE APQ-1 del RD 656/2017 BOE-A-2017-8755 y RSCIEI BOE-A-2025-7190) y del capítulo 41 «Incendios» de la Enciclopedia OIT publicada por el INSST (docs/REVISION_T11_ESPUMA_2026-11-02.md). Sin cubrir aún: cálculo de presiones y «otras sustancias que modifican las propiedades del agua». | — |
| ~~18~~ | Incendios estructurales | `tema18` (87) | **Abierto el 02/11/2026 (feat/t18-estructurales)**: mazo nuevo de 87 fichas literales, sin manuales: 48 del DB SI del CTE vigente (codigotecnico.org, versión de 4 de marzo de 2025 con el RD 164/2025; SI 1, SI 2, SI 3 apdo. 8 y anejo SI A) y 39 del capítulo 41 «Incendios» de la Enciclopedia OIT publicada por el INSST (docs/REVISION_T18_ESTRUCTURALES_2026-11-02.md). Sin cubrir aún: «estrategia, táctica y operativa» propias de bomberos (solo criterios generales de la OIT), técnicas de ventilación operativa (ventilación por presión positiva, ventilación táctica), flashover y backdraft con ese nombre (la OIT solo habla de «fenómeno de descarga» y «reavivamiento») y la fase de declive del incendio. | Fuente oficial que trate la táctica de intervención (no hay en BOE/INSST/CTE) o permiso escrito de un manual. |
| 19 | Incendios industriales | — | Sin fichas ni fuente localizada. Ya no está excluido: JM decidió el 18/11/2026 incluirlo (deben estar todos los temas). | Localizar fuente oficial o aceptada y crear el mazo; entra en el reparto editorial con T11 y T18 (issue #318). |
| ~~21~~ | Accidentes de tráfico y excarcelación | `tema21` (42), `tema21-lote02` (73) | **Abierto el 02/11/2026 (feat/t21-dgt)**: Academia, con el criterio delegado por José, acepta el manual de la DGT como fuente oficial; 114 de 115 literales en la página citada (docs/REVISION_T21_DGT_2026-11-02.md). | — |
| ~~25~~ | Mercancías peligrosas (ADR) | `tema25` (47), `tema25-lote02` (68), `tema25-lote03` (52) | **Abierto el 02/11/2026 (feat/t25-adr)**: Academia, con el criterio delegado por José, toma como vigente el ADR 2025 publicado en el BOE (BOE-A-2025-77, con corrección de errores BOE-A-2025-8910); tema25 revisado (47 de 47) y 62 de 68 del lote 02 literales en la página citada (27 respuestas sustituidas por el literal); siguen ocultas 6 (docs/REVISION_T25_ADR_2026-11-02.md). El 08/11/2026 (feat/t25-ocultas) se abren 5 de esas 6; sigue oculta 5C738625 (docs/REVISION_T25_OCULTAS_2026-11-08.md). El 08/11/2026 (feat/t25-bleve) se cubre el hueco «Explosiones físicas, bleve y boilover» con `tema25-lote03` (52 de 52 literales: NTP 293, NTP 294, OIT cap. 41 pág. 41.7 y art. 24 de la ITC MIE APQ-1; docs/REVISION_T25_BLEVE_2026-11-08.md). | — |
| ~~37~~ | Plan de prevención del CPEI-Badajoz | `tema37` (37) | **Abierto en esta rama** (ver abajo). | El «mapa descargable» del epígrafe no aparece en el BOP. |

Mazos sueltos que siguen ocultos dentro de temas ya visibles (no salen «En preparación» porque el tema tiene otro
mazo publicado): ~~`tema9`~~ (**84 de 84 y revisado desde el 08/11/2026**, feat/t9-ocultas: se abren las 14 IDAE y las 2 BOE que quedaban, ver docs/REVISION_T9_OCULTAS_2026-11-08.md; antes 68 de 84 tras feat/t9-ntp362 y feat/t9-fuentes-ue), ~~`tema15`~~ (36 + 56 INSST según
recallCardReview.ts; **92 de 92 y revisado desde el 08/11/2026**, feat/mazos-cotejados) y las fichas «fuera del epígrafe» de T26, T33, T35, T36, T38 y T39. (`tema16-lote02` se abre el 02/11/2026 en feat/t16-abrir-uit, UIT aceptada; `tema12-lote02`, `tema13-lote02`, `tema22-lote02` y las 23 INSST de T8 se abren el 02/11/2026 en feat/insst-lotes).

## T37: por qué se elige y qué se ha hecho

- Es de los temas 35-40 (30 % del examen) y el único de ellos aún en preparación.
- Fuente: Plan de prevención de riesgos laborales del CPEI, **aprobación definitiva publicada en el BOP de Badajoz
  nº 117, de 22/06/2026, anuncio 2242/2026**. Boletín oficial, el mismo tipo de fuente ya usada en T4 (BOP nº 206/2025).
  El PDF publicado (https://www.dip-badajoz.es/ficheros/bop/bopedictos/2026-06-22000000_2242.pdf) se descargó el
  01/11/2026 y es idéntico byte a byte (SHA-256 `8fba5670…adfa30c2`) a `data/fuentes/BOP-BA-2026-2242/anuncio.pdf`.
  No hay versión posterior: es la aprobación definitiva de junio de 2026.
- Cotejo: `python3 scripts/verificar-t37-bop.py --online` (solo lectura) exige que cada respuesta esté entera y
  seguida en la página citada. Resultado: **37 de 37**. Además se leyó cada ficha a mano frente a su párrafo:
  - CPEI-T37-L01-4660EB2EC9 y A597CC01FF (parques de cada PRA): la respuesta se cortaba en el primer parque; se
    completa con la fila literal de la tabla («… Parque Puebla de la Calzada Parque Alburqueque» —errata del BOP— y
    «… Parque Castuera Parque Herrera del Duque»).
  - CPEI-T37-L01-423B47B0B7 (autorización de uso de equipos): la respuesta acababa en «por parte del Jefe/a de» y no
    decía quién autoriza. Se sustituye por la función literal del Jefe/a de Servicio de Formación (pág. 15): «Comunicar
    al oficial … proceda a la autorización del uso del equipo de trabajo por parte del trabajador.»
  - CPEI-T37-L01-67FF18856D: se completa hasta «último recurso preventivo que adoptarán las personas trabajadoras».
  - CPEI-T37-L01-91DD951A0A: la pregunta decía «encabeza»; pasa a «¿Qué parque consorciado forma parte de la zona 4?».
  - Las erratas del original («almenos», «fuciones», «nombramieno») se mantienen por ser cita literal.
- Resultado: `tema37` pasa a «revisado» (recallReview.ts y recallReviewMotivos.ts). Fichas visibles: 2.700 → **2.737**.
  Test nuevo: src/data/tema37Recall.test.ts.
