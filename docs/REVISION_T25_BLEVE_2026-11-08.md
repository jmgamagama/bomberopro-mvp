# T25 · Explosiones físicas, BLEVE y boilover, lote 3: fichas literales de fuentes oficiales (08/11/2026, rama feat/t25-bleve)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

> **Tema 25.** Mercancías peligrosas. Conceptos. Normativa y clasificación según ADR. Identificación y partes de los depósitos y cisternas que transportan Mercancías Peligrosas. Código de identificación de riesgos. Etiquetas de peligro. Normas de actuación y medidas a adoptar en caso de siniestro. Explosiones físicas, bleve y boilover.

El ADR 2025 (mazo `tema25` y `tema25-lote02`) no define las explosiones físicas, la BLEVE ni el boilover: `data/tema25/tema25_calidad.md` lo marcaba PENDIENTE. Este lote añade un mazo nuevo, `tema25-lote03`, con **52 fichas**, todas literales, sin manuales y sin repetir ninguna respuesta del registro. No se toca la ficha oculta `CPEI-T25-OF-5C738625` (errata «-0-0-» del BOE; decisión pendiente de José). El alumno ve el T25 con 166 fichas visibles de 167 (sigue oculta esa una).

## Fuentes (todas aceptadas: INSST —todas sus NTP y documentos— y BOE)

| Fuente | Copia en el repo | Versión comprobada (08/11/2026) | Fichas |
| --- | --- | --- | ---: |
| INSST, **NTP 293** «Explosiones BLEVE (I): evaluación de la radiación térmica» (1991; redactores: Manuel Bestratén Belloví y Emilio Turmo Sierra, CNCT) | `data/fuentes/INSST-NTP293/` | PDF de insst.es (descarga `get_file?uuid=ea4f0605…`), SHA-256 `20d486a5e82688deeb9c40ccf462de51aa47bf148a363a8338475e241da29eb0`, idéntico al publicado (316.462 bytes; 10 páginas). Índice: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/8-serie-ntp-numeros-261-a-295-ano-1992/ntp-293-explosiones-bleve-i-evaluacion-de-la-radiacion-termica | 29 (págs. 1, 2, 4, 5 y 6) |
| INSST, **NTP 294** «Explosiones BLEVE (II): medidas preventivas» (1991; mismos redactores) | `data/fuentes/INSST-NTP294/` | PDF de insst.es (descarga `get_file?uuid=92968680…`), SHA-256 `50bb2e08aa5d28e8a6d00cec205ec653450d4256e17ec758f5ed92440faa1224`, idéntico al publicado (237.351 bytes; 4 páginas). Índice: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/8-serie-ntp-numeros-261-a-295-ano-1992/ntp-294-explosiones-bleve-ii-medidas-preventivas | 18 (págs. 1-4) |
| INSST, **Enciclopedia OIT**, Tomo II, cap. 41 «Incendios» | `data/fuentes/INSST-OIT-CAP41/` (ya en el repo) | SHA-256 `5c847211ddb87c8a27e28321b53dadd3b8261196205ed5b2c786e153b974bebd`, idéntico | 2 (pág. 41.7 / pág. 7 del PDF) |
| **RD 656/2017**, ITC MIE APQ-1, art. 24 (rebosamiento por ebullición / boil-over) | `data/fuentes/BOE-A-2017-8755/` (ya en el repo) | BOE consolidado, vigente, sin actualizaciones posteriores a la copia (`fecha_actualizacion_boe` 20251219T194411Z) | 3 |

Las NTP de 1991 siguen publicadas por el INSST como guías de buenas prácticas: no son obligatorias salvo que una norma vigente recoja lo mismo. Se usan por sus definiciones físicas del fenómeno. No se citan como vigentes la Directriz Básica del sector químico de 1991 (BOE 6-2-91, umbrales de 5 y 3 kW/m²) ni el caudal de «normativa legal» de 3,8 l/min·m² de la NTP 294.

Por apartado: definición y naturaleza de la BLEVE 8, condiciones 9, consecuencias 5, bola de fuego y radiación térmica 7, medidas preventivas 20, boilover 3.

## Cotejo

`python3 scripts/verificar-t25-lote03.py --online --json data/verificacion/t25-lote03.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en la página citada del PDF (`#page=N`; `pdftotext`, espacios normalizados y ligaduras tipográficas «ﬁ/ﬂ» desplegadas en «fi/fl») o en el bloque citado del BOE (`#id`). Sin coincidencia difusa ni quitar tildes.
- Ninguna respuesta puede repetir la de otra ficha del registro (`src/data/*Recall.ts`, comparación normalizada).
- `--online`: los tres PDF publicados son idénticos byte a byte a las copias y el RD 656/2017 sigue vigente sin actualizaciones posteriores a la copia.

