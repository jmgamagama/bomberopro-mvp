# T25 · ADR 2025 publicado en el BOE como fuente vigente (02/11/2026, rama feat/t25-adr)

## Decisión

José delegó el criterio de fuentes el 02/11/2026. Academia toma como texto **vigente** del ADR el publicado en el BOE:

- **«Texto enmendado de los Anejos A y B del ADR 2025»**, BOE nº 3 de 03/01/2025, págs. 1068 a 2259, referencia
  **BOE-A-2025-77** (Ministerio de Asuntos Exteriores, UE y Cooperación), en vigor desde el **01/01/2025**. El ADR se
  enmienda cada dos años; a 02/11/2026 no hay en el BOE otra edición posterior (la siguiente sería el ADR 2027), así que
  es la edición en vigor en 2026.
- Su única **corrección de errores**: **BOE-A-2025-8910** (BOE nº 109 de 06/05/2025). La ficha de boe.es solo cita otra
  referencia posterior, BOE-A-2025-12309 (acuerdo multilateral sobre documentos a bordo), que no cambia el texto.
- El **RD 97/2014** (BOE-A-2014-2110) sigue igual: el texto consolidado de hoy es idéntico a `data/fuentes/BOE-A-2014-2110/texto.xml`
  (SHA-256 `c23c5ffd…`, «última actualización» 26/06/2026). Ninguna ficha del T25 lo cita.

Descargas (02/11/2026):

| Documento | URL | SHA-256 |
| --- | --- | --- |
| ADR 2025 (PDF, 16,7 MB) | https://www.boe.es/boe/dias/2025/01/03/pdfs/BOE-A-2025-77.pdf | `e6c0a3538fc8e82f43a60ee9c644758914106e005b03e8eb2ac9359849755080` |
| Corrección de errores | https://www.boe.es/boe/dias/2025/05/06/pdfs/BOE-A-2025-8910.pdf | `b01205377fbebc5c201ff48303d21770f321fb19f7f8b56f41f8c62f7169c095` |

El PDF del ADR es idéntico byte a byte a la copia usada para generar las fichas (`/workspace/fuentes_oficiales/tema25/ADR2025.pdf`);
por tamaño **no se versiona** (`.gitignore`); su URL y huella están en `data/fuentes/BOE-A-2025-77/meta.json`. La corrección
sí está en `data/fuentes/BOE-A-2025-8910/` (PDF, texto y lista de páginas corregidas). Las fichas ya citaban esta edición
(BOE-A-2025-77, `#page=N` del PDF; página del BOE = 1067 + N): **no hay que cambiar ninguna cita**.

## Cotejo

`python3 scripts/verificar-t25-adr.py --json data/verificacion/t25-adr.json` (solo lectura; necesita el PDF en
`data/fuentes/BOE-A-2025-77/`, descargable de la URL de arriba):

- **tema25 (47)**: páginas con capa de texto. La respuesta tiene que estar entera y seguida (misma normalización que
  `verificar-fichas-literal.py`, sin coincidencia difusa) en la página citada o en la siguiente. **47 de 47.** Ninguna está
  en una página rectificada por BOE-A-2025-8910.
- **tema25-lote02 (68)**: los capítulos 2.1 y 2.2 (págs. 97 a 256 del PDF) están publicados **como imagen**, sin capa de
  texto. Se renderizó cada página citada (19 páginas) y se leyó ampliada; el párrafo se transcribió al pie de la letra en
  `data/verificacion/t25-adr-transcripciones.json` (como las fórmulas del T9). El script exige que la página no tenga capa de
  texto y que la respuesta esté entera y seguida en esa transcripción. Un OCR previo de las páginas solo sirvió de apoyo.
  **62 de 68.**
- Corrección de errores: de las páginas citadas solo la pág. 231 (BOE 1298) tiene una rectificación, en su **final**: el
  epígrafe 2.2.9.1.7 pasa de «Pilas de litio y pilas de ion sodio» a «Baterías de litio y baterías de ion sodio». No toca el
  texto de las fichas de 2.2.9.1.1 a 2.2.9.1.6; la del código M4, que usa ese mismo término, se deja oculta (ver abajo).

