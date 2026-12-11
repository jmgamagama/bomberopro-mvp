# T11 · Instalaciones de extinción con espuma: mazo nuevo con fuentes oficiales (02/11/2026, rama feat/t11-espuma)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

> **Tema 11.** Instalaciones de extincion con espuma. Caracteristicas de las espumas. Clases de espumogenos. Espumogeno,
> espumante y espuma. Proporcionadores y dosificadores de espuma: caracteristicas tecnicas. Lanzas de espuma. Instalaciones
> basicas de espumas. Calculo de presiones. Calculo del consumo de espumogeno. Tasas y tiempo de aplicacion de espumas.
> Otras sustancias que modifican las propiedades del agua.

Hasta hoy el T11 salía «En preparación»: no había fichas ni fuente aceptada localizada. Con el criterio delegado por José
(fuentes aceptadas: BOE, DOE, BOP, INSST —todas sus NTP y documentos—, UIT, INSARAG, CTE, EUR-Lex y MITECO), Academia
abre el tema con un mazo nuevo, `tema11`, de **57 fichas**, todas literales.

## Fuentes (todas vigentes el 02/11/2026)

| Fuente | Identificador | Versión comprobada | Qué se usa |
| --- | --- | --- | --- |
| RD 513/2017, Reglamento de instalaciones de protección contra incendios (RIPCI) | **BOE-A-2017-6606** | Consolidado de boe.es, «última actualización publicada el 03/09/2025»; API: vigencia no agotada, consolidación finalizada, `fecha_actualizacion` 20251219T194402Z = copia `data/fuentes/BOE-A-2017-6606` | anexo I sección 1.ª ap. 9 (sistemas fijos de extinción por espuma física), apéndice del anexo I (UNE-EN 13565 y UNE-EN 1568-1 a 4), anexo II tabla II (anual y quinquenal) y anexo IV (conocimientos de los operarios de espuma física) |
| RD 656/2017, Reglamento de Almacenamiento de Productos Químicos, **ITC MIE APQ-1** | **BOE-A-2017-8755** | Consolidado de boe.es, «última actualización, publicada el 25/07/2017»; API: vigente, finalizada, 20251219T194411Z. Descargado hoy con `scripts/fuente_boe.py` a `data/fuentes/BOE-A-2017-8755` | arts. 17 (niveles 1 y 2), 24, 25 (cuadro V-1), **26 (protección con espuma: caudales, tiempos de aplicación, generadores para cubetos, cantidad y reserva de espumógeno)**, 27 y 51 |
| RD 164/2025, Reglamento de seguridad contra incendios en los establecimientos industriales (RSCIEI) | **BOE-A-2025-7190** | Consolidado de boe.es, «sin modificaciones, publicado el 10/04/2025»; API: vigente, finalizada, 20251220T185940Z = copia del repo | anexo III, 7.3 (sistemas fijos de extinción por espuma física) |
| INSST, *Enciclopedia de Salud y Seguridad en el Trabajo* (OIT), Tomo II, **Capítulo 41 «Incendios»** | `data/fuentes/INSST-OIT-CAP41` | PDF publicado en insst.es (https://www.insst.es/documents/94886/162520/Cap%C3%ADtulo%2041.%20Incendios.pdf, enlazado desde la página «Enciclopedia OIT. Tomo II» del INSST), descargado el 02/11/2026, **SHA-256 `5c847211ddb87c8a27e28321b53dadd3b8261196205ed5b2c786e153b974bebd`**, 32 págs. (pág. N del PDF = folio 41.N); es la única edición publicada | págs. 41.5 («Teoría de la extinción de incendios»: espumas, espumas de proteínas, AFFF) y 41.24 («Sistemas de espuma») |

Revisadas y **no usadas**:

- **NTP 99** «Métodos de extinción y agentes extintores» (INSST, 1984; PDF vigente de insst.es, SHA-256 `be9a816a…`, el mismo
  ya cotejado en feat/insst-lotes): solo nombra la espuma de pasada en la sofocación, ya cubierta por `tema12-lote02`.
- **INSST, Tema 33 y Tema 34 «El riesgo de incendio» (v. abril 2025)**: solo la tabla de adecuación de agentes y los
  extintores de espuma (T12).
- **ITC MI-IP02** (RD 1562/1998, BOE-A-1998-19183): también regula espuma en parques de líquidos petrolíferos, pero no
  se ha comprobado su consolidado; la ITC MIE APQ-1 (consolidada) basta para tasas y tiempos.
- Se descartó material de academias y webs comerciales (sin permiso, docs/PERMISOS_FUENTES.md).

## Cotejo

`python3 scripts/verificar-t11-espuma.py --online --json data/verificacion/t11-espuma.json` (solo lectura salvo el informe):

- Fichas del BOE: la respuesta debe estar **entera y seguida** en el bloque del ancla citada (`#s1-2`, `#ap`, `#ai-4`,
  `#s1-3`, `#ai-3`, `#ar-31`, `#ar-38` a `#ar-41`, `#ar-65`) de `data/fuentes/<ID>/bloques.json` (versión vigente).
- Fichas del INSST: entera y seguida en el texto de la página citada del PDF (`pdftotext`, espacios normalizados).
- Sin coincidencia difusa ni quitar tildes.
- `--online`: la API del BOE confirma que las tres normas siguen vigentes y que su última actualización es la de la copia;
  el PDF publicado en insst.es es idéntico byte a byte a la copia.

Resultado: **57 de 57** literales (RIPCI 15, ITC MIE APQ-1 27, RSCIEI 2, INSST 13). Además se leyó cada ficha frente a su
párrafo; se retiró antes del cotejo una ficha trivial («¿en qué letra aparece el dosificador?»).

Notas de lectura:

- La tabla del art. 26.3 de la APQ-1 (generadores para derrames en cubetos) se publica en el BOE como texto plano; la
  respuesta es la fila literal «D < 20 1 20 20 ≤ D < 36 2 30 36 ≤ D 3 30» y la pregunta explica el orden de las columnas
  (diámetro D en m del mayor tanque · n.º de generadores · tiempo mínimo de aplicación en minutos).
- Las comillas tipográficas de la Enciclopedia («“masa flotante”», «“espumas de proteínas”») se mantienen por ser cita literal.
- El art. 26 de la APQ-1 regula los productos de la subclase B1, pero también fija los tiempos de techo fijo para B2 y C.

## Fichas ocultas

**Ninguna**: el mazo se crea solo con fichas literales; no se generó ninguna ficha que no se pudiera cotejar.

## Lo que falta del epígrafe

- **Cálculo de presiones** (pérdidas de carga en proporcionadores y lanzas) y **«otras sustancias que modifican las
  propiedades del agua»** (humectantes, espesantes, retardantes): no hay texto en las fuentes aceptadas revisadas.
- «Espumógeno, espumante y espuma» y «características técnicas» de proporcionadores solo se cubren en lo que dicen el RIPCI
  (dosificadores venturimétricos, de membrana y volumétricos) y la Enciclopedia OIT; no hay definiciones normativas
  (están en la UNE-EN 1568 y UNE-EN 13565, que no son de libre acceso).

## Resultado

- `tema11` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema11/fichas_tema11.py` → `data/tema11/tema11_fichas.json` y `src/data/tema11Recall.ts`.
- Test nuevo: `src/data/tema11Recall.test.ts` (módulo = JSON, citas oficiales, literal en el bloque BOE, informe 57/57,
  T11 fuera de «En preparación»; quedan T5, T18 y T19).
- Los tests que usaban `tema11` como ejemplo de tema sin mazo pasan a usar `tema18` (excluido, sin mazo).
- T11 deja de salir «En preparación»: quedan **T5, T18 y T19 (excluido)**.
- Total visible para el alumno: **3.152 → 3.209**.
