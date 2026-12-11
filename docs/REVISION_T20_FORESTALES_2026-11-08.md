# T20 · Incendios forestales, lote 2: fichas literales de fuentes oficiales (08/11/2026, rama feat/t20-forestales)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

> **Tema 20.** Incendios forestales. Comportamiento del incendio forestal. Seguridad y prevención de riesgos en incendios forestales. Autoprotección. Extinción, operaciones, métodos y formas de realizar el combate de incendios forestales. Estrategia, táctica y operativa en la extinción de incendios forestales. Vehículos autobomba y tendidos de mangueras. Herramientas manuales habituales en incendios forestales.

El mazo `tema20` (24 fichas, Plan INFOEX en la redacción del Decreto 136/2024) solo cubría la organización de la extinción; `data/tema20/tema20_calidad.md` marcaba PENDIENTE el comportamiento, la seguridad, las técnicas, los tendidos y las herramientas. Este lote añade un mazo nuevo, `tema20-lote02`, con **90 fichas**, todas literales, sin manuales privados ni material del CPEI y sin repetir ninguna respuesta del registro. El alumno ve el T20 con **114** fichas (24 + 90).

## Fuentes (todas aceptadas: MITECO, INSST, BOE y DOE)

Las de MITECO son documentos del **Comité de Lucha contra Incendios Forestales (CLIF)** publicados en miteco.gob.es (Biodiversidad > Incendios forestales > Seguridad). Cada PDF se descargó el 08/11/2026 a `data/fuentes/<ID>/documento.pdf` con su `meta.json` (URL, SHA-256, páginas, fecha) y `--online` comprobó que el publicado es idéntico byte a byte.

| Fuente | Copia en el repo | Versión comprobada (08/11/2026) | Fichas |
| --- | --- | --- | ---: |
| CLIF, «Protocolo OACEL» | `data/fuentes/MITECO-CLIF-OACEL/` | https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/incendios-forestales/Protocolo_OACEL_tcm30-137425.pdf, SHA-256 `90569c06…` (1 pág.) | 7 |
| CLIF, «Diez normas de combate en incendios forestales» | `MITECO-CLIF-10NORMAS/` | …/Diez_normas_combate_tcm30-137424.pdf, `693d84fd…` | 10 |
| CLIF, «Dieciocho situaciones de atención en incendios forestales» | `MITECO-CLIF-18SITUACIONES/` | …/Dieciocho_situaciones_atencion_tcm30-137423.pdf, `c628303c…` | 6 (nº 1, 8, 9, 10, 13 y 18) |
| CLIF, «Situaciones comunes en la mayoría de los accidentes mortales por atrapamiento en España» | `MITECO-CLIF-ATRAPAMIENTOS/` | …/Situaciones_comunes_en_los_accidentes_por_atrapamiento_con_fallecidos_en_espagna_tcm30-137426.pdf, `2ff33214…` | 4 |
| CLIF, fichas «STOP: una parada por la seguridad» (2ª y 3ª norma, observación y lugar seguro del OACEL, situaciones de riesgo 1, 8, 9, 10, 13, 14, 15 y 16) | `MITECO-STOP-N2`, `-N3`, `-OBS`, `-LUGAR`, `-S1`, `-S8`, `-S9`, `-S10`, `-S13`, `-S14`, `-S15`, `-S16` | 12 PDF de 1 página (SHA-256 en cada `meta.json`) | 21 (N2 2, N3 1, OBS 1, LUGAR 2, S1 2, S8 3, S9 2, S10 1, S13 2, S14 1, S15 3, S16 1) |
| CLIF, «Recomendación sobre el catálogo de equipos complementarios y herramientas contra incendios forestales» (texto de 9 de abril de 2002) | `MITECO-CLIF-HERRAMIENTAS/` | …/equiposcomplementariosyherramientas_tcm30-137431.pdf, `087f9f2f…` (77 págs.) | 12 (págs. 47, 50, 54, 57, 60, 61 y 70: batefuegos, pulaski, McLeod, pala, extintor de mochila y antorcha de goteo) |
| CNSST (grupo Sector Agrario), «Análisis de los riesgos en la prevención y extinción de incendios en el sector agrario» (marzo de 2009), publicado por el INSST | `INSST-CNSST-INCENDIOS-AGRARIO/` | https://www.insst.es/documents/94886/568923/DOCUMENTO+FINAL+SUBGRUPO+INCENDIOS+SECTOR+AGRARIO.pdf/fa536162-2870-44bc-8256-ccfd58090dc4, `26fa5f36…` (48 págs.) | 3 (págs. 13, 14 y 22) |
| **Ley 43/2003, de Montes**, arts. 45, 46 y 47 | `BOE-A-2003-21339/` (ya en el repo) | BOE consolidado, vigente, `fecha_actualizacion_boe` 20251218T200450Z = API | 5 |
| **RD 38/2026**, de 21 de enero, coordinación instrumental para la prevención, vigilancia y extinción de los incendios forestales (anexos: unidades de extinción, codificación de autobombas, glosario, aeronave de coordinación y EPI) | `BOE-A-2026-1483/` (nueva) | BOE consolidado, vigente, 20260303T134119Z = API | 14 |
| **Directriz básica de planificación de protección civil ante el riesgo de incendios forestales** (Acuerdo del Consejo de Ministros de 21/04/2026, Resolución de 23/04/2026) | `BOE-A-2026-9159/` (nueva) | BOE consolidado, vigente, 20260427T095308Z = API | 3 |
| **Plan INFOEX** (Decreto 132/2022), arts. 8 (estados del incendio) y 19.2 (uso de aguas y redes de comunicación) | `DOE-2022040193/` (ya en el repo; se añade la copia del PDF consolidado, mismo SHA-256 `0ef7d3b2…`) | Texto consolidado del DOE tras el Decreto 136/2024 (última modificación 05/11/2024); los arts. 8 y 19 se citan en esa redacción vigente | 5 |

