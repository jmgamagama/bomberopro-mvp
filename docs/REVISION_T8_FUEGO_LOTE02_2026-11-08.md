# T8 · Teoría del fuego, lote 2: fichas literales de fuentes oficiales (08/11/2026, rama feat/t8-fuego-lote02)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

> **Tema 8.** Teoria del fuego. Condiciones para que se produzca y se propague un fuego. Elementos del fuego. Tipos de
> combustion. Combustibles. Velocidad de propagacion. Limites de inflamabilidad. Rango de inflamabilidad. Punto de
> inflamacion. Clasificacion de los fuegos segun su naturaleza, la del combustible, velocidad de propagacion, dimensiones,
> forma y lugar de desarrollo. Explosiones.

Hasta hoy el T8 tenía un solo mazo, `tema8`, con **25 fichas** (15 del Tema 33 del INSST, 8 del Tema 41 del INSST y 2 del
RIPCI). Este lote añade un mazo nuevo, `tema8-lote02`, con **80 fichas**, todas literales, sin manuales y sin repetir
ninguna respuesta del registro. El alumno ve el T8 con 105 fichas.

## Fuentes (todas aceptadas por José: INSST con todas sus NTP y documentos, BOE y MITECO)

| Fuente | Copia en el repo | Versión comprobada (08/11/2026) | Fichas |
| --- | --- | --- | ---: |
| INSST, temario de Titulados Superiores, **Tema 33 «El riesgo de incendio (I)»** (v. abril 2025) | `data/fuentes/INSST-T33/` | PDF de https://www.insst.es/documents/d/portal-insst/tema-33-el-riesgo-de-incendio-i-, SHA-256 `13a7201e…`, idéntico al publicado y a la copia usada por `tema8` | 17 (págs. 1-3) |
| INSST, temario de Titulados Superiores, **Tema 41 «Explosiones»** (PDF de 22/03/2026) | `data/fuentes/INSST-T41/` | https://www.insst.es/documents/d/portal-insst/tema-41-explosiones, SHA-256 `4382a6ca…`, idéntico | 15 (págs. 1, 2, 4, 5 y 6) |
| INSST, **Enciclopedia OIT**, Tomo II, cap. 41 «Incendios», «La química y la física del fuego» | `data/fuentes/INSST-OIT-CAP41/` (ya en el repo) | SHA-256 `5c847211…`, idéntico | 14 (págs. 41.2-41.5) |
| INSST, **NTP 379** «Productos inflamables: variación de los parámetros de peligrosidad» | `data/fuentes/INSST-NTP379/` | PDF de insst.es (descarga `get_file?uuid=a8bbcd8a…`), SHA-256 `579fa34e…`, idéntico | 14 (págs. 1-5 y 8) |
| INSST, **NTP 599** «Evaluación del riesgo de incendio: criterios» | `data/fuentes/INSST-NTP599/` | PDF de insst.es (descarga `get_file?uuid=390d3910…`), SHA-256 `0e8c50bd…`, idéntico | 3 (pág. 1) |
| **RD 656/2017**, Reglamento APQ: **ITC MIE APQ-0** art. 2 (definiciones) e **ITC MIE APQ-1** art. 4 (clases de productos) | `data/fuentes/BOE-A-2017-8755/` (ya en el repo) | BOE consolidado, vigente, sin actualizaciones posteriores a la copia | 7 |
| **Ley 43/2003, de Montes**, art. 6.k) | `data/fuentes/BOE-A-2003-21339/` (nueva, `scripts/fuente_boe.py`) | BOE consolidado, vigente; versión del art. 6 de 09/11/2024 | 1 |
| **MITECO**, «Evita el fuego... la diversidad es vida», manual para docentes de la campaña escolar de prevención de incendios forestales | `data/fuentes/MITECO-EVITA-FUEGO/` | PDF de miteco.gob.es (2010), SHA-256 `acb8a21d…`, idéntico | 9 (págs. 7, 10, 12, 13 y 24 del PDF) |

Por apartado del epígrafe: condiciones y elementos del fuego 14, tipos de combustión 3, combustibles 7, velocidad y formas
de propagación 11, límites y rango de inflamabilidad 7, punto de inflamación y otras temperaturas 14, clasificación de los
fuegos 11, explosiones 13.

Revisadas y **no usadas**:

- **NTP 663** (propiedades fisicoquímicas): su clasificación de inflamabilidad es la de la Directiva 67/548 (frases R,
  derogada) y da para el hidrógeno un límite inferior «< 1 %» que no cuadra con la Enciclopedia OIT; no se usa.
- Las referencias normativas antiguas de la **NTP 379** (APQ-001 de 1995, 38 °C) no se usan: para líquidos inflamables y
  combustibles se cita el RD 656/2017 vigente (60 °C, clases B, C). De la NTP solo se toman definiciones físicas.