### Respuestas sustituidas por el literal (27, lote 02)

La respuesta resumía o cambiaba alguna palabra del texto. Como en el T37, se sustituye por el fragmento **literal y seguido**
del párrafo citado (solo se pone en mayúscula la primera letra). No se reformula nada y las preguntas no cambian.

| Id | Pág. | Antes | Ahora (literal) |
| --- | ---: | --- | --- |
| `0501975D` | 99 | Aquellas cuyo punto de fusión o punto de fusión inicial sea igual o inferior a 20 °C a una presión de 101,3 kPa | Las materias cuyo punto de fusión o el punto de fusión inicial sea igual o inferior a 20 °C a una presión de 101,3 kPa |
| `595BFBDE` | 109 | Del número de división y de la letra del grupo de compatibilidad | Del número de división y la letra del grupo de compatibilidad |
| `25E14C6B` | 109 | Peligro de explosión en masa (explosión que afecta de manera prácticamente instantánea a casi toda la carga) | Un peligro de explosión en masa (una explosión en masa es una explosión que afecta de manera prácticamente instantánea a casi toda la carga) |
| `A8591FCF` | 109 | Sólo un pequeño peligro de explosión en caso de ignición o cebado durante el transporte; los efectos se limitan esencialmente a los bultos | Sólo presentan un pequeño peligro de explosión en caso de ignición o cebado durante el transporte. Los efectos se limitan esencialmente a los bultos |
| `183C218C` | 132 | Que a 50 °C tenga una tensión de vapor superior a 300 kPa (3 bar), o que esté por completo en estado gaseoso a 20 °C a la presión normalizada de 101,3 kPa | a) a 50 °C tenga una tensión de vapor superior a 300 kPa (3 bar); o b) esté por completo en estado gaseoso a 20 °C, a la presión normalizada de 101,3 kPa |
| `A8A265E0` | 132 | Un gas que, cuando se embala a presión para su transporte, es enteramente gaseoso a -50 °C (comprende todos los gases con temperatura crítica menor o igual a -50 °C) | Gas que, cuando se embala a presión para su transporte, es enteramente gaseoso a -50 °C; esta categoría comprende todos los gases que tengan una temperatura crítica menor o igual a -50 °C |
| `4450F6BA` | 133 | Los grupos con la letra T prevalecen sobre los demás; los grupos con la letra F prevalecen sobre los designados con A u O | Los grupos con la letra T prevalecerán sobre los demás grupos. Los grupos con la letra F prevalecerán sobre los grupos designados con las letras A u O |
| `9229C1DB` | 133 | Se consideran tóxicos y se incluyen en los grupos TC, TFC o TOC | Se considerarán tóxicos y, por tanto, se incluirán en los grupos TC, TFC o TOC |
| `B2C2E0F3` | 133 | Gases no comburentes, no inflamables y no tóxicos que diluyen o reemplazan al oxígeno normalmente presente en la atmósfera | Gases no comburentes, no inflamables y no tóxicos y que diluyan o reemplacen al oxígeno normalmente presente en la atmosfera |
| `99DF9A80` | 133 | Los que son inflamables en mezclas de un 13 % como máximo (volumen) con aire, o tienen una banda de inflamabilidad con el aire de al menos 12 puntos de porcentaje | a) sean inflamables en mezclas de un 13% como máximo (volumen) con aire, o b) tengan una banda de inflamabilidad con el aire de al menos 12 puntos de porcentaje, con independencia de su límite inferior de inflamabilidad |
| `428CB691` | 133 | Mayor que el 23,5 % | Mayor que el 23,5% |
| `0F2381D8` | 142 | Como materias de la clase 3, N.º ONU 1202 | Se considerarán materias de la clase 3, N.º ONU 1202 |
| `505607B0` | 147 | Porque resultan difíciles de extinguir una vez inflamados: los agentes extintores normales, como el dióxido de carbono o el agua, pueden aumentar el peligro | Pues resultan difíciles de extinguir una vez inflamados; los agentes extintores normales, como el dióxido de carbono o el agua, pueden aumentar el peligro |
| `E8399826` | 147 | Materias autorreactivas (SR1: no necesitan regulación de la temperatura; SR2: necesitan regulación de la temperatura) | Materias autorreactivas |
| `358A9F00` | 156 | Materias (incluidas mezclas y soluciones, líquidas o sólidas) que, en contacto con el aire, aun en pequeñas cantidades, se inflaman en un período de cinco minutos | Las materias, incluidas las mezclas y soluciones (líquidas o sólidas), que, en contacto con el aire, aun en pequeñas cantidades, se inflamen en un período de cinco minutos |
| `C304B76F` | 156 | Únicamente en gran cantidad (varios kilogramos) y después de un largo período de tiempo (horas o días) | En gran cantidad (varios kilogramos) y después de un largo período de tiempo (horas o días) |
| `AD8C1050` | 160 | Las que, por reacción con el agua, desprenden gases inflamables que pueden formar mezclas explosivas con el aire, y los objetos que las contienen | Las materias y objetos que, por reacción con el agua, desprenden gases inflamables que pueden formar mezclas explosivas con el aire, así como los objetos que contienen materias de esta clase |
| `75E8E972` | 160 | Cualquier agente normal de encendido, en particular llamas desnudas, chispas provocadas por herramientas, lámparas no protegidas | Cualquier agente normal de encendido, en particular por llamas desnudas, chispas provocadas por herramientas, lámparas no protegidas, etc. |
| `7C0CE295` | 163 | Las que, sin ser necesariamente combustibles ellas mismas, pueden, por lo general al desprender oxígeno, provocar o favorecer la combustión de otras materias | Las materias que, sin ser necesariamente combustibles ellas mismas, pueden, por lo general al desprender oxígeno, provocar o favorecer la combustión de otras materias y los objetos que los contengan |
| `C701648F` | 167 | Los que necesitan regulación de la temperatura | Peróxidos orgánicos que necesitan regulación de la temperatura |
| `B8A1AD30` | 181 | La dosis de una materia que, administrada una sola vez por vía oral, es susceptible de causar la muerte en un plazo de 14 días a la mitad de un grupo de ratas jóvenes albinas adultas (en mg/kg) | La dosis estadísticamente establecida de una materia que, administrada una sola vez y por vía oral, es susceptible de causar la muerte, en un plazo de 14 días, a la mitad de un grupo de ratas jóvenes albinas adultas |
| `1CE6D185` | 192 | Microorganismos (bacterias, virus, parásitos y hongos) y otros agentes como los priones, que pueden provocar enfermedades a los animales o a los seres humanos | Microorganismos (incluidas las bacterias, los virus, los parásitos y los hongos) y otros agentes tales como los priones, que pueden provocar enfermedades a los animales o a los seres humanos |
| `FCCF08B8` | 192 | La que se transporta en una forma que, al exponerse a ella, es capaz de causar una incapacidad permanente o una enfermedad mortal o potencialmente mortal para seres humanos o animales hasta entonces con buena salud | Materia infecciosa que se transporta en una forma que, al exponerse a ella, es capaz de causar una incapacidad permanente o una enfermedad mortal o potencialmente mortal para seres humanos o animales, hasta entonces con buena salud |
| `901620F9` | 199 | Cuando se sobrepasan 0,4 Bq/cm² | En cantidades que sobrepasen 0,4 Bq/cm² |
| `781D6CC8` | 222 | Una lesión cutánea irreversible: la necrosis visible a través de la epidermis y la dermis tras la exposición a una materia | Lesión cutánea irreversible, a saber, la necrosis visible a través de la epidermis y la dermis que tengan lugar tras la exposición a una materia |
| `464F1B08` | 231 | Los que, a lo largo del transporte, supongan un peligro diferente de los que contemplan las restantes clases | Materias y objetos que, a lo largo del transporte, supongan un peligro diferente de los que contemplan las restantes clases |
| `1E4EA99A` | 231 | Los difenilos policlorados (PCB), los terfenilos policlorados (PCT), los difenilos y terfenilos polihalogenados y sus mezclas, y los objetos que los contienen, como transformadores y condensadores | Los difenilos policlorados (PCB), los terfenilos policlorados (PCT) y los difenilos y terfenilos polihalogenados y las mezclas que contienen estas materias, así como los objetos, como transformadores, condensadores y otros objetos, que contienen estas materias o mezclas preparadas con ellas |

