# T25 · Las 6 fichas ocultas del lote 02 frente al ADR 2025 del BOE (08/11/2026, rama feat/t25-ocultas)

Sigue a feat/t25-adr (Merge 46, `docs/REVISION_T25_ADR_2026-11-02.md`). Misma fuente y criterio: el ADR 2025 publicado en el
BOE (**BOE-A-2025-77**, BOE nº 3 de 03/01/2025) con su corrección de errores **BOE-A-2025-8910** (BOE nº 109 de 06/05/2025),
que Academia toma como vigente.

## Fuentes descargadas de nuevo (08/11/2026, curl)

| Documento | URL | SHA-256 |
| --- | --- | --- |
| ADR 2025 (PDF) | https://www.boe.es/boe/dias/2025/01/03/pdfs/BOE-A-2025-77.pdf | `e6c0a3538fc8e82f43a60ee9c644758914106e005b03e8eb2ac9359849755080` (idéntico al del 02/11) |
| Corrección de errores | https://www.boe.es/boe/dias/2025/05/06/pdfs/BOE-A-2025-8910.pdf | `b01205377fbebc5c201ff48303d21770f321fb19f7f8b56f41f8c62f7169c095` (idéntico) |

Las págs. 142, 167, 222 y 231 del PDF (BOE 1209, 1234, 1289 y 1298) no tienen capa de texto (cap. 2.2 publicado como
imagen): se renderizaron a 200 y 600 ppp (`pdftoppm`) y se leyeron ampliadas. La versión HTML de boe.es
(`doc.php?id=BOE-A-2025-77`) también sirve esas páginas como imagen.

## Por qué estaban ocultas y qué se hace

| Id | Motivo el 02/11 | Revisión 08/11 | Resultado |
| --- | --- | --- | --- |
| `CPEI-T25-OF-93364B71` (GE I) | criterio en una tabla, respuesta en palabras | Tabla de 2.2.3.1.3, fila «I \| -- \| ≤ 35 °C». Respuesta sustituida por la celda con su cabecera: **«Punto de ebullición inicial: ≤ 35 °C»** («--» = sin criterio de punto de inflamación). | **Abierta** |
| `CPEI-T25-OF-DAAE33DD` (GE II) | ídem | Fila «IIª \| < 23 °C \| > 35 °C» y nota ª «Véase también 2.2.3.1.4». Respuesta: **«Punto de inflamación (en vaso cerrado): < 23 °C; punto de ebullición inicial: > 35 °C (véase también 2.2.3.1.4)»** | **Abierta** |
| `CPEI-T25-OF-FF2DDF29` (GE III) | ídem | Fila «IIIª \| ≥ 23 °C y ≤ 60 °C \| > 35 °C» y nota ª. Respuesta: **«Punto de inflamación (en vaso cerrado): ≥ 23 °C y ≤ 60 °C; punto de ebullición inicial: > 35 °C (véase también 2.2.3.1.4)»** | **Abierta** |
| `CPEI-T25-OF-0F41B664` (C1-C4/C5-C8) | une dos rúbricas no seguidas | Las dos rúbricas de la lista de 2.2.8.1.4.1 son literales: «C1-C4 Materias de carácter ácido:» y «C5-C8 Materias de carácter básico:». La respuesta solo las une con «;» y omite las subdivisiones C1…C8 de debajo. Respuesta: **«C1-C4: Materias de carácter ácido; C5-C8: Materias de carácter básico»** (solo cambia «materias» a mayúscula como en el BOE). | **Abierta** |
| `CPEI-T25-OF-AE853C67` (M4) | prudencia por la corrección de errores en la misma página | La corrección BOE-A-2025-8910, «Página 1298, final de página», solo cambia los epígrafes **2.2.9.1.7** y **2.2.9.1.7.1** («Pilas de litio…» → «Baterías de litio…») y, en la pág. 1300, 2.2.9.1.7.2. **No rectifica la línea M4 de 2.2.9.1.2**, que sigue diciendo «Pilas de litio y pilas de ion sodio.». La respuesta es literal en el texto vigente (BOE nº 3 + corrección). Respuesta sin cambios; se añade al campo fuente una nota sobre la corrección del epígrafe 2.2.9.1.7. | **Abierta** |
| `CPEI-T25-OF-5C738625` (peróxidos) | el BOE imprime «-0-0-» | Confirmado a 600 ppp: «estructura bivalente -0-0-» con el glifo del **cero** (estrecho), no la letra O. La corrección BOE-A-2025-8910 no toca la pág. 1234. La ficha dice «-O-O-» y resume el resto: no es literal. Poner el literal enseñaría una errata química, y corregir el BOE sería inventar. | **Sigue oculta** |

## Criterio para tablas y listas (nuevo, solo para estas fichas)

Las páginas son imagen y el dato está en una tabla o en una lista, sin frase seguida. Para no reformular:

- La transcripción de `data/verificacion/t25-adr-transcripciones.json` lee la fila de la tabla como «cabecera: celda» (y guarda la
  tabla entera, por filas, en el campo `tabla`) o copia la lista de 2.2.8.1.4.1 completa.
- Campo `fragmentos`: cada fragmento tiene que estar **entero y seguido** en la transcripción, y la respuesta tiene que ser
  **exactamente la unión de los fragmentos** (misma normalización que `verificar-fichas-literal.py`: sin tildes, mayúsculas
  ni puntuación, y se mantienen los signos < > ≤ ≥ y °). No se añade ni una palabra.
- `scripts/verificar-t25-adr.py` lo comprueba (vía `transcripcion_fragmentos`) y `src/data/tema25Recall.test.ts` también.
- El símbolo del BOE en la tabla es «ºC» tipográfico; se transcribe como «°C».

## Resultado

- `python3 scripts/verificar-t25-adr.py --json data/verificacion/t25-adr.json`: tema25 47 de 47; **tema25-lote02 67 de 68**.
- `REVIEWED_CARDS_IN_PENDING_DECKS['tema25-lote02']` (src/data/recallCardReview.ts) pasa de 62 a 67 ids; el mazo sigue
  «pendiente» a nivel de mazo por la ficha que queda oculta.
- T25: **114 de 115** visibles. Total visible para el alumno: **3.324 → 3.329**.
- Qué haría falta para la última: una corrección de errores del BOE que rectifique «-0-0-» en 2.2.52.1.3 o una decisión
  escrita de José para abrirla con la estructura corregida y un aviso de errata.