- **Tablas** de la Enciclopedia OIT (41.1 límites de inflamabilidad, 41.2 puntos de inflamación, 41.3 fuentes de ignición):
  `pdftotext` las devuelve por columnas sueltas; no hay texto seguido cotejable.
- 36 fichas candidatas también literales se dejaron fuera para quedarse en unas 80 (las de menos valor o que se
  solapaban con otras del lote); una (gases halocarbonados e inhibición de la reacción en cadena) porque `tema12` ya la tiene.
- Manuales (CPEI, CCOO, etc.) y webs comerciales: descartados (sin permiso, docs/PERMISOS_FUENTES.md). UNE de pago: no.

## Cotejo

`python3 scripts/verificar-t8-lote02.py --online --json data/verificacion/t8-fuego-lote02.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en la página citada del PDF (`#page=N`; `pdftotext`, espacios
  normalizados y ligaduras tipográficas «ﬁ/ﬂ» desplegadas en «fi/fl») o en el bloque citado del BOE (`#id`). Sin
  coincidencia difusa ni quitar tildes.
- Ninguna respuesta puede repetir la de otra ficha del registro (`src/data/*Recall.ts`, comparación normalizada).
- `--online`: los seis PDF publicados son idénticos byte a byte a las copias y las dos normas del BOE siguen vigentes sin
  actualizaciones posteriores a la copia.

Resultado: **80 de 80** literales, **0** respuestas repetidas. Además se leyó cada ficha frente a su párrafo.

Notas de lectura:

- Tema 41: los grupos por EMI se reproducen con los guiones de la lista del PDF («Grupo I: gases (EMI bajas). - Grupo II…»).
- Tema 33: las clases A y B se citan con las mayúsculas de la tabla («SÓLIDOS (normalmente orgánicos y con formación de
  brasas)», «LÍQUIDOS (y sólidos licuables)»).
- NTP 379: se respeta «ºC» tal como lo imprime la nota.
- El manual del MITECO es un documento divulgativo del Ministerio (campaña escolar); se usa solo para la clasificación
  de los fuegos forestales y su propagación, que no recogen el INSST ni el BOE. La página citada es la del PDF; el folio
  impreso es una unidad más a partir de la pág. 10.

## Lo que queda sin cubrir del epígrafe

- **Clasificación de los fuegos por dimensiones, forma y lugar de desarrollo** en general (interior/exterior, urbano,
  industrial, de transporte…; pequeño/mediano/gran incendio): no hay texto en las fuentes aceptadas. Solo se cubre la
  parte forestal: definición legal de incendio forestal (Ley de Montes), clases por estrato (superficie, copas, subsuelo),
  partes del incendio (focos secundarios) y conato (< 1 ha) del manual del MITECO. El umbral de «gran incendio forestal»
  (> 500 ha) no aparece en el documento del MITECO descargado.
- **Clasificación por velocidad de propagación**: solo combustión / deflagración / detonación (mazo `tema8`) y las
  definiciones de deflagración y detonación de la ITC MIE APQ-0; no hay una clasificación oficial de «fuegos lentos,
  rápidos…».
- **Tipos de combustión** como clasificación formal (viva, lenta, espontánea, completa/incompleta): solo llama de
  difusión, premezclado, combustión sin llama e ignición espontánea.
- **BLEVE, flashover y backdraft** con esos nombres: no están en las fuentes usadas.
- Valores numéricos de límites de inflamabilidad y puntos de inflamación por sustancia (tablas de la OIT): no cotejables.

## Resultado

- `tema8-lote02` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema08/fichas_tema08_lote02.py` → `data/tema08/tema08_lote02_fichas.json` y `src/data/tema8Lote02Recall.ts`;
  fuentes nuevas en `data/fuentes/` (INSST-T33, INSST-T41, INSST-NTP379, INSST-NTP599, MITECO-EVITA-FUEGO y
  BOE-A-2003-21339), cada una con su `meta.json` (URL y SHA-256).
- Verificación: `scripts/verificar-t8-lote02.py` + `data/verificacion/t8-fuego-lote02.json`; test nuevo
  `src/data/tema8Lote02Recall.test.ts` (módulo = JSON = registro, citas oficiales con página o bloque, informe 80/80 sin
  repetidas con los SHA-256, reparto por fuente 17/15/14/14/3/9/7/1, mazo revisado con su informe).
- Totales: registro 3.586 → **3.666** fichas; visibles para el alumno **3.346 → 3.426**; pestaña T8 25 → 105.
- Sin cambios en el algoritmo de repaso (CardSrs, RecallGrade 0|1|2, scheduleReview) ni en `www/index.html`.