Resultado: **52 de 52** literales, **0** respuestas repetidas. Además se leyó cada ficha frente a su párrafo.

Notas de lectura:

- Se respeta el texto que imprime el PDF, incluidos «lo correspondería» (por «le correspondería») y «mucho mas violenta» (sin tilde) de la NTP 293.
- La NTP 293 imprime «BLEVES» y «BLEVE's»; se citan así cuando el fragmento lo trae.
- De la Enciclopedia OIT, pág. 41.7, se evitó el carácter privado U+F8E7 que el PDF pone entre la sigla inglesa y su traducción; las dos fichas usan los fragmentos seguidos anterior y posterior, que no repiten ninguna respuesta de T8 lote 02 (págs. 41.2-41.5) ni de T18 (que usó esa misma página para daños estructurales por explosión en un edificio).
- El art. 24 de la ITC MIE APQ-1 usa la forma «boil-over».

## Búsqueda de boilover (y términos vecinos)

Se buscó *boilover*, *boil-over*, *boil over*, *frothover*, *slop-over*, *rebosamiento por ebullición* y «hervido» de tanque:

- En las copias del repo: NTP 293, NTP 294, Enciclopedia OIT cap. 41, Temas 33 y 41 del INSST, NTP 379 y NTP 599: **no aparecen**.
- En el catálogo del INSST (listados de NTP de explosiones y de equipos a presión; búsqueda en insst.es): no hay una NTP ni un capítulo de la Enciclopedia dedicado al boilover, frothover o slop-over.
- Sí hay texto seguido cotejable en el **RD 656/2017**, ITC MIE APQ-1, art. 24 (bloque `ar-38`): define el rebosamiento por ebullición (boil-over), las condiciones (producto inmiscible con el agua, punto de ebullición más alto que el de ésta, agua en el fondo) y la eyección del producto inflamado (bola de fuego). Otros «rebosamientos» del mismo real decreto (p. ej. sobrellenado de líquidos corrosivos o tóxicos) no describen este fenómeno y no se usaron.

## Lo que queda sin cubrir del epígrafe

- **Frothover y slop-over** como fenómenos distintos del boil-over: no hay texto seguido cotejable en una fuente aceptada (BOE, DOE, BOP, INSST, UIT, INSARAG, CTE, EUR-Lex, MITECO).
- Detalle físico adicional del boilover que recogen algunos manuales de intervención (zona caliente, tiempo de desarrollo, tanques de crudo frente a productos refinados): no está en el art. 24 ni en las NTP usadas.
- Ejemplo numérico de la NTP 293 (esfera de 200 m³ de butano) y las fórmulas extendidas de irradiación, factor geométrico y dosis de Eisenberg: se dejaron fuera para no cargar el lote con un caso de cálculo y para no presentar como vigentes los umbrales de la Directriz Básica de 1991.
- Termodinámica avanzada de la NTP 293 (ecuación de Van der Waals, curvas espinodal y binodal, ejemplo de límites del butano): fuera del lote coherente de definiciones, condiciones, consecuencias y prevención.
- Sistemas experimentales retardantes de la nucleación de la NTP 294 (enrejillado de aluminio, partículas gelificadas): la propia nota los sitúa «en fase de experimentación»; el PDF además imprime erratas («coldillas»).
- No se inventaron fichas a partir de manuales (CPEI, CCOO, etc.) ni de UNE de pago.

## Resultado

- `tema25-lote03` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema25/fichas_tema25_lote03.py` → `data/tema25/tema25_lote03_fichas.json` y `src/data/tema25Lote03Recall.ts`; fuentes nuevas en `data/fuentes/INSST-NTP293/` e `INSST-NTP294/`, cada una con su `meta.json` (URL canónica, URL de descarga, SHA-256, fecha de descarga 08/11/2026 y páginas).
- Verificación: `scripts/verificar-t25-lote03.py` + `data/verificacion/t25-lote03.json`; test nuevo `src/data/tema25Lote03Recall.test.ts` (módulo = JSON = registro, citas oficiales con página o bloque, informe 52/52 sin repetidas con los SHA-256, reparto por fuente 29/18/2/3, mazo revisado con su informe).
- Totales: registro 3.666 → **3.718** fichas; visibles para el alumno **3.426 → 3.478**; pestaña T25 114 → 166 (167 en el registro; sigue oculta `5C738625`).
- Sin cambios en el algoritmo de repaso (CardSrs, RecallGrade 0|1|2, scheduleReview) ni en `www/index.html`.
