# T14 · Vehículos contra incendios y de servicios auxiliares, lote 2: fichas literales del BOE (08/11/2026, rama feat/t14-prioritarios)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)

> **Tema 14.** Vehículos contra incendios y de servicios auxiliares. Normativa de aplicación y terminología general. Clasificación y características de los vehículos contra incendios y salvamentos. Vehículos de servicio del CPEI-Badajoz. Instalaciones propias, equipamiento, herramientas y accesorios de vehículos contra incendios y salvamento. Seguridad y prestaciones. Requisitos comunes en los vehículos contra incendios y de servicios auxiliares.

El mazo `tema14` (24 fichas) cubría el núcleo de los arts. 67-69 y 173 del RGC, la señal V-1 del RGV y tres artículos del RD 159/2021. Este lote añade un mazo nuevo, `tema14-lote02`, con **88 fichas**, todas literales del texto consolidado **vigente** del BOE, sin repetir ninguna respuesta del registro (tampoco del lote 01). El alumno ve el T14 con **112** fichas (24 + 88).

## Fuentes (solo BOE, textos consolidados vigentes)

Descargadas el 08/11/2026 con `scripts/fuente_boe.py` (API de datos abiertos del BOE) en `data/fuentes/<ID>/` (`texto.xml` original, `bloques.json` con la versión vigente de cada bloque, `texto.md` y `meta.json` con URL, fecha de actualización y SHA-256). Las cinco normas están vigentes (`vigencia_agotada = N`) y la copia coincide con la última actualización publicada.

| Norma | Copia en el repo | Última actualización del BOE | Fichas |
| --- | --- | --- | ---: |
| **RD 1428/2003**, Reglamento General de Circulación (con la reforma del RD 518/2026, en vigor desde el 01/10/2026) | `data/fuentes/BOE-A-2003-23514/` | 01/10/2026 (20261001T072122Z) | 33 |
| **RD 818/2009**, Reglamento General de Conductores | `data/fuentes/BOE-A-2009-9481/` | 19/12/2025 (20251219T120350Z) | 21 |
| **RD 2822/1998**, Reglamento General de Vehículos (anexos II, IX y XI) | `data/fuentes/BOE-A-1999-1826/` | 01/10/2026 (20261001T072928Z) | 13 |
| **RDL 6/2015**, texto refundido de la Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial (arts. 27 y disp. final 2.ª; anexo I) | `data/fuentes/BOE-A-2015-11722/` | 01/10/2026 (20261001T071852Z) | 12 |
| **RD 159/2021**, servicios de auxilio en las vías públicas | `data/fuentes/BOE-A-2021-4194/` | 20/12/2025 (20251220T143911Z) | 9 |

Total **88**. Por apartado: régimen y facultades de los vehículos prioritarios 10; comportamiento de los demás usuarios (incluido el carril de emergencia) 9; normas de circulación que afectan a los vehículos de urgencia 8; señales en los vehículos (V-1, V-2, V-3, V-5, V-16, V-23, V-24) 18; servicios de auxilio en vías públicas 10; terminología (vehículo de bomberos, vehículo especial, camión, semirremolque, tara, MMA, masa en carga, arcén…) 12; permiso de conducción (B, C1, C1+E, C, C+E, expedición, implicaciones, vigencia, grupo 2, equivalencias) 21.

## Cotejo

`python3 scripts/verificar-t14-lote02.py --online --json data/verificacion/t14-lote02.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en el bloque citado (`#ancla` del enlace `act.php` del BOE), en su texto **vigente** (NFC y espacios normalizados; sin coincidencia difusa, sin quitar tildes ni cambiar mayúsculas).
- Del bloque se descartan las notas del BOE («Téngase en cuenta… Redacción anterior», «Se modifica…»): una respuesta que solo estuviera en la redacción anterior no cuenta (comprobado con el art. 119, cuya redacción anterior sí recoge a los taxistas).
- `texto.xml` debe tener el SHA-256 de `meta.json`, y ninguna respuesta puede repetir la de otra ficha del registro (`src/data/*Recall.ts`).
- `--online`: cada norma sigue vigente, sin actualizaciones posteriores a la copia, y el texto consolidado publicado hoy es idéntico (SHA-256) a `texto.xml`.

Resultado: **88 de 88** literales, **0** respuestas repetidas, 5 de 5 normas vigentes e idénticas a la publicada. Se leyó además cada ficha frente a su párrafo: ninguna pregunta contiene la respuesta.