### Siguen ocultas (6 de 115)

> **Actualización 08/11/2026 (feat/t25-ocultas):** se abren 5 de estas 6 (93364B71, DAAE33DD, FF2DDF29, 0F41B664 y AE853C67); sigue
> oculta solo 5C738625. Ver `docs/REVISION_T25_OCULTAS_2026-11-08.md`.

| Id | Pregunta | Motivo |
| --- | --- | --- |
| `CPEI-T25-OF-93364B71` | Según el ADR 2025, ¿qué criterio asigna un líquido inflamable al grupo de embalaje I? | pág. 142 (2.2.3.1.3): el criterio está en una tabla («I | -- | ≤ 35 °C»); la respuesta lo pone en palabras («igual o inferior a 35 °C») y no es literal. |
| `CPEI-T25-OF-DAAE33DD` | Según el ADR 2025, ¿qué criterios asignan un líquido inflamable al grupo de embalaje II? | pág. 142 (2.2.3.1.3): tabla («II | < 23 °C | > 35 °C») redactada en palabras; no es literal. |
| `CPEI-T25-OF-FF2DDF29` | Según el ADR 2025, ¿qué criterios asignan un líquido inflamable al grupo de embalaje III? | pág. 142 (2.2.3.1.3): tabla («III | ≥ 23 °C y ≤ 60 °C | > 35 °C») redactada en palabras; no es literal. |
| `CPEI-T25-OF-5C738625` | Según el ADR 2025, ¿qué estructura contienen los peróxidos orgánicos? | pág. 167 (2.2.52.1.3): el BOE imprime la estructura «-0-0-» (ceros) y la ficha dice «-O-O-» y resume el resto; no es literal y no se corrige el BOE. |
| `CPEI-T25-OF-0F41B664` | Según el ADR 2025, en la clase 8, ¿qué materias agrupan los códigos C1 a C4 y C5 a C8? | pág. 222 (2.2.8.1.4.1): la respuesta une dos filas no seguidas («C1-C4 … ácido» y «C5-C8 … básico», con C1 a C4 en medio); no es literal y seguida. |
| `CPEI-T25-OF-AE853C67` | Según el ADR 2025, en la clase 9, ¿qué designa el código M4? | pág. 231 (2.2.9.1.2, M4 «Pilas de litio y pilas de ion sodio»): literal en el BOE nº 3, pero la corrección de errores BOE-A-2025-8910 rectifica en esa misma página el epígrafe 2.2.9.1.7 a «Baterías de litio y baterías de ion sodio»; por prudencia no se abre hasta que el término quede claro. |

## Resultado

- `tema25` pasa a **revisado** (recallReview.ts y recallReviewMotivos.ts): 47 de 47.
- `tema25-lote02` sigue «pendiente» a nivel de mazo y se abren sus **62** fichas literales en
  `REVIEWED_CARDS_IN_PENDING_DECKS` (src/data/recallCardReview.ts), como T9 y T21.
- **109 de 115** fichas del T25 visibles. El **T25 deja de estar «En preparación»**. Quedan T5, T11, T18 y T19 (excluido).
- Total visible para el alumno: **3.043 → 3.152**.
- Tests: bloque nuevo en src/data/tema25Recall.test.ts (cotejo, ids abiertos = literales, respuestas dentro de la
  transcripción, 109 visibles); tema25Lote02Recall.test.ts (62 visibles, las 6 ocultas fuera) y totales actualizados. En
  App.revision.test.tsx el tema pendiente de ejemplo pasa de T25 a T5.
