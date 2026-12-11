# T24 · Intervenciones con himenópteros, lote 2: fichas literales de fuentes oficiales (08/11/2026, rama feat/t24-velutina)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

> **Tema 24.** Intervenciones con himenópteros: enjambre de abejas, enjambrazón, enjambres establecidos, la avispa velutina (vespa velutina). Herramientas para el manejo de enjambres. Equipos de protección individual y desarrollo de la intervención. Marco legal.

El mazo `tema24` (19 fichas) solo cubría el marco legal del Catálogo español de especies exóticas invasoras (RD 630/2013). Este lote añade un mazo nuevo, `tema24-lote02`, con **81 fichas**, todas literales, sin manuales privados ni material del CPEI y sin repetir ninguna respuesta del registro (tampoco del lote 01). El alumno ve el T24 con **100** fichas (19 + 81).

## Fuentes (todas aceptadas: MITECO, DOE, BOE, EUR-Lex e INSST)

Descargadas y comprobadas el 08/11/2026. Los PDF **no** se guardan en el repo: cada `data/fuentes/<ID>/` lleva `meta.json` (URL, SHA-256, vigencia) y `paginas.json` con el texto de las páginas citadas (pdftotext de poppler).

| Fuente | Copia en el repo | Versión comprobada (08/11/2026) | Fichas |
| --- | --- | --- | ---: |
| MITECO, «Estrategia de gestión, control y posible erradicación del avispón asiático o avispa negra (Vespa velutina ssp. nigrithorax) en España» (CEPNB 14/11/2014, Conferencia Sectorial 16/04/2015; «vigencia indefinida») | `data/fuentes/MITECO-EEI-VVELUTINA-ESTRATEGIA/` | https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/publicaciones/estrategias/estrategia_vespavelutina_tcm30-69976.pdf, SHA-256 `b196e2ad…` (62 págs.; pág. impresa = pág. PDF − 4) | 20 |
| MITECO, Catálogo español de especies exóticas invasoras, memoria técnica justificativa «Vespa Linnaeus, 1758 (especies no europeas)» (actualizada en septiembre de 2022) | `MITECO-EEI-VESPA-MTJ/` | https://www.miteco.gob.es/content/dam/miteco/es/biodiversidad/temas/conservacion-de-especies/mtjvespaspp_tcm30-69896.pdf, `2c44466a…` (17 págs.) | 6 |
| **DOE**: Orden de 29 de abril de 2021, protocolo para el control y/o erradicación del avispón asiático (Vespa velutina) en Extremadura (DOE n.º 87, de 10/05/2021) | `DOE-2021050065/` | https://doe.juntaex.es/pdfs/doe/2021/870o/21050065.pdf, `d499ab54…` (39 págs.; pág. DOE = 23146 + pág. PDF). Sin versión consolidada (21050065C.pdf da 404: sin modificaciones) ni órdenes posteriores localizadas; vigencia indefinida (apdo. 10) | 40 |
| **RD 209/2002**, normas de ordenación de las explotaciones apícolas, arts. 2 y 8.2 | `BOE-A-2002-5016/` (nueva) | BOE consolidado, vigente, `fecha_actualizacion_boe` 20251218T194029Z = API | 4 |
| **Ley 42/2007**, del Patrimonio Natural y de la Biodiversidad, arts. 64.1 y 64 bis.1 | `BOE-A-2007-21490/` (nueva) | BOE consolidado, vigente, 20261029T131436Z = API | 2 |
| **Resolución de 7 de noviembre de 2024** (BOE núm. 277, 16/11/2024), incoación de «La apicultura en España» como manifestación representativa del patrimonio cultural inmaterial, anexo, apdo. 4.1 | `BOE-A-2024-23935/` (XML oficial) | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-23935, XML `c1d4c4bc…`. El expediente acabó en el RD 199/2025 (BOE-A-2025-5032), que declara la manifestación sin descripción propia | 5 |
| **EUR-Lex**: Reglamento de Ejecución (UE) 2016/1141, lista de especies exóticas invasoras preocupantes para la Unión, texto consolidado 02016R1141-20250807 (última consolidación) | `EURLEX-02016R1141-20250807/` (texto.txt) | https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:02016R1141-20250807, HTML `2e751cca…` | 2 |
| **INSST**, Guía técnica para la evaluación y prevención de los riesgos relacionados con la exposición a agentes biológicos durante el trabajo (2024), pág. 62 | `INSST-GT-AGENTES-BIOLOGICOS-2024/` | https://www.insst.es/documents/94886/203536/Guia+tecnica+para+la+evaluacion+y+prevencion+de+los+riesgos+relacionados+con+la+exposicion+a+agentes+biologicos+durante+el+trabajo+2024.pdf, `baabfdba…` (143 págs.) | 2 |

Reparto: MITECO 26 (Estrategia 20, memoria técnica 6), DOE 40, BOE 11 (RD 209/2002 4, Ley 42/2007 2, Resolución de 2024 5), EUR-Lex 2, INSST 2. Total **81**.

Por apartado: enjambres de abejas y enjambrazón 7; avispa velutina, identificación y ciclo biológico 9; nidos 10; impactos y riesgo de picadura 6; desarrollo de la intervención 23; EPI y herramientas 14; vigilancia, trampeo y colmenares 3; marco legal 9.

## Cotejo

