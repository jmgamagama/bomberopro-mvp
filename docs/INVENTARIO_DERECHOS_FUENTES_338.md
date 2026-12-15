# Inventario de derechos por fuente — PR #338 (14/12/2026)

Propuesta de separación **reversible** pedida por Codex en la revisión del 11/12/2026: dejar fuera de la vista del
alumno (gratis y Pro) y del bundle de producción el contenido de la #338 cuyos derechos de uso comercial no están
acreditados por escrito, sin borrar ni mover ningún fichero de fichas ni de `data/fuentes/` y sin reescribir historial.

- Mecanismo: `src/data/derechosFuentes.ts` (estado por familia de fuente y procedencia de los supuestos) y
  `src/data/derechosFuentes338.ts` (inventario generado: **solo ids**, ningún texto de ficha).
- Efecto: `recallCardReview.ts` trata las fichas retenidas igual que las «fuera del epígrafe» (el alumno no las ve; el
  propietario y el admin de revisión, sí). `scripts/excluir-mazos-pendientes.ts` las quita del bundle de producción y
  `npm run auditar:bundle-pendiente` comprueba que no aparecen en `dist/`. Lo mismo para los supuestos pendientes (sección «Qué viaja en el artefacto»).
- Para activar una familia cuando haya permiso: cambiar su `estado` a `'aceptado'` en `ESTADO_DERECHOS` y guardar el
  documento del permiso en `docs/legal/`. Los tests expresan las cifras como «total del cotejo − retenidas», así que
  vuelven solos al total. Para los supuestos: `PROCEDENCIA_SUPUESTOS[id] = 'acreditada'`.
- Esto **no** resuelve los derechos: los ficheros siguen en esta rama pública y en su historial. Solo evita el uso
  (visibilidad y distribución en el bundle) mientras José decide.

## Resultado con la postura prudente (INSST, CEIS y DGT pendientes)

| | Fichas visibles para el alumno |
|---|---:|
| main (base `4baebb0`) | 2.886 |
| #338 tal cual (`8fbf964`) | 4.006 |
| **#338 con este commit (por defecto)** | **3.450** (+564 sobre main) |
| … si José acepta INSST | +375 → 3.825 |
| … si acepta CEIS Guadalajara | +66 → 3.516 |
| … si acepta DGT-APRAT | +115 → 3.565 |
| … si acepta las tres | 4.006 |

Supuestos prácticos: los 10 casos (65 preguntas) quedan fuera por procedencia (ver abajo). En main ya estaban ocultos.

Mazos que quedan enteros fuera (están «revisados», pero todas sus fichas son de una familia pendiente):
`tema17-lote02` (203, INSST), `tema18-lote02` (66, CEIS), `tema21` (42, DGT) y `tema21-lote02` (73, DGT).
El **T21 vuelve a «En preparación»** junto al T19.

## Método

Elegibilidad por ficha con la misma regla que la vista del alumno (mazo revisado sin las fuera del epígrafe; mazo
pendiente, solo sus revisadas sueltas), en la base `4baebb0` y en `8fbf964`; diferencia head − base = **1.120 ids
únicos, 0 retiradas**. Cada ficha se asigna a una familia por su etiqueta `fuente` (`familiaDeFuente`, prioridad
INSST > CEIS > DGT > BOE > MITECO > CTE > DOE > EUR-Lex > RRI CPEI). Coincide con el cotejo mecánico de Codex del 12/12.
Un test (`derechosFuentes.test.ts`) comprueba que cada id existe en su mazo y que su fuente cae en la familia anotada.

## Por familia: licencia o aviso, estado y qué falta

