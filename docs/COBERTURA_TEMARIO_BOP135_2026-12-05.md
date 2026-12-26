# Cobertura del temario CPEI Badajoz 2026 por apartado del epígrafe (05/12/2026)

- **Qué es:** un mapa de qué partes de cada tema del anexo I del BOP de Badajoz n.º 135/2026 (anuncio 2843/2026) tienen fichas de repaso en la app y cuáles no. Lo hizo Grok (QA) solo leyendo el repositorio.
- **Base medida:** `main` en `4baebb0` (05/12/2026). No se ha tocado ni consultado producción.
- **Cómo se repite:** `npm run cobertura:temario -- --doc docs/COBERTURA_TEMARIO_BOP135_2026-12-05.md` regenera las tablas de la sección 7. El script está en `scripts/cobertura-temario.ts` y el reparto de cada epígrafe en apartados, en `scripts/coberturaTemarioApartados.ts`.
- **Antecedente:** auditoría del 18/11/2026 (issue #318, base `e94261c`), que medía por tema y no por apartado.
- **Material interno del CPEI:** de los temas 38, 39 (parte SOS) y 40 solo se dan cifras. El script clasifica sus fichas por el código del documento (`CPEI-T38-HOR`…) y no analiza ni copia su texto (salvo el del protocolo público del T39, publicado en el BOP n.º 224/2025).

## 1. Resumen en claro

- El temario tiene **40 temas**. Partiendo los epígrafes del BOP en sus enunciados salen **245 apartados**.
- La app tiene hoy **3.442 fichas**. De ellas, **2.886 las ve el alumno**; el resto están en mazos pendientes de revisión o retiradas por quedar fuera del temario.
- **110 apartados están cubiertos** (3 fichas visibles o más), **21 son débiles** (1 o 2 fichas, o solo material) y **114 están vacíos**.
- Por temas:
  - **17 temas tienen fichas en todos sus apartados:** 1, 2, 3, 6, 7, 13, 29, 30, 31, 32, 33, 34, 36, 37, 38, 39 y 40.
  - **17 los tienen solo en parte:** 4, 8, 9, 10, 12, 15, 16, 17, 20, 22, 23, 24, 25, 26, 27, 28 y 35.
  - **6 temas no tienen ningún apartado cubierto:** 5, 11, 14, 18, 19 y 21.
  - Que un tema tenga fichas en todos sus apartados **no quiere decir que esté terminado**: el criterio es el número de fichas, no la profundidad ni la revisión editorial.
- **Lo que más le cuesta hoy al opositor:** si las 50 preguntas del test se repartieran por el temario de forma proporcional, unas **17 de las 50** caerían en partes sin cobertura (cálculo en el apartado 2.3).
- **El hallazgo más importante:** en el ordenador de trabajo hay **1.120 fichas visibles más ya hechas y cotejadas** que **nunca han llegado a `main`**. Están en la rama local `handoff/claude-2026-11-02`, en `62b9ae4`, del 08/11, más avanzada que la del remoto (`3c12ab2`). Con ellas, los apartados cubiertos pasarían de 110 a **156** y las preguntas sin cobertura, de 17 a unas **11**. Detalle en la sección 6.

## 2. Método

### 2.1 Apartados

- Cada epígrafe se ha partido en sus enunciados, copiando el texto **literal** del BOP.
- El script falla si algún trozo no aparece tal cual en `src/data/temarioOficialBop135.ts`, que es la transcripción del PDF oficial.
- Hay tres excepciones, porque su epígrafe es una norma o una red entera y se repartieron por su estructura oficial:
  - **T31:** articulado (con sus disposiciones), anexo I y anexo II del RD 1215/1997.
  - **T34:** articulado, anexo I y anexos II-IV del RD 164/2025.
  - **T35:** red autonómica, red del Estado y red provincial.

### 2.2 Asignación de cada ficha a un apartado

Cada ficha va al apartado de su tema que más puntos suma:

- **Palabras clave del apartado** (sin tildes ni mayúsculas):
  - Valen el doble en la etiqueta `apartado` y en la pregunta de la ficha.
  - Valen una vez en la respuesta y en la localización.
- **Artículo citado:** +3 si cae en el rango del apartado. Se usa en T1, T2, T3, T6 y T31.
- **Localización:** +5 si cita la sección exacta, como «SI 4», «SUA 7» o «anexo II». Se usa en T31, T32 y T34.
- **Código de la ficha:** +10 en T38-T40. En el T39 público, el protocolo de radiocomunicaciones se separa del de movilización por palabras clave como «radio», «indicativo», «repetidor» o «CECOB». Ese protocolo está publicado en el BOP n.º 224/2025.
- **Empate:** gana el primer apartado en el orden del epígrafe.
- **Sin puntos:** la ficha queda como «sin encaje», es decir, no corresponde a ningún apartado de su epígrafe.

Estado de cada apartado:

- **Cubierto:** 3 fichas visibles o más.
- **Débil:** 1 o 2 fichas visibles, o 0 fichas pero con material publicado del tema que lo trata. El material es el esquema, el desarrollo o el texto oficial limitado al epígrafe, y cuenta si al menos 2 líneas lo tratan. El `*-texto-oficial.md`, que es la norma entera, no cuenta.
- **Vacío:** nada de lo anterior.

**Margen de error.** Revisé a mano una muestra fija de 120 fichas visibles de los temas 1-37 (`--muestra 120`, semilla 20261205):

- **115 estaban bien asignadas** (96 %). El intervalo de confianza al 95 % va del 90 % al 98 %.
- Las 5 dudosas son de temas técnicos donde la palabra clave engaña:
  - Una ficha de la NTP 1035 sobre enrollar la manguera de la BIE, que sale en «mangueras».
  - Herramientas manuales del RD 1215/1997, que salen en «apeos y desescombros».
  - Caída de tensión de la ITC-BT-09, que sale en «diferencia de potencial».
  - Extintores del RD 337/2014, que salen en «líneas y centros de transformación».
  - Periodos de retorno del RD 903/2010, que salen en «catálogo de riesgos».
- Las 2 fichas «sin encaje» de la muestra estaban bien marcadas.
- En los temas legales (CE, Estatuto, LBRL, LPRL, RD 1215/1997 y CTE) el acierto es prácticamente total, porque el artículo o la sección deciden.

Otros límites del método:

- **«Cubierto» es una cifra, no una calidad.** Por ejemplo:
  - 5 fichas de picos en el T36 cuentan como cubierto, aunque el epígrafe pide la altitud de *cada* pico principal.
  - 4 fichas cubren la clasificación de los fuegos del T8, que tiene seis criterios.
- **T38-T40 se clasifican por el documento de origen** (ITF, PT01, PT03, SOS), no por su contenido.
- Las palabras clave están escritas a mano. Un apartado con fichas que usen otro vocabulario podría salir vacío por error. La muestra acota ese riesgo, pero no lo elimina.

### 2.3 Peso orientativo

- **Lo que dicen las bases** (BOP 135/2026, primera prueba): el test tiene **50 preguntas** (más 5 de reserva), y **el 30 % tiene que ver con los temas 35 a 40**.
- **El reparto es una suposición, no un dato oficial:**
  - Temas 35-40: 15 preguntas ÷ 6 = **2,50 por tema**.
  - Temas 1-34: 35 ÷ 34 = **1,03 por tema**.
  - Dentro de cada tema, el peso se divide a partes iguales entre sus apartados.
- No se han usado exámenes anteriores. No hay ninguno oficial de esta convocatoria publicado en el repositorio.
- **«Sin cobertura»** suma, por tema, el peso de los apartados vacíos (completo) y de los débiles (la mitad).

## 3. Lo que no se ha podido comprobar

- **Preguntas del banco y conceptos de la base de datos (por apartado): NO medidos.**
  - Viven en Supabase. El token de lectura de staging dio **401 (caducado o revocado)**, y producción queda fuera del encargo.
  - En el repositorio solo hay 15 preguntas de muestra.
  - Cifras conocidas, que no he verificado yo:
    - 9.786 preguntas publicadas en los 40 temas (`docs/AUDITORIA_BANCO_2026-10-23.md`, 23/10).
    - En producción, T38/T39/T40 tienen 326/268/267 conceptos y 288/203/154 preguntas publicadas (consulta de lectura de Claude, 05/12).
  - El script está preparado para añadir una columna de preguntas en cuanto haya una exportación de solo lectura del banco (tema, texto y fuente).
- **Calidad de las fichas:** no se ha revisado si cada respuesta es literal ni si la norma está vigente. Eso es otra auditoría (`npm run auditar:fichas`, `calidadTemario`).
- **Adecuación del material T38-T40 a su epígrafe:** solo se ha contado. Sigue pendiente lo que ya señaló la auditoría del 18/11: las fichas del T39 SOS salen del «manual de nuevo ingreso», no del «Manual software de navegación SOS Profesional» que nombra el BOP.

## 4. Los 10 huecos que más cuestan (con la norma oficial para cubrirlos)

Orden por preguntas esperadas sin cobertura, sobre `main` de hoy. Donde no hay norma del BOE, el DOE o el BOP, se dice.

| # | Hueco | Sin cobertura (de 50) | Qué hay hoy | Fuente oficial para cubrirlo |
|---:|---|---:|---|---|
| 1 | **T5 · Organigrama y RRI del CPEI** | 1,03 | 28 fichas del RRI, **ocultas** (mazo pendiente). Organigrama: nada | **RRI del CPEI**, texto único en el BOP de Badajoz n.º 149, de 06/08/2012, anuncio 5370/2012 (en el repo: `data/fuentes/BOP-BA-2012-5370`). Hay que cotejar la modificación del BOP n.º 145/2022, anuncio 3393/2022 (solo está localizada la aprobación inicial). **Organigrama:** no hay publicación oficial localizada; hay que pedirla al CPEI o buscarla en el BOP |
| 2 | **T14 · Vehículos contra incendios** (los 6 apartados) | 1,03 | 24 fichas del Reglamento General de Circulación sobre vehículos prioritarios: **no encajan** en el epígrafe | Clasificación y terminología: **UNE-EN 1846-1/-2/-3** (norma técnica, no está en el BOE; hay que comprobar la licencia). En el BOE: **RD 2822/1998**, Reglamento General de Vehículos (BOE-A-1999-1826, anexos II y XI) y **RD 159/2021**, servicios de auxilio en las vías públicas (BOE-A-2021-4194). «Vehículos de servicio del CPEI»: sin publicación oficial localizada |
| 3 | **T19 · Incendios industriales** (los 3 apartados) | 1,03 | Nada | **RD 164/2025** RSCIEI (BOE-A-2025-7190): anexo I (caracterización y nivel de riesgo intrínseco) y anexo III. **RD 656/2017** APQ (BOE-A-2017-8755), ITC MIE APQ-1 (líquidos inflamables). La táctica y la operativa no tienen norma: necesitan una fuente técnica que acepte JM |
| 4 | **T21 · Accidentes de tráfico** | 1,03 | 115 fichas, **ocultas** (2 mazos pendientes) | *Manual básico de rescate en accidentes de tráfico* de la DGT (ed. 2019). No es BOE: la rama local lo usa desde el 02/11, pero falta el visto bueno de JM. Para la parte de vehículos y circulación: **RD 1428/2003** RGC (BOE-A-2003-23514) |
| 5 | **T11 · Espumas** (los 11 apartados) | 1,03 | Nada en `main` | **RD 513/2017** RIPCI (BOE-A-2017-6606): anexo I, sección 1.ª (sistemas de espuma) y anexo II (mantenimiento). **RD 656/2017**, ITC MIE APQ-1 (BOE-A-2017-8755): tasas, tiempos de aplicación y reserva de espumógeno. Sin norma: el cálculo de presiones y las «otras sustancias que modifican las propiedades del agua» |
| 6 | **T18 · Incendios estructurales** (los 7 apartados) | 1,03 | Nada en `main` | **CTE DB SI** (RD 314/2006, BOE-A-2006-5515): SI 1-SI 3, SI 5 y anejo SI A (terminología). La estrategia, la táctica y la ventilación no tienen norma del BOE: hace falta una fuente técnica aceptada |
| 7 | **T17 · Socorrismo** (10 de 11 apartados vacíos) | 0,94 | 14 fichas, solo del DESA | **RD 365/2009** (DESA, BOE-A-2009-5490). Para heridas, quemaduras, fracturas y RCP no hay norma del BOE. La fuente pública que se usa en otros temas son las NTP del INSST (524, 469, 546 y 568), y siguen pendientes de la decisión de JM sobre el INSST |
| 8 | **T20 · Incendios forestales** (6 de 7 apartados vacíos) | 0,88 | 24 fichas, 19 de ellas sobre la organización del INFOEX (no encajan) | **Plan INFOEX** (Decreto 132/2022, modificado por el Decreto 136/2024; DOE, `data/fuentes/DOE-2022040193`). **Ley 43/2003** de Montes (BOE-A-2003-21339). **RD 38/2026** de coordinación de la extinción (BOE-A-2026-1483). La técnica de combate, la seguridad y las herramientas no tienen norma: los documentos del CLIF del MITECO son públicos |
| 9 | **T24 · Himenópteros** (6 de 7 apartados vacíos) | 0,88 | 19 fichas, solo del marco legal | **RD 630/2013**, Catálogo de especies exóticas invasoras (BOE-A-2013-8565). **Ley 42/2007** (BOE-A-2007-21490). **RD 209/2002**, explotaciones apícolas (BOE-A-2002-5016). Protocolo extremeño de la vespa velutina (DOE, 2021) |
| 10 | **T35 · Red provincial de carreteras (BA)** | 0,83 | 0 fichas de carreteras BA (sí hay 140 de la red EX y 7 del Estado) | Catálogo de la red de carreteras de la **Diputación de Badajoz**, sin identificar aún (`docs/MATERIAL_POR_TEMA.md`). Hay que localizar su publicación en el BOP. La red EX ya se apoya en el **Decreto 98/2008** (DOE n.º 103, 29/05/2008) |

Siguen en la lista, por este orden:

- **T25 · Mercancías peligrosas (0,81):** las fichas están ocultas. Fuente: el ADR 2025 (BOE-A-2025-77).
- **T26 · INSARAG (0,77):** faltan las técnicas de salvamento y la evacuación vertical, que el epígrafe vincula a las Guías INSARAG, vol. II, Manual B.
- **T15 · Material de rescate (0,75).**
- **T27 · Construcción (0,69).**

## 5. Comparación con la auditoría del 18/11

**Ha mejorado:**

- **Transcripción del anexo frente al BOP:** ya existe `temarioOficialBop135.ts` con el texto del PDF, y un test de trinquete (`calidadTemario`) que obliga a justificar cada diferencia. Quedan 8 diferencias explicadas (T1, T12 y T35-T40).
- **Trinquete de fuentes de las fichas:** no puede entrar ninguna ficha nueva con la fuente rota. Las heredadas siguen igual: 680 fuentes de más de 300 caracteres y 1.289 sin URL, las mismas cifras del 18/11.
- **Material interno T38-T40:**
  - Con la bandera activada, sale del paquete de la web y lo sirve el servidor, solo a cuentas Pro (PR #329, #334 y #335; migraciones 60 y 61).
  - El T39 se ha partido en una parte pública (movilización y radiocomunicaciones, BOP 224/2025) y una parte SOS interna.
  - La bandera sigue apagada.
- **Medida más fina:** ahora se sabe *qué* apartado falta, no solo qué tema. Por ejemplo:
  - El T32 tiene SI 4, SI 5, SUA 4 y SUA 7 cubiertos con fichas, pero no en el material.
  - El protocolo de radiocomunicaciones del T39, que en noviembre no se distinguía, tiene unas 30 fichas.
- **T19:** JM decidió el 18/11 que entra en el temario. Ya no figura como «excluido».

**Sigue igual en `main`:**

- **Mismas fichas:** 3.442 en total, 2.886 visibles, 57 mazos y 42 revisados. No ha entrado ninguna ficha de contenido nueva desde el 18/11.
- **Mismo material:** desarrollo solo en el T1; T35-T40 sin material.
- **Temas que siguen sin nada:** T11, T18 y T19 sin fichas; T5, T21 y T25 con todas las fichas ocultas.
- **Desajustes de epígrafe que siguen ahí:**
  - El T14 solo tiene fichas del RGC.
  - El T15 tiene 67 de 92 fichas de eslingas.
  - El T17 solo trata el DESA.
  - El T20 trata la organización del INFOEX.
  - El T28 tiene 10 fichas de alumbrado público (ITC-BT-09) que no encajan.
- **Material del T13:** sigue siendo el RD 773/1997.
- **Repositorio público:** sigue siéndolo, y los ficheros `src/data/tema38Recall.ts`, `tema39SosRecall.ts` y `tema40Recall.ts` siguen en él. La bandera solo los saca del paquete de la web.

## 6. Trabajo hecho que no está en `main`

La rama local `handoff/claude-2026-11-02` (`62b9ae4`, 08/11/2026, en `/workspace/bomberopro-integracion`) se ha medido con el mismo script (`--repo`). Tiene **4.246 fichas, 4.006 de ellas visibles**. Frente a `main`:

| T | Visibles / total en `main` | Visibles / total en la rama local | Apartados cubiertos |
|---:|---|---|---|
| 5 | 0 / 28 | 28 / 28 | 0 → 1 de 2 |
| 8 | 25 / 25 | 105 / 105 | 3 → 9 de 11 |
| 9 | 25 / 84 | 84 / 84 | 5 → 8 de 13 |
| 11 | 0 / 0 | 57 / 57 | 0 → 5 de 11 |
| 14 | 24 / 24 | 112 / 112 | 0 → 1 de 6 |
| 17 | 14 / 14 | 217 / 217 | 1 → 6 de 11 |
| 18 | 0 / 0 | 153 / 153 | 0 → 5 de 7 |
| 20 | 24 / 24 | 114 / 114 | 1 → 7 de 7 |
| 21 | 0 / 115 | 115 / 115 | 0 → 4 de 6 |
| 24 | 19 / 19 | 100 / 100 | 1 → 5 de 7 |
| 25 | 0 / 115 | 166 / 167 | 0 → 6 de 7 |

Total: 156 de 245 apartados cubiertos y unas 10,9 preguntas sin cobertura de 50.

**Antes de integrarlo hay que decidir (JM):**

- **Fuentes INSST** (NTP, Enciclopedia OIT): las usan T8, T11, T17, T18, T20, T24 y T25 de esa rama.
- **Licencia del T18, lote 2:** sale del Manual de incendios del CEIS Guadalajara, con licencia **CC BY-NC-SA 4.0**. La cláusula «NC» prohíbe el uso comercial y BomberoPro tiene plan de pago. `docs/PERMISOS_FUENTES.md` ya dice que no hay permiso para usar los manuales del CEIS Guadalajara si la app tiene plan de pago.
- **Revisión:** la rama no ha pasado por PR ni por la revisión de Codex. Habría que traerla por partes, cada mazo con su script de cotejo.

## 7. Tablas generadas

<!-- cobertura:generado:inicio -->
Fichas leídas: **3442** (visibles para el alumno: **2886**). Temas con todos sus apartados cubiertos: 17; con parte: 17; con ninguno: 6. Apartados: **245** (110 cubiertos, 21 débiles, 114 vacíos).

### Resumen por tema

| T | Apartados cubiertos | Fichas visibles / total | Sin encaje (visibles) | Material E/D/T | Cubiertos / débiles / vacíos | Preguntas del test esperadas |
|---:|---|---:|---:|---|---|---:|
| 1 | todos | 129 / 129 | 0 (0) | 6/6/6 | 6 / 0 / 0 | 1,03 |
| 2 | todos | 121 / 121 | 0 (0) | 6/0/6 | 4 / 0 / 0 | 1,03 |
| 3 | todos | 66 / 66 | 0 (0) | 2/0/2 | 2 / 0 / 0 | 1,03 |
| 4 | parte | 28 / 28 | 5 (5) | — | 2 / 2 / 1 | 1,03 |
| 5 | ninguno | 0 / 28 | 0 (0) | — | 0 / 0 / 2 | 1,03 |
| 6 | todos | 94 / 94 | 0 (0) | 4/0/4 | 4 / 0 / 0 | 1,03 |
| 7 | todos | 64 / 64 | 0 (0) | 3/0/3 | 3 / 0 / 0 | 1,03 |
| 8 | parte | 25 / 25 | 0 (0) | — | 3 / 3 / 5 | 1,03 |
| 9 | parte | 25 / 84 | 0 (0) | — | 5 / 1 / 7 | 1,03 |
| 10 | parte | 47 / 47 | 0 (0) | 1/0/1 | 2 / 3 / 5 | 1,03 |
| 11 | ninguno | 0 / 0 | 0 (0) | — | 0 / 0 / 11 | 1,03 |
| 12 | parte | 44 / 44 | 2 (2) | 1/0/1 | 3 / 4 / 2 | 1,03 |
| 13 | todos | 72 / 72 | 0 (0) | 2/0/2 | 5 / 0 / 0 | 1,03 |
| 14 | ninguno | 24 / 24 | 24 (24) | — | 0 / 0 / 6 | 1,03 |
| 15 | parte | 92 / 92 | 0 (0) | — | 3 / 0 / 8 | 1,03 |
| 16 | parte | 69 / 69 | 0 (0) | — | 4 / 1 / 2 | 1,03 |
| 17 | parte | 14 / 14 | 0 (0) | — | 1 / 0 / 10 | 1,03 |
| 18 | ninguno | 0 / 0 | 0 (0) | — | 0 / 0 / 7 | 1,03 |
| 19 | ninguno | 0 / 0 | 0 (0) | — | 0 / 0 / 3 | 1,03 |
| 20 | parte | 24 / 24 | 19 (19) | 4/0/4 | 1 / 0 / 6 | 1,03 |
| 21 | ninguno | 0 / 115 | 5 (0) | — | 0 / 0 / 6 | 1,03 |
| 22 | parte | 60 / 60 | 0 (0) | 1/0/1 | 4 / 1 / 4 | 1,03 |
| 23 | parte | 44 / 44 | 0 (0) | — | 3 / 0 / 4 | 1,03 |
| 24 | parte | 19 / 19 | 0 (0) | — | 1 / 0 / 6 | 1,03 |
| 25 | parte | 0 / 115 | 0 (0) | 2/0/2 | 0 / 3 / 4 | 1,03 |
| 26 | parte | 59 / 60 | 0 (0) | — | 2 / 0 / 6 | 1,03 |
| 27 | parte | 52 / 52 | 0 (0) | — | 4 / 0 / 8 | 1,03 |
| 28 | parte | 103 / 103 | 10 (10) | 6/0/6 | 4 / 3 / 0 | 1,03 |
| 29 | todos | 81 / 81 | 0 (0) | 4/0/4 | 5 / 0 / 0 | 1,03 |
| 30 | todos | 87 / 87 | 0 (0) | 12/0/12 | 4 / 0 / 0 | 1,03 |
| 31 | todos | 83 / 83 | 0 (0) | 3/0/3 | 3 / 0 / 0 | 1,03 |
| 32 | todos | 91 / 91 | 0 (0) | 3/0/3 | 7 / 0 / 0 | 1,03 |
| 33 | todos | 75 / 97 | 22 (0) | 2/0/2 | 5 / 0 / 0 | 1,03 |
| 34 | todos | 132 / 132 | 0 (0) | 8/0/8 | 3 / 0 / 0 | 1,03 |
| 35 | parte | 148 / 150 | 1 (1) | — | 2 / 0 / 1 | 2,50 |
| 36 | todos | 365 / 531 | 0 (0) | — | 6 / 0 / 0 | 2,50 |
| 37 | todos | 37 / 37 | 0 (0) | — | 1 / 0 / 0 | 2,50 |
| 38 | todos | 168 / 198 | 30 (0) | — | 3 / 0 / 0 | 2,50 |
| 39 | todos | 131 / 149 | 0 (0) | — | 3 / 0 / 0 | 2,50 |
| 40 | todos | 213 / 213 | 0 (0) | — | 2 / 0 / 0 | 2,50 |

### Detalle por apartado del epígrafe

«Fichas» = asignadas por el clasificador (visibles / total). «Mat.» = el material publicado del tema (esquema, desarrollo o texto oficial) lo trata. «Peso» = preguntas esperadas del test repartidas a partes iguales entre los apartados del tema.

| T.ap | Apartado (texto literal del BOP) | Fichas vis. / total | Mat. | Estado | Peso |
|---|---|---:|:---:|---|---:|
| 1.1 | Título Preliminar | 22 / 22 | sí | cubierto | 0,17 |
| 1.2 | de los españoles y los extranjeros | 7 / 7 | sí | cubierto | 0,17 |
| 1.3 | derechos y libertades | 61 / 61 | sí | cubierto | 0,17 |
| 1.4 | De los principios rectores de la política social y económica | 25 / 25 | sí | cubierto | 0,17 |
| 1.5 | De las garantías de las libertades y derechos fundamentales | 10 / 10 | sí | cubierto | 0,17 |
| 1.6 | De la suspensión de los derechos y libertades | 4 / 4 | sí | cubierto | 0,17 |
| 2.1 | Disposiciones generales | 14 / 14 | sí | cubierto | 0,26 |
| 2.2 | Derechos, deberes y principios rectores | 11 / 11 | sí | cubierto | 0,26 |
| 2.3 | Las competencias de la Comunidad Autónoma de Extremadura | 19 / 19 | sí | cubierto | 0,26 |
| 2.4 | Las instituciones de Extremadura | 77 / 77 | sí | cubierto | 0,26 |
| 3.1 | La Provincia: Organización | 42 / 42 | sí | cubierto | 0,51 |
| 3.2 | Competencias | 24 / 24 | sí | cubierto | 0,51 |
| 4.1 | Áreas | 15 / 15 | — | cubierto | 0,21 |
| 4.2 | Servicios | 2 / 2 | — | débil | 0,21 |
| 4.3 | Patronatos | 1 / 1 | — | débil | 0,21 |
| 4.4 | Organismos Autónomos | 5 / 5 | — | cubierto | 0,21 |
| 4.5 | Consorcios | 0 / 0 | — | vacío | 0,21 |
| 5.1 | El organigrama del CPEI de Badajoz | 0 / 0 | — | vacío | 0,51 |
| 5.2 | El Reglamento de Régimen Interno del CPEI de Badajoz | 0 / 28 | — | vacío | 0,51 |
| 6.1 | Objeto, ámbito de aplicación y definiciones | 17 / 17 | sí | cubierto | 0,26 |
| 6.2 | Política en materia de prevención de riesgos para proteger la seguridad y salud en el trabajo | 21 / 21 | sí | cubierto | 0,26 |
| 6.3 | Derechos y obligaciones | 43 / 43 | sí | cubierto | 0,26 |
| 6.4 | Servicios de Prevención | 13 / 13 | sí | cubierto | 0,26 |
| 7.1 | Disposiciones generales | 22 / 22 | sí | cubierto | 0,34 |
| 7.2 | Integración de la perspectiva de Género en las Políticas Públicas | 26 / 26 | sí | cubierto | 0,34 |
| 7.3 | Derechos de las mujeres en situaciones de violencia de género a la atención integral y efectiva | 16 / 16 | sí | cubierto | 0,34 |
| 8.1 | Teoría del fuego | 1 / 1 | — | débil | 0,09 |
| 8.2 | Condiciones para que se produzca y se propague un fuego | 11 / 11 | — | cubierto | 0,09 |
| 8.3 | Elementos del fuego | 1 / 1 | — | débil | 0,09 |
| 8.4 | Tipos de combustión | 0 / 0 | — | vacío | 0,09 |
| 8.5 | Combustibles | 0 / 0 | — | vacío | 0,09 |
| 8.6 | Velocidad de propagación | 0 / 0 | — | vacío | 0,09 |
| 8.7 | Límites de inflamabilidad | 2 / 2 | — | débil | 0,09 |
| 8.8 | Rango de inflamabilidad | 0 / 0 | — | vacío | 0,09 |
| 8.9 | Punto de inflamación | 0 / 0 | — | vacío | 0,09 |
| 8.10 | Clasificación de los fuegos según su naturaleza, la del combustible, velocidad de propagación, dimensiones, forma y lugar de desarrollo | 4 / 4 | — | cubierto | 0,09 |
| 8.11 | Explosiones | 6 / 6 | — | cubierto | 0,09 |
| 9.1 | concepto de fluido, densidad, caudal, presión estática y presión dinámica | 11 / 36 | — | cubierto | 0,08 |
| 9.2 | Hidrostática | 0 / 0 | — | vacío | 0,08 |
| 9.3 | Hidrodinámica | 0 / 0 | — | vacío | 0,08 |
| 9.4 | Ecuación de continuidad | 0 / 0 | — | vacío | 0,08 |
| 9.5 | Ecuación de Bernoulli | 0 / 0 | — | vacío | 0,08 |
| 9.6 | Ecuación de descarga | 3 / 6 | — | cubierto | 0,08 |
| 9.7 | Instalaciones hidráulicas de extinción con agua | 3 / 3 | — | cubierto | 0,08 |
| 9.8 | Pérdidas de carga | 3 / 9 | — | cubierto | 0,08 |
| 9.9 | Características de las bombas centrífugas | 0 / 15 | — | vacío | 0,08 |
| 9.10 | Curva característica de una bomba | 0 / 1 | — | vacío | 0,08 |
| 9.11 | Punto de funcionamiento de una instalación | 0 / 4 | — | vacío | 0,08 |
| 9.12 | Acoplamiento de bombas | 1 / 6 | — | débil | 0,08 |
| 9.13 | Instalaciones y sus características | 4 / 4 | — | cubierto | 0,08 |
| 10.1 | El agua | 0 / 0 | — | vacío | 0,10 |
| 10.2 | Características térmicas del agua | 0 / 0 | — | vacío | 0,10 |
| 10.3 | Procedimientos de actuación con agua | 1 / 1 | sí | débil | 0,10 |
| 10.4 | Potencia del fuego y potencia extintora del agua | 0 / 0 | — | vacío | 0,10 |
| 10.5 | Sistema de abastecimiento de agua | 7 / 7 | sí | cubierto | 0,10 |
| 10.6 | Hidrantes, columnas secas, bocas de incendios equipadas | 37 / 37 | sí | cubierto | 0,10 |
| 10.7 | Tipos y sistemas de acoplamiento de mangueras | 2 / 2 | sí | débil | 0,10 |
| 10.8 | Tipos y principio de funcionamiento de lanzas | 0 / 0 | sí | débil | 0,10 |
| 10.9 | Accesorios para los medios de extinción | 0 / 0 | — | vacío | 0,10 |
| 10.10 | Monitor | 0 / 0 | — | vacío | 0,10 |
| 11.1 | Instalaciones de extinción con espuma | 0 / 0 | — | vacío | 0,09 |
| 11.2 | Características de las espumas | 0 / 0 | — | vacío | 0,09 |
| 11.3 | Clases de espumógenos | 0 / 0 | — | vacío | 0,09 |
| 11.4 | Espumógeno, espumante y espuma | 0 / 0 | — | vacío | 0,09 |
| 11.5 | Proporcionadores y dosificadores de espuma: características técnicas | 0 / 0 | — | vacío | 0,09 |
| 11.6 | Lanzas de espuma | 0 / 0 | — | vacío | 0,09 |
| 11.7 | Instalaciones básicas de espumas | 0 / 0 | — | vacío | 0,09 |
| 11.8 | Cálculo de presiones | 0 / 0 | — | vacío | 0,09 |
| 11.9 | Cálculo del consumo de espumógeno | 0 / 0 | — | vacío | 0,09 |
| 11.10 | Tasas y tiempo de aplicación de espumas | 0 / 0 | — | vacío | 0,09 |
| 11.11 | Otras sustancias que modifican las propiedades del agua | 0 / 0 | — | vacío | 0,09 |
| 12.1 | Mecanismos de extinción | 12 / 12 | — | cubierto | 0,11 |
| 12.2 | Agentes Extintores | 14 / 14 | sí | cubierto | 0,11 |
| 12.3 | Extintores portátiles norma UNE-EN 3-7 | 13 / 13 | sí | cubierto | 0,11 |
| 12.4 | Clasificación, generalidades, cargas nominales | 2 / 2 | sí | débil | 0,11 |
| 12.5 | Identificación de los extintores | 0 / 0 | — | vacío | 0,11 |
| 12.6 | Emplazamiento y distribución | 0 / 0 | sí | débil | 0,11 |
| 12.7 | Extintores móviles | 1 / 1 | sí | débil | 0,11 |
| 12.8 | Norma UNE-EN 1866-1 | 0 / 0 | sí | débil | 0,11 |
| 12.9 | Cargas nominales, tiempo de utilización | 0 / 0 | — | vacío | 0,11 |
| 13.1 | Equipos de protección individual para bomberos: normativa, características, recomendaciones de uso y mantenimiento | 18 / 18 | sí | cubierto | 0,21 |
| 13.2 | Clasificación de los equipos de protección individual | 5 / 5 | — | cubierto | 0,21 |
| 13.3 | Equipos de protección respiratoria (EPR) | 31 / 31 | — | cubierto | 0,21 |
| 13.4 | Normas básicas de actuación con los Equipos de Respiración Autónoma | 12 / 12 | — | cubierto | 0,21 |
| 13.5 | Consejos de uso, mantenimiento y conservación de los EPR | 6 / 6 | sí | cubierto | 0,21 |
| 14.1 | Normativa de aplicación y terminología general | 0 / 0 | — | vacío | 0,17 |
| 14.2 | Clasificación y características de los vehículos contra incendios y salvamentos | 0 / 0 | — | vacío | 0,17 |
| 14.3 | Vehículos de servicio del CPEI-Badajoz | 0 / 0 | — | vacío | 0,17 |
| 14.4 | Instalaciones propias, equipamiento, herramientas y accesorios de vehículos contra incendios y salvamento | 0 / 0 | — | vacío | 0,17 |
| 14.5 | Seguridad y prestaciones | 0 / 0 | — | vacío | 0,17 |
| 14.6 | Requisitos comunes en los vehículos contra incendios y de servicios auxiliares | 0 / 0 | — | vacío | 0,17 |
| 15.1 | Escalera manual y telescópica | 0 / 0 | — | vacío | 0,09 |
| 15.2 | Detector de gas | 0 / 0 | — | vacío | 0,09 |
| 15.3 | cámara térmica | 0 / 0 | — | vacío | 0,09 |
| 15.4 | material USAR | 0 / 0 | — | vacío | 0,09 |
| 15.5 | Equipos de iluminación: linterna, mástil telescópico, globo de iluminación | 0 / 0 | — | vacío | 0,09 |
| 15.6 | Material para achiques: Motobomba, turbobomba, electrobomba | 0 / 0 | — | vacío | 0,09 |
| 15.7 | Equipos tapafugas | 0 / 0 | — | vacío | 0,09 |
| 15.8 | Material destinado a apeos y desescombros | 13 / 13 | — | cubierto | 0,09 |
| 15.9 | Equipo generador eléctrico | 12 / 12 | — | cubierto | 0,09 |
| 15.10 | Material de aislamiento eléctrico | 0 / 0 | — | vacío | 0,09 |
| 15.11 | Material de arrastre: Cabrestante, tráctel, eslinga | 67 / 67 | — | cubierto | 0,09 |
| 16.1 | Material de comunicaciones: walkie, emisora, tablet, móvil rugerizado | 0 / 0 | — | vacío | 0,15 |
| 16.2 | Fundamentos de las comunicaciones | 10 / 10 | — | cubierto | 0,15 |
| 16.3 | Tipos de redes y equipos de comunicación | 6 / 6 | — | cubierto | 0,15 |
| 16.4 | Modalidades de comunicación | 5 / 5 | — | cubierto | 0,15 |
| 16.5 | Recomendaciones y normas para el uso de las transmisiones | 2 / 2 | — | débil | 0,15 |
| 16.6 | El Código ICAO | 46 / 46 | — | cubierto | 0,15 |
| 16.7 | Características de las comunicaciones en las actuaciones de bomberos | 0 / 0 | — | vacío | 0,15 |
| 17.1 | Socorrismo: Definición | 0 / 0 | — | vacío | 0,09 |
| 17.2 | Normas generales de actuación ante un accidente | 0 / 0 | — | vacío | 0,09 |
| 17.3 | Anatomía y fisiología humana: Sistemas respiratorios, cardiocirculatorio y locomotor | 0 / 0 | — | vacío | 0,09 |
| 17.4 | Soporte vital básico | 14 / 14 | — | cubierto | 0,09 |
| 17.5 | Atención inicial | 0 / 0 | — | vacío | 0,09 |
| 17.6 | Reanimación cardio pulmonar | 0 / 0 | — | vacío | 0,09 |
| 17.7 | Heridas y hemorragias: clasificación y comportamiento | 0 / 0 | — | vacío | 0,09 |
| 17.8 | Quemaduras: clasificación, manejo y complicaciones | 0 / 0 | — | vacío | 0,09 |
| 17.9 | Fracturas y luxaciones: clasificación, manejo | 0 / 0 | — | vacío | 0,09 |
| 17.10 | Traumatismo craneal, traumatismo de columna, politraumatizado | 0 / 0 | — | vacío | 0,09 |
| 17.11 | Atención inicial ante emergencias neurológicas, psiquiátricas-gestacionales y cuidados al neonato | 0 / 0 | — | vacío | 0,09 |
| 18.1 | Inicio, desarrollo y propagación de un incendio | 0 / 0 | — | vacío | 0,15 |
| 18.2 | Riesgos para las personas y riesgos para las edificaciones debido a incendios en el interior de edificaciones | 0 / 0 | — | vacío | 0,15 |
| 18.3 | Incendios en vivienda, edificios de gran altura, aparcamientos subterráneos | 0 / 0 | — | vacío | 0,15 |
| 18.4 | Estrategia, táctica y operativa en la extinción de incendios estructurales | 0 / 0 | — | vacío | 0,15 |
| 18.5 | Precauciones y medidas a adoptar como criterios generales en la extinción y ventilación de incendios | 0 / 0 | — | vacío | 0,15 |
| 18.6 | La ventilación de humos y gases | 0 / 0 | — | vacío | 0,15 |
| 18.7 | Técnicas de ventilación | 0 / 0 | — | vacío | 0,15 |
| 19.1 | Características y tipología de incendios industriales | 0 / 0 | — | vacío | 0,34 |
| 19.2 | Riesgos en los diferentes sectores de la madera, papel, fibras y productos textiles, industria química, líquidos inflamables, plásticos y… | 0 / 0 | — | vacío | 0,34 |
| 19.3 | Estrategia, táctica y operativa en la extinción de incendios industriales | 0 / 0 | — | vacío | 0,34 |
| 20.1 | Comportamiento del incendio forestal | 5 / 5 | sí | cubierto | 0,15 |
| 20.2 | Seguridad y prevención de riesgos en incendios forestales | 0 / 0 | — | vacío | 0,15 |
| 20.3 | Autoprotección | 0 / 0 | — | vacío | 0,15 |
| 20.4 | Extinción, operaciones, métodos y formas de realizar el combate de incendios forestales | 0 / 0 | — | vacío | 0,15 |
| 20.5 | Estrategia, táctica y operativa en la extinción de incendios forestales | 0 / 0 | — | vacío | 0,15 |
| 20.6 | Vehículos autobomba y tendidos de mangueras | 0 / 0 | — | vacío | 0,15 |
| 20.7 | Herramientas manuales habituales en incendios forestales | 0 / 0 | — | vacío | 0,15 |
| 21.1 | Equipos y herramientas de excarcelación | 0 / 0 | — | vacío | 0,17 |
| 21.2 | Actuación del bombero en el lugar del accidente: medidas de seguridad, acceso a las víctimas y extracción | 0 / 37 | — | vacío | 0,17 |
| 21.3 | Técnicas de excarcelación | 0 / 10 | — | vacío | 0,17 |
| 21.4 | Tácticas según la situación del vehículo: extracción lateral, por el techo y por la parte trasera | 0 / 23 | — | vacío | 0,17 |
| 21.5 | Primeros auxilios en el rescate de accidentes de tráfico | 0 / 0 | — | vacío | 0,17 |
| 21.6 | Vehículos especiales, eléctricos, de hidrógeno, híbridos y otros | 0 / 40 | — | vacío | 0,17 |
| 22.1 | normativa y marco legal de trabajos en altura | 33 / 33 | sí | cubierto | 0,11 |
| 22.2 | Material de rescate en altura | 6 / 6 | sí | cubierto | 0,11 |
| 22.3 | dinámica de la progresión | 0 / 0 | sí | débil | 0,11 |
| 22.4 | instalación de Sistemas de Anclajes de Seguridad SAS | 13 / 13 | — | cubierto | 0,11 |
| 22.5 | nudos | 0 / 0 | — | vacío | 0,11 |
| 22.6 | Conceptos físicos de las poleas: polea fija y polea móvil | 0 / 0 | — | vacío | 0,11 |
| 22.7 | Líneas de vida | 0 / 0 | — | vacío | 0,11 |
| 22.8 | El factor de caída | 8 / 8 | — | cubierto | 0,11 |
| 22.9 | Mantenimiento y caducidad de materiales | 0 / 0 | — | vacío | 0,11 |
| 23.1 | Definición de crecida y los factores del proceso, daños, áreas inundables | 15 / 15 | — | cubierto | 0,15 |
| 23.2 | Catálogo de riesgos de la actividad y factores que influyen en la inundación | 3 / 3 | — | cubierto | 0,15 |
| 23.3 | Características de las inundaciones y medidas de mitigación | 26 / 26 | — | cubierto | 0,15 |
| 23.4 | Técnicas de rescate en aguas superficiales: configuración y conocimiento de los ríos | 0 / 0 | — | vacío | 0,15 |
| 23.5 | Material de rescate en el medio acuático | 0 / 0 | — | vacío | 0,15 |
| 23.6 | Principios y técnicas del rescate: fases del salvamento, comunicaciones y señales | 0 / 0 | — | vacío | 0,15 |
| 23.7 | Primeros auxilios en ahogados | 0 / 0 | — | vacío | 0,15 |
| 24.1 | enjambre de abejas | 0 / 0 | — | vacío | 0,15 |
| 24.2 | enjambrazón | 0 / 0 | — | vacío | 0,15 |
| 24.3 | enjambres establecidos | 0 / 0 | — | vacío | 0,15 |
| 24.4 | la avispa velutina (vespa velutina) | 0 / 0 | — | vacío | 0,15 |
| 24.5 | Herramientas para el manejo de enjambres | 0 / 0 | — | vacío | 0,15 |
| 24.6 | Equipos de protección individual y desarrollo de la intervención | 0 / 0 | — | vacío | 0,15 |
| 24.7 | Marco legal | 19 / 19 | — | cubierto | 0,15 |
| 25.1 | Mercancías peligrosas. Conceptos | 0 / 0 | sí | débil | 0,15 |
| 25.2 | Normativa y clasificación según ADR | 0 / 79 | sí | débil | 0,15 |
| 25.3 | Identificación y partes de los depósitos y cisternas que transportan Mercancías Peligrosas | 0 / 1 | — | vacío | 0,15 |
| 25.4 | Código de identificación de riesgos | 0 / 23 | — | vacío | 0,15 |
| 25.5 | Etiquetas de peligro | 0 / 4 | — | vacío | 0,15 |
| 25.6 | Normas de actuación y medidas a adoptar en caso de siniestro | 0 / 8 | sí | débil | 0,15 |
| 25.7 | Explosiones físicas, bleve y boilover | 0 / 0 | — | vacío | 0,15 |
| 26.1 | Guías de INSARAG Volumen II: Preparación y Respuesta. Manual B: Operaciones | 54 / 55 | — | cubierto | 0,13 |
| 26.2 | Maniobras de salvamento en estructuras colapsadas | 0 / 0 | — | vacío | 0,13 |
| 26.3 | Fases de la intervención | 5 / 5 | — | cubierto | 0,13 |
| 26.4 | Técnicas de salvamento | 0 / 0 | — | vacío | 0,13 |
| 26.5 | Desescarcelación | 0 / 0 | — | vacío | 0,13 |
| 26.6 | Evacuación y traslado | 0 / 0 | — | vacío | 0,13 |
| 26.7 | Maniobras de salvamento vertical | 0 / 0 | — | vacío | 0,13 |
| 26.8 | Técnicas de evacuación vertical | 0 / 0 | — | vacío | 0,13 |
| 27.1 | Conceptos generales sobre edificios y construcciones | 3 / 3 | — | cubierto | 0,09 |
| 27.2 | Elementos estructurales y no estructurales de un edificio | 5 / 5 | — | cubierto | 0,09 |
| 27.3 | Cargas que soportan | 19 / 19 | — | cubierto | 0,09 |
| 27.4 | Tipología de estructuras | 0 / 0 | — | vacío | 0,09 |
| 27.5 | Elementos de compartimentación y de comunicación vertical | 0 / 0 | — | vacío | 0,09 |
| 27.6 | Respuesta al fuego de los diferentes elementos estructurales y no estructurales | 25 / 25 | — | cubierto | 0,09 |
| 27.7 | Materiales de construcción: Pétreos, metálicos y orgánicos (madera) | 0 / 0 | — | vacío | 0,09 |
| 27.8 | Tipos de construcción | 0 / 0 | — | vacío | 0,09 |
| 27.9 | Apeos, apuntalamientos y entibaciones | 0 / 0 | — | vacío | 0,09 |
| 27.10 | Patología de la edificación | 0 / 0 | — | vacío | 0,09 |
| 27.11 | Causas, tipos de patologías y patologías debidas a causas constructivas y al fuego | 0 / 0 | — | vacío | 0,09 |
| 27.12 | Precauciones y normas generales para disponer un apeo de urgencia | 0 / 0 | — | vacío | 0,09 |
| 28.1 | Electricidad: definiciones | 7 / 7 | sí | cubierto | 0,15 |
| 28.2 | Intensidad | 1 / 1 | sí | débil | 0,15 |
| 28.3 | Diferencia de potencial | 9 / 9 | sí | cubierto | 0,15 |
| 28.4 | Resistencia y conductividad eléctrica | 2 / 2 | sí | débil | 0,15 |
| 28.5 | Centrales de generación, líneas de transporte y distribución en alta tensión, subestaciones, líneas de distribución en media tensión, cen… | 33 / 33 | sí | cubierto | 0,15 |
| 28.6 | Equipo de protección personal, material de aislamiento y detección, distancias de seguridad en función de la tensión, agentes extintores | 0 / 0 | sí | débil | 0,15 |
| 28.7 | Técnicas y procedimientos de actuación en intervenciones con riesgo eléctrico | 41 / 41 | sí | cubierto | 0,15 |
| 29.1 | Objetivo del plan | 5 / 5 | sí | cubierto | 0,21 |
| 29.2 | Alcance del plan | 3 / 3 | sí | cubierto | 0,21 |
| 29.3 | Estructura del plan | 26 / 26 | sí | cubierto | 0,21 |
| 29.4 | Estructura operativa | 28 / 28 | sí | cubierto | 0,21 |
| 29.5 | Operatividad | 19 / 19 | sí | cubierto | 0,21 |
| 30.1 | INUNCAEX | 31 / 31 | sí | cubierto | 0,26 |
| 30.2 | TRANSCAEX | 23 / 23 | sí | cubierto | 0,26 |
| 30.3 | RADIOCAEX | 18 / 18 | sí | cubierto | 0,26 |
| 30.4 | PLASISMEX | 15 / 15 | sí | cubierto | 0,26 |
| 31.1 | Articulado (arts. 1-6 y disposiciones) | 28 / 28 | sí | cubierto | 0,34 |
| 31.2 | Anexo I: requisitos de los equipos | 22 / 22 | sí | cubierto | 0,34 |
| 31.3 | Anexo II: utilización de los equipos | 33 / 33 | sí | cubierto | 0,34 |
| 32.1 | objeto y ámbito de aplicación | 12 / 12 | sí | cubierto | 0,15 |
| 32.2 | Exigencias básicas de seguridad en caso de incendio | 14 / 14 | sí | cubierto | 0,15 |
| 32.3 | Exigencia básica SI 4: instalaciones de protección contra incendios | 17 / 17 | — | cubierto | 0,15 |
| 32.4 | Exigencia básica SI 5: intervención de bomberos | 14 / 14 | — | cubierto | 0,15 |
| 32.5 | DB SUA: Seguridad de Utilización | 12 / 12 | sí | cubierto | 0,15 |
| 32.6 | DB SUA 4: Seguridad frente al riesgo causado por iluminación inadecuada | 15 / 15 | — | cubierto | 0,15 |
| 32.7 | DB SUA 7: Seguridad frente al riesgo causado por vehículos en movimiento | 7 / 7 | — | cubierto | 0,15 |
| 33.1 | objeto y ámbito de aplicación | 6 / 6 | sí | cubierto | 0,21 |
| 33.2 | Sistemas de abastecimiento de agua contra incendios | 4 / 4 | sí | cubierto | 0,21 |
| 33.3 | hidrantes | 22 / 22 | sí | cubierto | 0,21 |
| 33.4 | bocas de incendio equipadas | 27 / 27 | sí | cubierto | 0,21 |
| 33.5 | columnas secas | 16 / 16 | sí | cubierto | 0,21 |
| 34.1 | Real decreto y articulado del reglamento | 47 / 47 | sí | cubierto | 0,34 |
| 34.2 | Anexo I: caracterización de los establecimientos | 10 / 10 | sí | cubierto | 0,34 |
| 34.3 | Anexos II-IV: requisitos constructivos e instalaciones | 75 / 75 | sí | cubierto | 0,34 |
| 35.1 | Red autonómica de Extremadura (carreteras EX en la provincia) | 140 / 142 | — | cubierto | 0,83 |
| 35.2 | Red del Estado en la provincia (A, N) | 7 / 7 | — | cubierto | 0,83 |
| 35.3 | Red provincial de la Diputación de Badajoz (BA) | 0 / 0 | — | vacío | 0,83 |
| 36.1 | El territorio de la provincia de Badajoz | 4 / 4 | — | cubierto | 0,42 |
| 36.2 | Municipios: denominación, ubicación y límites administrativos | 166 / 332 | — | cubierto | 0,42 |
| 36.3 | Clasificación de los municipios por número de habitantes | 166 / 166 | — | cubierto | 0,42 |
| 36.4 | Orografía e Hidrografía: picos principales, Sierra a la que pertenecen, ubicación y altitud de cada uno | 5 / 5 | — | cubierto | 0,42 |
| 36.5 | Ríos y arroyos de cauce continuo: denominación, cuenca, ubicación y recorrido de estos | 18 / 18 | — | cubierto | 0,42 |
| 36.6 | Lagos, presas, embalses, humedales y lagunas: Denominación y ubicación | 6 / 6 | — | cubierto | 0,42 |
| 37.1 | Plan de prevención del CPEI-Badajoz | 37 / 37 | — | cubierto | 2,50 |
| 38.1 | ITF Horario de actividades | 83 / 83 | — | cubierto | 0,83 |
| 38.2 | ITF EPIs y Vestuario de permanencia | 43 / 43 | — | cubierto | 0,83 |
| 38.3 | ITF Limpieza de EPIs en el parque | 42 / 42 | — | cubierto | 0,83 |
| 39.1 | Protocolo de movilización del CPEI | 77 / 77 | — | cubierto | 0,83 |
| 39.2 | Protocolo de Radiocomunicaciones del CPEI-Badajoz | 30 / 30 | — | cubierto | 0,83 |
| 39.3 | Manual software de navegación SOS. Profesional | 24 / 42 | — | cubierto | 0,83 |
| 40.1 | Procedimiento de conducción del CPEI-Badajoz | 26 / 26 | — | cubierto | 1,25 |
| 40.2 | Procedimiento de trabajo con amianto del CPEI-Badajoz | 187 / 187 | — | cubierto | 1,25 |

### Fichas visibles que no encajan en ningún apartado de su epígrafe

Temas 38-40: solo el recuento (material interno). Lista completa con `--json`.

- T4: 5 — CPEI-T04-OF-ED4D762D, CPEI-T04-OF-4462F32F, CPEI-T04-OF-5E2CE3E3, CPEI-T04-OF-67D58285, CPEI-T04-OF-23BF41F7
- T12: 2 — CPEI-T12-OF-A96BAE5E, CPEI-T12-OF-CE0EB46F
- T14: 24 — CPEI-T14-OF-096DEC3C, CPEI-T14-OF-5F4675D5, CPEI-T14-OF-7DDD000D, CPEI-T14-OF-F4664487, CPEI-T14-OF-2D8AA3F6, CPEI-T14-OF-F6175BF3, CPEI-T14-OF-73480F07, CPEI-T14-OF-1C900B50, CPEI-T14-OF-88B82327, CPEI-T14-OF-2E44B0F0, CPEI-T14-OF-24650B9B, CPEI-T14-OF-0D6644C0 y 12 más
- T20: 19 — CPEI-T20-OF-4982BA27, CPEI-T20-OF-F71E338F, CPEI-T20-OF-8EE6EBB8, CPEI-T20-OF-10B37F23, CPEI-T20-OF-24099B45, CPEI-T20-OF-A74CA103, CPEI-T20-OF-B7AC816E, CPEI-T20-OF-C9A98764, CPEI-T20-OF-FD2C9B49, CPEI-T20-OF-242A0EC3, CPEI-T20-OF-1C694684, CPEI-T20-OF-DBAD8265 y 7 más
- T28: 10 — CPEI-T28-OF-E339E84F, CPEI-T28-OF-4B2D1704, CPEI-T28-OF-685B023F, CPEI-T28-OF-E7D8048A, CPEI-T28-OF-D2F07A81, CPEI-T28-OF-765966B3, CPEI-T28-OF-000CEF02, CPEI-T28-OF-F86B9051, CPEI-T28-OF-C14D15D5, CPEI-T28-OF-FB98FBFD
- T35: 1 — CPEI-T35-S06-B66B5BD039

### Huecos por tema: preguntas esperadas sin cobertura

Suma, por tema, del peso de sus apartados vacíos (× 1) y débiles (× 0,5). Es una cifra orientativa de cuántas de las 50 preguntas del test caerían, en promedio, en partes del tema que la app no cubre hoy.

| # | T | Preguntas esperadas del tema | Sin cobertura | Apartados vacíos |
|---:|---:|---:|---:|---|
| 1 | 5 | 1,03 | 1,03 | 5.1, 5.2 |
| 2 | 14 | 1,03 | 1,03 | 14.1, 14.2, 14.3, 14.4, 14.5, 14.6 |
| 3 | 19 | 1,03 | 1,03 | 19.1, 19.2, 19.3 |
| 4 | 21 | 1,03 | 1,03 | 21.1, 21.2, 21.3, 21.4, 21.5, 21.6 |
| 5 | 11 | 1,03 | 1,03 | 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 11.10, 11.11 |
| 6 | 18 | 1,03 | 1,03 | 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7 |
| 7 | 17 | 1,03 | 0,94 | 17.1, 17.2, 17.3, 17.5, 17.6, 17.7, 17.8, 17.9, 17.10, 17.11 |
| 8 | 20 | 1,03 | 0,88 | 20.2, 20.3, 20.4, 20.5, 20.6, 20.7 |
| 9 | 24 | 1,03 | 0,88 | 24.1, 24.2, 24.3, 24.4, 24.5, 24.6 |
| 10 | 35 | 2,50 | 0,83 | 35.3 |
| 11 | 25 | 1,03 | 0,81 | 25.3, 25.4, 25.5, 25.7 |
| 12 | 26 | 1,03 | 0,77 | 26.2, 26.4, 26.5, 26.6, 26.7, 26.8 |
| 13 | 15 | 1,03 | 0,75 | 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.10 |
| 14 | 27 | 1,03 | 0,69 | 27.4, 27.5, 27.7, 27.8, 27.9, 27.10, 27.11, 27.12 |
| 15 | 10 | 1,03 | 0,67 | 10.1, 10.2, 10.4, 10.9, 10.10 |
| 16 | 8 | 1,03 | 0,61 | 8.4, 8.5, 8.6, 8.8, 8.9 |
| 17 | 9 | 1,03 | 0,59 | 9.2, 9.3, 9.4, 9.5, 9.9, 9.10, 9.11 |
| 18 | 23 | 1,03 | 0,59 | 23.4, 23.5, 23.6, 23.7 |
| 19 | 22 | 1,03 | 0,51 | 22.5, 22.6, 22.7, 22.9 |
| 20 | 12 | 1,03 | 0,46 | 12.5, 12.9 |
| 21 | 4 | 1,03 | 0,41 | 4.5 |
| 22 | 16 | 1,03 | 0,37 | 16.1, 16.7 |
| 23 | 28 | 1,03 | 0,22 | — |

Total orientativo sin cobertura: **17,16 de 50 preguntas**.
<!-- cobertura:generado:fin -->