`python3 scripts/verificar-t24-lote02.py --online --json data/verificacion/t24-lote02.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en la página citada del PDF (`#page=N`), en el bloque citado del BOE consolidado (`#id`), en el texto de la resolución del BOE o en el texto consolidado de EUR-Lex (NFC, espacios normalizados, ligaduras ﬁ/ﬂ desplegadas y guion blando de fin de línea unido). Sin coincidencia difusa ni quitar tildes.
- Ninguna respuesta puede repetir la de otra ficha del registro (`src/data/*Recall.ts`).
- `--online`: los 4 PDF publicados son idénticos byte a byte (SHA-256) y el texto de cada página citada coincide con `paginas.json`; RD 209/2002 y Ley 42/2007 siguen vigentes sin actualizaciones posteriores a la copia (API del BOE); el XML publicado de la resolución es idéntico a `texto.xml`; el texto consolidado vigente de EUR-Lex contiene las respuestas citadas.

Resultado: **81 de 81** literales, **0** respuestas repetidas. Además se leyó cada ficha frente a su párrafo: ninguna pregunta contiene la respuesta.

Notas de lectura:

- El DOE usa letras capitulares: la primera letra de algunos párrafos sale separada en el PDF. En esos casos la respuesta empieza en la palabra siguiente (p. ej. «estará compuesto por, al menos, dos profesionales»).
- Cuando el DOE y la Estrategia dicen lo mismo (Amaiur 2010, nido de 60/90 cm, diferencias con el nido de V. crabro, prohibición de trampas no selectivas), se cita una sola vez, preferentemente el DOE.
- No se usan datos en los que las fuentes no coinciden entre sí: año de llegada a Francia (la memoria técnica dice 2005 en la pág. 2 y 2004 en la pág. 3), tamaños de obreras y reinas, número de celdillas (15.000 en la Estrategia frente a 16.000 en la memoria técnica) ni la distancia «4-5 m» de la Estrategia (el DOE dice 5 m).
- **Método de eliminación**: la Estrategia (2015) prefiere métodos físicos, mecánicos o biológicos y deja los biocidas para cuando sea estrictamente necesario; el protocolo extremeño (2021) dice que «actualmente el método a seguir … es el químico» con pértiga telescópica. Las dos fichas lo atribuyen a su fuente.
- **EPI**: el DOE cita las normas EN 340 y EN 345, sustituidas hoy (EN ISO 13688 y EN ISO 20345). Las fichas de EPI usan solo la descripción de cada prenda, sin números de norma.
- Del DOE tampoco se usan los nombres de consejerías y direcciones generales ni el correo de avisos (han cambiado).
- **INSST**: la guía de 2024 (pág. 62) dice que los venenos de animales quedan fuera del RD 664/1997 de agentes biológicos y que la protección de los trabajadores se ampara en el art. 14 de la LPRL; el DOE habla de «riesgo biológico derivado de la picadura». Se citan ambos tal cual.
- Las fichas de enjambrazón, captura con enjambradera y uso del humo salen de la descripción **etnográfica** de la apicultura tradicional (Resolución de 2024, verbos en pasado): las preguntas lo dicen y no se presentan como procedimiento de bomberos.

## Lo que queda sin cubrir del epígrafe

- **Enjambres establecidos** (en huecos de paredes, persianas, chimeneas) y su retirada por bomberos: ninguna fuente aceptada lo describe.
- **Herramientas actuales para el manejo de enjambres** (caja o cajón de captura, cepillo de abejas, ahumador, aspirador de abejas, escalera y medios de altura) y la técnica de captura y traslado de un enjambre por bomberos: solo hay la descripción tradicional (enjambradera y humo) y, para la velutina, pértiga, bomba manual y mochila dispensadora.
- **Actuación sanitaria ante picaduras múltiples** (anafilaxia, primeros auxilios): fuera del lote (RCP fuera de Pro).
- Otras avispas autóctonas (Vespula, Polistes) y abejorros: sin fuente aceptada con texto seguido.
- Datos en conflicto entre fuentes (ver Notas de lectura) y las normas EN de EPI citadas por el DOE.
- El manual del ICASST (Canarias) «Retirada de enjambres en los SPEIS» cubriría enjambres, herramientas y EPI, pero no está entre las fuentes aceptadas: no se ha usado.

## Decisiones para José

1. **Manual del ICASST (Gobierno de Canarias) sobre retirada de enjambres por los SPEIS**: es la única fuente pública localizada que trata enjambres establecidos, herramientas y EPI de bomberos. Si José lo acepta como fuente oficial (y se comprueba su licencia), puede abrir un lote 3.
2. **Estrategia estatal (2015) frente al protocolo extremeño (2021)** en el método de eliminación (físico frente a químico): se dejan las dos fichas atribuidas. Si José prefiere solo la redacción extremeña, se oculta 1 ficha.
3. **Normas EN 340/345 del DOE**: no se usan por estar sustituidas.
4. Resolución de 2024 sobre la apicultura: es texto etnográfico del BOE; si José no quiere fichas de apicultura tradicional, se ocultan 5.

## Resultado

- `tema24-lote02` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema24/fichas_tema24_lote02.py` → `data/tema24/tema24_lote02_fichas.json` y `src/data/tema24Lote02Recall.ts`; fuentes nuevas en `data/fuentes/` (4 PDF sin copia: solo meta + páginas citadas; RD 209/2002 y Ley 42/2007 consolidados; XML de la Resolución de 2024; texto de EUR-Lex).
- Verificación: `scripts/verificar-t24-lote02.py` + `data/verificacion/t24-lote02.json`; test nuevo `src/data/tema24Lote02Recall.test.ts` (módulo = JSON = registro, citas oficiales con página, bloque o texto, informe 81/81 sin repetidas con los SHA-256, reparto por fuente, sin repetir el lote 01, mazo revisado con su informe, T24 visible 100).
- Totales: registro 3.874 → **3.955** fichas; visibles para el alumno **3.634 → 3.715**; pestaña T24 19 → **100**.
- Sin cambios en el algoritmo de repaso ni en `www/index.html`.