| Familia | Fichas #338 | Licencia / aviso conocido | Enlace oficial | Estado | Qué falta para «aceptado» |
|---|---:|---|---|---|---|
| BOE | 292 | Texto normativo, sin derechos de autor (art. 13 LPI); incluye el ADR 2025 publicado en el BOE | [aviso legal BOE](https://www.boe.es/informacion/aviso_legal/index.php) | aceptado | — |
| MITECO (incl. CLIF e IDAE) | 147 | Aviso legal de miteco.gob.es: uso total o parcial sin autorización expresa citando la fuente, salvo derechos de terceros | [aviso legal MITECO](https://www.miteco.gob.es/es/atencion-al-ciudadano/aviso-legal.html) | aceptado | — |
| CTE (DB SI) | 48 | Documento Básico del CTE (RD 314/2006), texto normativo | [codigotecnico.org](https://www.codigotecnico.org/) | aceptado | — |
| DOE | 45 | Texto normativo (art. 13 LPI) | [doe.juntaex.es](https://doe.juntaex.es/) | aceptado | — |
| EUR-Lex | 4 | Reutilización autorizada con cita (Decisión 2011/833/UE) | [aviso EUR-Lex](https://eur-lex.europa.eu/content/legal-notice/legal-notice.html) | aceptado | — |
| RRI CPEI | 28 | Reglamento publicado en el BOP de Badajoz (texto normativo) | [BOP Badajoz](https://www.dip-badajoz.es/bop/) | aceptado | — |
| **INSST** | **375** | Dos textos que no casan: el aviso legal de insst.es permite reutilizar sus documentos **también con fines comerciales** (Ley 37/2007) citando la fuente y la fecha, pero cada NTP lleva «se autoriza su reproducción sin ánimo de lucro». La Enciclopedia OIT (68 fichas: T8-lote02 14, T11 13, T18 39, T25-lote03 2) es traducción de una obra de la OIT | [aviso legal INSST](https://www.insst.es/informacion-general/aviso-legal) | **pendiente** | Confirmación escrita del INSST (dpto.comunicacion@insst.mites.gob.es) de que el aviso general cubre NTP y temas en un servicio de pago; para la Enciclopedia OIT, además, la postura de la OIT |
| **CEIS Guadalajara** | **66** | Manual de incendios v6 (CEIS y Grupo Tragsa): **CC BY-NC-SA 4.0**, prohíbe el uso comercial y obliga a compartir igual | [licencia](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es) · [CEIS](https://www.ceisguadalajara.es/documentacion/) | **pendiente** | Autorización escrita del CEIS (manualesbb@ceisguadalajara.es) para uso comercial, o dejar ese mazo solo en el plan gratuito con licencia CC BY-NC-SA |
| **DGT-APRAT** | **115** | El aviso legal de dgt.es reserva los derechos: prohíbe reproducción, distribución o comercialización no autorizadas salvo uso personal y privado | [aviso legal DGT](https://www.dgt.es/contenido/aviso-legal/) | **pendiente** | Permiso escrito de la DGT para usar fragmentos del manual en un servicio de pago |

Nota: la «aceptación» de José del 11/12 (INSST y CEIS) queda registrada en `docs/PERMISOS_FUENTES.md`; este commit no
la anula, solo la deja sin efecto en la vista del alumno hasta que haya permiso escrito (postura que pidió Codex).
**Ningún contacto con terceros**: los correos citados son a quién habría que escribir si José decide hacerlo.

### Fichas INSST ya publicadas antes de la #338 (fuera del alcance de este commit)

En main ya son visibles **214 fichas INSST** (T8 23, T9 8, T10-lote02 13, T12 5, T12-lote02 23, T13-lote02 47, T15 56,
T22-lote02 27, T28-lote02 12; José aceptó el INSST el 01/11 y el 02/11/2026). Este commit **no** las toca, para no
cambiar main por la puerta de atrás. Si José quiere aplicar el mismo criterio a esas 214, basta ampliar el inventario.

## Por tema y familia (fichas que abre la #338)

| Tema | BOE | CTE | MITECO | DOE | EUR-Lex | RRI-CPEI | INSST | CEIS | DGT | Total | Visibles por defecto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| T5 | — | — | — | — | — | 28 | — | — | — | 28 | 28 |
| T8 | 8 | — | 9 | — | — | — | 63 | — | — | 80 | 17 |
| T9 | 2 | — | 52 | — | 2 | — | 3 | — | — | 59 | 56 |
| T11 | 44 | — | — | — | — | — | 13 | — | — | 57 | 44 |
| T14 | 88 | — | — | — | — | — | — | — | — | 88 | 88 |
| T17 | — | — | — | — | — | — | 203 | — | — | 203 | 0 |
| T18 | — | 48 | — | — | — | — | 39 | 66 | — | 153 | 48 |
| T20 | 22 | — | 60 | 5 | — | — | 3 | — | — | 90 | 87 |
| T21 | — | — | — | — | — | — | — | — | 115 | 115 | 0 |
| T24 | 11 | — | 26 | 40 | 2 | — | 2 | — | — | 81 | 79 |
| T25 | 117 | — | — | — | — | — | 49 | — | — | 166 | 117 |
| **Total** | **292** | **48** | **147** | **45** | **4** | **28** | **375** | **66** | **115** | **1120** | **564** |

## Por mazo

| Mazo | Familia | Fichas de la #338 | Estado |
|---|---|---:|---|
| `tema11` | BOE | 44 | aceptada (visible) |
| `tema14-lote02` | BOE | 88 | aceptada (visible) |
| `tema20-lote02` | BOE | 22 | aceptada (visible) |
| `tema24-lote02` | BOE | 11 | aceptada (visible) |
| `tema25` | BOE | 47 | aceptada (visible) |
| `tema25-lote02` | BOE | 67 | aceptada (visible) |
| `tema25-lote03` | BOE | 3 | aceptada (visible) |
| `tema8-lote02` | BOE | 8 | aceptada (visible) |
| `tema9` | BOE | 2 | aceptada (visible) |
| `tema18` | CTE | 48 | aceptada (visible) |
| `tema20-lote02` | MITECO | 60 | aceptada (visible) |
| `tema24-lote02` | MITECO | 26 | aceptada (visible) |
| `tema8-lote02` | MITECO | 9 | aceptada (visible) |
| `tema9` | MITECO | 52 | aceptada (visible) |
| `tema20-lote02` | DOE | 5 | aceptada (visible) |
| `tema24-lote02` | DOE | 40 | aceptada (visible) |
| `tema24-lote02` | EUR-Lex | 2 | aceptada (visible) |
| `tema9` | EUR-Lex | 2 | aceptada (visible) |
| `tema5` | RRI-CPEI | 28 | aceptada (visible) |
| `tema11` | INSST | 13 | pendiente (oculta) |
| `tema17-lote02` | INSST | 203 | pendiente (oculta) |
| `tema18` | INSST | 39 | pendiente (oculta) |
| `tema20-lote02` | INSST | 3 | pendiente (oculta) |
| `tema24-lote02` | INSST | 2 | pendiente (oculta) |
| `tema25-lote03` | INSST | 49 | pendiente (oculta) |
| `tema8-lote02` | INSST | 63 | pendiente (oculta) |
| `tema9` | INSST | 3 | pendiente (oculta) |
| `tema18-lote02` | CEIS | 66 | pendiente (oculta) |
| `tema21` | DGT | 42 | pendiente (oculta) |
| `tema21-lote02` | DGT | 73 | pendiente (oculta) |

## Supuestos prácticos (10 casos, 65 preguntas): procedencia

- **Quién los creó** (git log de `handoff/claude-2026-11-02`, `local/handoff-claude-2026-11-02` = `62b9ae4`):
  `0680bf6` (18/10/2026, 3 casos) y `53bd188` (18/10/2026, 7 casos), autor «Grok Bot» (un agente). Cotejo pregunta a
  pregunta en `a0cf473` y `96bd2dd` (08/11/2026), también «Grok Bot»; informes
  `docs/REVISION_SUPUESTOS_LOTE1_2026-11-08.md` y `..._LOTE2_...`.
- **Revisión humana**: no consta en commits ni en docs una revisión de José ni una autorización expresa para publicar
  esos casos. `docs/PERMISOS_FUENTES.md` (18/10/2026) dice que son «originales» y que el material del CEP y del CPEI se
  usó solo como mapa de tipos de caso; el lote 2 se redactó a partir de la **lista de tipos de ejercicio** del material
  privado de un usuario (`docs/SUPUESTOS_PRACTICOS.md`).
- **Decisión por defecto**: fuera de la vista del alumno **y fuera del artefacto de producción** (`PROCEDENCIA_SUPUESTOS`,
  todo «pendiente»; ver «Qué viaja en el artefacto»). Siguen «revisados» (cotejo) y los ve el build de revisión. Para publicarlos: que José (o quien designe) los revise y se anote.
- Mismo matiz de derechos: el caso del T21 se apoya en el manual DGT-APRAT y el del T32 en la Guía EPI y la NTP 787
  (INSST).

## Qué viaja en el artefacto de producción (15/12/2026, respuesta a la revisión de Codex del 14/12)

Antes del 15/12 los supuestos solo estaban **ocultos en la interfaz**: `loadSupuestos()` importaba el módulo completo y
esos chunks iban en `dist/` y en el precaché de la PWA (el auditor nuevo lo reproduce: con el commit `7295752`
detecta los 10 supuestos). Ahora la build los **quita**:

| Contenido | Cómo se excluye de la build | Dónde se decide (reversible) |
|---|---|---|
| 556 fichas retenidas (INSST, CEIS, DGT) | `scripts/excluir-mazos-pendientes.ts`: sustituye el módulo del mazo por uno sin esas fichas (mazos enteros retenidos, vacíos) | `ESTADO_DERECHOS` en `derechosFuentes.ts` |
| 10 supuestos (65 preguntas) | el mismo plugin recorre el árbol sintáctico de `supuestosData.ts`, `supuestosLote2.ts` y del índice de `supuestosRegistry.ts` y quita cada supuesto no revisado o con procedencia pendiente; los chunks quedan en ~75 bytes | `PROCEDENCIA_SUPUESTOS` en `derechosFuentes.ts` |

- Los archivos de datos **no se tocan**: el plugin transforma el texto en memoria durante `vite build`. `vite dev`, Vitest y
  la build de revisión interna (`VITE_INCLUDE_PENDING_DECKS=true`) siguen viendo todo.
- Quedan en el bundle, sin texto de ficha: los ids retenidos (`derechosFuentes338.ts`, ~35 KB) y los ids de los supuestos en
  `PROCEDENCIA_SUPUESTOS`. Los títulos de los supuestos ya **no** viajan (se quitan del índice).
- **Gate** (`npm run auditar:bundle-pendiente`, ya en el CI de `quality-gate.yml` tras `npm run build`): falla si en cualquier
  archivo de texto de `dist/` (JS, HTML, JSON, CSS, mapas, `sw.js`, manifiesto) aparece (a) una ficha pendiente o retenida
  completa (id + concepto + respuesta) o (b) cualquier texto distintivo (≥ 30 caracteres: título, enunciado del caso y de cada
  pregunta, explicación, pasos) de un supuesto pendiente, tal cual o escapado como cadena JSON. Las opciones de respuesta
  cortas no cuentan porque pueden coincidir con fichas publicadas de la misma fuente. Además lee la lista de precaché de
  `sw.js` y exige que cada archivo listado exista en `dist/` y por tanto haya sido revisado.
- **Guarda de despliegue**: `scripts/check-deploy-env.mjs` (parte de `build:deploy`, el comando de Vercel) aborta si
  `VITE_INCLUDE_PENDING_DECKS=true` llega con `VERCEL_ENV=production`. Esa bandera sigue siendo válida solo en un entorno
  aislado de revisión; si se usa en un Preview, ese Preview queda tan expuesto como su protección de Vercel.
- **E2E de la ruta del alumno** (`e2e/separacion-derechos-360.cjs`, workflow `separacion-derechos.yml`): build + `vite preview`
  + Playwright a 360×740, sin servidor ni Supabase (todo lo externo se aborta). Recorre los 62 mazos visibles con
  «Siguiente» y compara con la regla del alumno: 3.450 fichas, de ellas las 564 candidatas nuevas; ninguna de las 556
  retenidas en pantalla; el menú no ofrece «Casos prácticos» y `#supuestos` no muestra nada; ningún texto retenido ni de
  supuestos en los ~300 archivos descargados, incluidos los 136 del precaché.
- Límites: acredita el cliente compilado local, **no** la disponibilidad real con servidor/sesión, ni los derechos, ni la
  revisión humana de los supuestos o del T17. Los datos siguen en el repositorio público y en su historial.

## T17 (primeros auxilios, NTP 469/1997, 524/1999, 546/2000 y 568/2000): contraste con criterio vigente

Las 203 fichas de `tema17-lote02` citan esas cuatro NTP y **ya quedan ocultas** por ser INSST. Antes de abrirlas, hay
que revisar con criterio sanitario vigente (Guías ERC 2025 de primeros auxilios, [PDF](https://www.erc.edu/media/i2vllpae/gl2025-12-faid-e.pdf);
ILCOR 2025). Sin reescribir nada, estas son las que podrían chocar:

| Ficha | Riesgo | Motivo (resumen propio) |
|---|---|---|
| CPEI-T17-OF-A638C11A, -7D1B6ED8, -8A71911C | Alto | La NTP escalona compresión directa → compresión arterial → torniquete. ERC 2025 desaconseja los puntos de presión y pide torniquete cuanto antes en hemorragia exanguinante de extremidad que no cede con presión directa |
| CPEI-T17-OF-C1D101EA, -DF8B961E, -F452C3D6, -1A1D5616 | Alto | Técnica de compresión arterial (humeral, femoral) y su mantenimiento: ERC 2025 recomienda no usar puntos de presión |
| CPEI-T17-OF-A4A70006 | Alto | Herida torácica abierta tapada con material que no transpire: ERC 2025 pide dejarla al aire o usar apósito no oclusivo/valvulado; el oclusivo puede causar neumotórax a tensión |
| CPEI-T17-OF-18A13C55 | Medio-alto | Shock en posición de Trendelenburg: ERC 2025, decúbito supino y, como medida temporal, elevación pasiva de piernas |
| CPEI-T17-OF-B1F54A3A | Medio | Elevar la extremidad durante la compresión: ya no se recomienda (ERC desde 2015) |
| CPEI-T17-OF-3469C83E | Medio | Aliviar la presión tras 10 min: ERC 2025 pide mantener la presión y poner apósito compresivo |
| CPEI-T17-OF-A3B4E1E3 | Medio | Presenta el torniquete sobre todo por sus daños (necrosis); el criterio actual lo trata como medida salvavidas segura con hora anotada |
| CPEI-T17-OF-AE58FC5A, -6EEACE8A | Bajo-medio | Inmovilización completa en plano duro: ILCOR/ERC desaconsejan el collarín rutinario; restricción del movimiento según protocolo |
| CPEI-T17-OF-9D900C28 | Bajo-medio | Pauta antitetánica (dosis e intervalos) de 2000: contrastar con las recomendaciones vigentes de vacunación de Sanidad |
| CPEI-T17-OF-DA68122A, -653C3E01 | Bajo | Antiséptico y lavado con jabón: el criterio actual prioriza irrigar con agua limpia abundante |

El resto (anatomía, clasificación de quemaduras, regla de los 9, «no romper ampollas», «no reducir fracturas», irrigar
20 min los ojos, etc.) no muestra choque evidente. Revisión final: persona con formación sanitaria.

## Disponibilidad en servidor (`VITE_PRO_DECKS_FROM_SERVER`)

Con esa bandera, los mazos Pro no viajan en el bundle y se piden a `get_recall_deck_cards` (migración 38), que lee
`recall_cards` y solo devuelve filas con `revisado = true`. Hoy esa tabla no tiene las fichas de la #338: **el aumento
local no demuestra disponibilidad en servidor**. Haría falta (cada paso con permiso escrito de José; nada de esto se ha
hecho):

1. Generar **fuera del repo** el SQL de carga (idempotente, con recuentos) de los mazos de la #338, marcando
   `revisado = false` (o no cargando) las fichas retenidas por derechos y los supuestos sin procedencia.
2. Aplicarlo en **staging** (migraciones 38, 53 y 54 aplicadas) y comprobar con una cuenta beta ficticia autorizada
   que cada mazo devuelve exactamente las visibles de este inventario (p. ej. `tema8-lote02` 17, `tema18-lote02` 0).
3. Solo después, producción y activar la bandera en Vercel (Preview y luego Production).

Con la bandera activa, el cliente vuelve a filtrar las retenidas al mostrar (`viewFor`), así que una carga completa
por error no las enseñaría al alumno, pero sí las distribuiría desde el servidor: por eso el paso 1 debe excluirlas.

## Cobertura del temario (BOP 135/2026), medida con `cobertura:temario` de la #337

| | Fichas visibles | Apartados cubiertos / débiles / vacíos (de 245) | Temas sin ningún apartado | Preguntas del test sin cobertura (de 50) |
|---|---:|---|---:|---:|
| main | 2.886 | 110 / 21 / 114 | 6 | 17,16 |
| #338 tal cual | 4.006 | 156 / 23 / 66 | 1 (T19) | 10,80 |
| **#338 por defecto prudente** | **3.450** | **139 / 27 / 79** | **2 (T19, T21)** | **12,60** |

Lo que se pierde frente a la #338 tal cual: T8 (9→4 apartados cubiertos), T11 (5→4), T17 (6→1), T18 (5→4), T21 (4→0),
T25 (6→5).
