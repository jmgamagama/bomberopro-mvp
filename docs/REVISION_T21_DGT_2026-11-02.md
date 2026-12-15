# T21 · Manual básico de rescate de la DGT como fuente oficial (02/11/2026, rama feat/t21-dgt)

## Decisión

José delegó el criterio de fuentes el 02/11/2026. Academia acepta como fuente oficial el **«Manual básico de rescate en
accidentes de tráfico»** (Dirección General de Tráfico y APRAT, edición 2019, Procedimiento Unificado de Rescate en
Accidentes de Tráfico), con el mismo criterio que INSST, INSARAG o UIT: publicación oficial gratuita difundida por un
organismo de la Administración General del Estado en su web. Solo vale si la respuesta está **al pie de la letra** en
la página citada.

- PDF: https://www.dgt.es/export/sites/web-DGT/.galleries/downloads/muevete-con-seguridad/accidente-trafico/manual_basico_rescate.pdf
- Descargado de nuevo el 02/11/2026: idéntico byte a byte a la copia usada para generar las fichas
  (`/workspace/fuentes_oficiales/tema21/DGT_rescate.pdf`), SHA-256 `9d084c2f7a53d39a04f394de340e9277474309029ea1df30f4a6af894ae58672`.
  Es la edición que la DGT sigue publicando (no hay otra posterior en esa dirección).
- Los números de página de las fichas («pág. N» y `#page=N`) son páginas del PDF, no los folios impresos.

## Cotejo

`python3 scripts/verificar-t21-dgt.py --json data/verificacion/t21-dgt.json` (solo lectura) exige la respuesta entera y
seguida (misma normalización que `verificar-fichas-literal.py`, sin coincidencia difusa) en la página citada o en la
siguiente, y excluye cualquier ficha de RCP (fuera de Pro). Además se leyeron a mano preguntas y respuestas de las 115.

| Mazo | Fichas | Literales | Se abren |
| --- | --- | --- | --- |
| tema21 | 42 | 42 | 42 |
| tema21-lote02 | 73 | 72 | 72 |

Sigue oculta `CPEI-T21-OF-EF78C163` («aceleración térmica» de la batería de alto voltaje, pág. 143): la respuesta no
está seguida en el texto de la página. Ninguna ficha del T21 trata de RCP.

## Resultado

- Las 114 fichas se añaden a `REVIEWED_CARDS_IN_PENDING_DECKS` (src/data/recallCardReview.ts). Los dos mazos siguen
  «pendiente» a nivel de mazo (falta la revisión del propietario del lote entero), como T9 y T15.
- El **T21 deja de estar «En preparación»**. Quedan T5, T11, T18, T19 (excluido) y T25.
- Total visible para el alumno: **2.929 → 3.043**.
- Test nuevo: src/data/tema21Dgt.test.ts. Tests de totales actualizados.

## Suplemento (08/11/2026, rama feat/mazos-cotejados): se abre EF78C163 y el T21 pasa a «revisado»

- PDF comprobado de nuevo: `/workspace/fuentes_oficiales/tema21/DGT_rescate.pdf`, SHA-256 `9d084c2f…` (el mismo de arriba).
- Pág. 143 del PDF (folio impreso 141), Anexo I, 1.5 «Riesgos asociados», recuadro «Batería AV afectada por un incendio», texto tal
  cual: «puede producirse el efecto de ACELERACIÓN TÉRMICA. Consiste en le emisión de vapores muy inflamables, a baja presión, que
  aumenta la potencia del fuego.» La errata «le» (por «la») del PDF es lo que impedía casar la respuesta anterior («La emisión…»).
- `CPEI-T21-OF-EF78C163`: la respuesta pasa a **«Emisión de vapores muy inflamables, a baja presión, que aumenta la potencia del
  fuego»**, el tramo seguido que va justo después de «Consiste en le», sin añadir ni quitar palabras dentro del tramo. La pregunta
  («¿en qué consiste la aceleración térmica de una batería de alto voltaje?») coincide con lo que dice el texto («Consiste en…») y no
  se acota. Cambiada en `data/tema21/tema21_lote02_fichas.json` y `src/data/tema21Lote02Recall.ts`.
- `python3 scripts/verificar-t21-dgt.py --json data/verificacion/t21-dgt.json`: **tema21 42 de 42, tema21-lote02 73 de 73**.
- Con las 115 literales, `tema21` y `tema21-lote02` pasan a `MAZOS_REVISADOS` y salen de `REVIEWED_CARDS_IN_PENDING_DECKS`.
  Total visible: **3.345 → 3.346**. Ver docs/REVISION_MAZOS_COTEJADOS_2026-11-08.md.