Notas de lectura:

- **RD 518/2026** (en vigor el 01/10/2026): las fichas del carril de emergencia (art. 32), del art. 69 (detención ante un vehículo de policía con luz roja), del art. 88 (1,5 m y 20 km/h al rebasar un vehículo inmovilizado), del cinturón (art. 119.2), de los peatones (arts. 122.5 y 125.2) y del arcén (art. 36.4) usan ya la redacción nueva. La ficha del lote 01 del art. 69 («apartándose normalmente a su derecha…») sigue siendo literal en el texto vigente.
- **Autorización de luces y acústicas especiales**: el RGC (art. 67.3) exige autorización de la Jefatura Provincial de Tráfico para instalarlas; el RGV dice que las acústicas deben estar autorizadas por el órgano competente en materia de industria (art. 11.7, ficha del lote 01) y que la señal V-1 no requiere autorización administrativa (anexo XI, ficha del lote 01). Cada ficha atribuye el texto a su norma; no se mezclan.
- **BTP**: el permiso BTP ya no existe en el texto vigente del Reglamento General de Conductores (suprimido por el RD 1055/2015, BOE-A-2015-12572). No hay ficha.
- **CAP**: el art. 4.3 del Reglamento General de Conductores remite todavía al RD 1032/2007, sustituido por el RD 284/2021. No se hace ficha de esa remisión para no dar por vigente una norma derogada; sí de la excepción de edad (18 años con CAP de cualificación inicial ordinaria), que no depende del número del RD.
- El art. 4.2 del Reglamento General de Conductores es una tabla: las fichas de cada clase toman la celda «vehículos que autoriza» completa; la edad (18 para C1, 21 para C y C + E) está en la celda contigua y solo se usa en la pregunta de la excepción.
- La ficha del V-16 copia «garantizado su máxima visibilidad» tal como está en el BOE.

## Lo que queda sin cubrir del epígrafe

- **Clasificación y características de los vehículos contra incendios** (BUL, BRP, BRL, BNP, AEA, UMJ…): la norma de referencia es la UNE-EN 1846-1/2/3, de pago; no hay texto oficial abierto.
- **Vehículos de servicio del CPEI-Badajoz**, instalaciones, equipamiento, herramientas y accesorios: sin relación oficial publicada (el T40 cubre el PT01 de conducción del CPEI).
- **Tiempos de conducción y tacógrafo** (Reglamento (CE) 561/2006 y sus exenciones para vehículos de bomberos), **ITV** (RD 920/2017), **CAP** (RD 284/2021 y su exención para los servicios de bomberos) y aptitudes psicofísicas del grupo 2 (anexo IV del RGCond): fuentes oficiales y ya aceptadas (BOE, EUR-Lex), candidatas a un lote 3.
- Señales del anexo XI que no afectan al servicio (V-4, V-7 a V-15, V-17 a V-22) y tablas de masas y dimensiones del anexo IX del RGV (se publican como tablas sin estructura).

## Decisiones para José

Ninguna obligatoria: todas las fuentes son del BOE, ya aceptadas. Solo dos avisos:

1. La discrepancia de autorización de luces/acústicas (Tráfico en el RGC, Industria en el RGV, sin autorización para la V-1) es del propio BOE; si José prefiere dejar solo una versión para el examen, se oculta 1 ficha.
2. Si quiere el lote 3 (tacógrafo/tiempos de conducción, CAP, ITV), basta con decirlo: no necesita fuentes nuevas.

## Resultado

- `tema14-lote02` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema14/fichas_tema14_lote02.py` → `data/tema14/tema14_lote02_fichas.json` y `src/data/tema14Lote02Recall.ts`; fuentes nuevas en `data/fuentes/` (5 normas consolidadas del BOE).
- Verificación: `scripts/verificar-t14-lote02.py` + `data/verificacion/t14-lote02.json`; test nuevo `src/data/tema14Lote02Recall.test.ts` (módulo = JSON = registro, citas al bloque del BOE, informe 88/88 sin repetidas con los SHA-256, reparto por fuente, sin repetir el lote 01, mazo revisado con su informe, T14 visible 112).
- Totales: registro 3.955 → **4.043** fichas; visibles para el alumno **3.715 → 3.803**; pestaña T14 24 → **112**.
- Sin cambios en el algoritmo de repaso ni en `www/index.html`.