Reparto: MITECO 60, INSST 3, BOE 22 (Montes 5, RD 38/2026 14, Directriz 3), DOE 5. Total **90**.

Por apartado: comportamiento del incendio forestal 11; seguridad: protocolo OACEL 11; seguridad: normas de combate y situaciones de atención 19; autoprotección y EPI 5; estrategia, táctica y métodos de extinción 12; vehículos autobomba, tendidos y unidades de extinción 9; herramientas manuales 12; organización y marco legal de la extinción 11.

## Cotejo

`python3 scripts/verificar-t20-lote02.py --online --json data/verificacion/t20-lote02.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en la página citada del PDF (`#page=N`; `pdftotext`, NFC y espacios normalizados) o en el bloque citado del BOE (`#id`) o del DOE consolidado. Sin coincidencia difusa ni quitar tildes.
- Ninguna respuesta puede repetir la de otra ficha del registro (`src/data/*Recall.ts`, comparación normalizada).
- `--online`: los 19 PDF publicados (MITECO, INSST y DOE) son idénticos byte a byte a las copias, y las tres normas del BOE siguen vigentes sin actualizaciones posteriores a la copia (API de datos abiertos del BOE).

Resultado: **90 de 90** literales, **0** respuestas repetidas. Además se leyó cada ficha frente a su párrafo: ninguna pregunta contiene la respuesta y ninguna respuesta está cortada.

Notas de lectura (se respeta el texto impreso):

- «actue» sin tilde y «CONSIDERACION» en mayúsculas sin tilde (Diez normas); «evitara» (ficha STOP S13); «controlado , en» con espacio antes de la coma (Plan INFOEX, art. 8).
- La norma nº 10 se pregunta como «norma general», como la presenta el propio documento.
- Se evitó el art. 17 del Plan INFOEX (repite casi literal el art. 46.2 de la Ley de Montes) y la definición de incendio forestal de la Directriz de 2026 (casi igual al art. 6 de la Ley de Montes, ya usado en `tema8-lote02`).
- El documento de la CNSST es de 2009 y sus datos son del decenio 1996-2005: las preguntas lo dicen. No se usa su capítulo de normativa.

## Lo que queda sin cubrir del epígrafe

- **Tendidos de mangueras** como técnica (tipos de tendido, establecimiento, diámetros, bifurcaciones, presiones): no hay texto seguido en una fuente aceptada; el documento de la CNSST solo describe la tarea del trabajador que monta y desmonta los tendidos (1 ficha).
- **Maniobras y autoprotección con autobombas** (posicionamiento, cortina de autoprotección, ataque desde el vehículo): el MITECO publica «Estándares de la Escala Básica del CLIF» (noviembre de 2023), que se descargó para estudio pero no se usó en este lote; puede abrir un lote 3 si se coteja al literal.
- **Comportamiento detallado** (parámetros del frente, velocidad de propagación, longitud de llama, triángulo del comportamiento, tipos de incendio de superficie/copas/subsuelo, modelos de combustible): las fichas STOP solo dan viento, temperatura, humedad, pendiente, cabeza del incendio y focos secundarios.
- **Especificaciones de compra** de batefuegos, motosierras, desbrozadoras, etc. (catálogo del CLIF de 2002): fuera para no presentar como vigentes unas especificaciones de 2002.
- Resto de las 18 situaciones de atención (12 de 18) y de las fichas STOP: se eligieron las que no repetían otras fichas del lote.
- Ley 5/2004 de prevención de incendios forestales en Extremadura (BOE-A-2004-13376) y RD 716/2025: no usados en este lote.
- No se inventaron fichas a partir de manuales (CPEI, sindicatos, academias) ni de UNE de pago.

## Decisiones para José

1. **Directriz básica de 2026 frente al RD 893/2013**: la API del BOE da ambas como vigentes (`vigencia_agotada` N) a 08/11/2026. Se citan solo definiciones de la Directriz de 2026 (autoprotección, fórmula del riesgo e interfaz urbano-forestal). Si José prefiere la de 2013 mientras no se publique la derogación expresa, se cambian 3 fichas.
2. **Catálogo de herramientas del CLIF (2002)**: su presentación dice que «tendrá validez por dos años» salvo prórroga; el MITECO lo sigue publicando. Se usan solo las definiciones y los usos de cada herramienta y la capacidad de la mochila extintora (17 ± 1 l). Si José no lo acepta, se ocultan 12 fichas.
3. Erratas del texto oficial mantenidas al literal (ver Notas de lectura).

## Resultado

- `tema20-lote02` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema20/fichas_tema20_lote02.py` → `data/tema20/tema20_lote02_fichas.json` y `src/data/tema20Lote02Recall.ts`; fuentes nuevas en `data/fuentes/` (17 PDF de MITECO, 1 del INSST, RD 38/2026 y Directriz de 2026 del BOE), cada una con su `meta.json`.
- Verificación: `scripts/verificar-t20-lote02.py` + `data/verificacion/t20-lote02.json`; test nuevo `src/data/tema20Lote02Recall.test.ts` (módulo = JSON = registro, citas oficiales con página o bloque, informe 90/90 sin repetidas con los SHA-256, reparto por fuente 60/3/5/14/3/5, mazo revisado con su informe, T20 visible 114).
- Totales: registro 3.718 → **3.808** fichas; visibles para el alumno **3.478 → 3.568**; pestaña T20 24 → **114**.
- Sin cambios en el algoritmo de repaso (CardSrs, RecallGrade 0|1|2, scheduleReview) ni en `www/index.html`.
