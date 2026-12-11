# T18 · Incendios estructurales: mazo nuevo con fuentes oficiales (02/11/2026, rama feat/t18-estructurales)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

> **Tema 18.** Incendios estructurales. Inicio, desarrollo y propagacion de un incendio. Riesgos para las personas y
> riesgos para las edificaciones debido a incendios en el interior de edificaciones. Incendios en vivienda, edificios de
> gran altura, aparcamientos subterraneos. Estrategia, tactica y operativa en la extincion de incendios estructurales.
> Precauciones y medidas a adoptar como criterios generales en la extincion y ventilacion de incendios. La ventilacion de
> humos y gases. Tecnicas de ventilacion.

Hasta hoy el T18 salía «En preparación»: no tenía fichas porque su contenido técnico solo estaba en manuales (CPEI, CCOO,
CEIS Guadalajara) sin permiso por escrito guardado. Con el criterio delegado por José (fuentes aceptadas: BOE, DOE, BOP,
INSST —todas sus NTP y documentos—, CTE de codigotecnico.org, UIT, INSARAG, EUR-Lex y MITECO), Academia abre el tema
con un mazo nuevo, `tema18`, de **87 fichas**, todas literales y **sin ningún manual**.

## Fuentes (las dos vigentes el 02/11/2026)

| Fuente | Copia | Versión comprobada | Qué se usa |
| --- | --- | --- | --- |
| CTE, **DB SI «Seguridad en caso de incendio»** (Ministerio de Vivienda y Agenda Urbana) | `data/fuentes/CTE-DBSI/DBSI.pdf` | PDF enlazado hoy como DB-SI vigente en https://www.codigotecnico.org/DocumentosCTE/SeguridadEnCasoDeIncendio.html: portada «4 marzo 2025», modificado por última vez por el **RD 164/2025** (BOE 10/04/2025; obligatorio desde el 10/11/2025), creado el 05/05/2025, 92 págs., **SHA-256 `0a2e78cd62471d9cc5cfe2efbc6aa39fdbad73c124aea7b039f9de96c141e105`** (el mismo PDF ya usado en `tema27-lote02` y `tema32`). Vigencia: la versión anterior del portal es DBSI_20191220; el consolidado del RD 314/2006 en el BOE (BOE-A-2006-5515) no tiene actualizaciones posteriores (API: vigente, `fecha_actualizacion` 20251218T213452Z = copia del repo); el proyecto de RD de modificación del CTE (audiencia del 07/11 al 09/12/2025, que también toca el DB SI) **no se ha publicado en el BOE** (respuesta del Gobierno de 26/03/2026: «se apruebe y publique durante el presente año 2026»; portal del CTE sin novedad del DB SI hasta su última noticia, 30/09/2026) | SI 1 (apdos. 1-3: sectores, aparcamientos, espacios ocultos, pasos de instalaciones), SI 2 (fachadas, cámaras ventiladas y cubiertas), SI 3 apdo. 8 (control del humo de incendio) y anejo SI A (altura de evacuación, aparcamiento abierto, ascensor de emergencia, atrio, escaleras protegidas y su ventilación, espacio exterior seguro, fuego totalmente desarrollado y localizado, pasillo protegido, sector de incendio, presión diferencial, tiempo equivalente, ventilación natural y forzada, vestíbulo de independencia) |
| INSST, *Enciclopedia de Salud y Seguridad en el Trabajo* (OIT), Tomo II, **Capítulo 41 «Incendios»** | `data/fuentes/INSST-OIT-CAP41/capitulo41-incendios.pdf` (ya en el repo desde feat/t11-espuma) | PDF de insst.es, **SHA-256 `5c847211ddb87c8a27e28321b53dadd3b8261196205ed5b2c786e153b974bebd`**, idéntico hoy al publicado; es la única edición | págs. 41.3 (incendio en recinto cerrado, «fenómeno de descarga»), 41.6 (falta de oxígeno, combustión sin llama, «reavivamiento»), 41.7 (explosión en edificios), 41.20-41.22 (compartimentación, integridad estructural, acabado interior, propagación del humo, tiro natural, efecto pistón, HVAC, evacuación, ascensores en edificios altos), 41.23 (alarma en edificios de gran altura, control de humos, primera medida) y 41.27 (evacuaciones y rescates masivos) |

Revisadas y **no usadas**:

- **DB SI, SI 4, SI 5 y SI 6** y las definiciones de carga de fuego, curva normalizada, reacción y resistencia al fuego del
  anejo SI A: ya las cubren `tema27-lote02` (SI 6) y `tema32` (SI 4 y SI 5); no se duplican (ninguna respuesta del mazo
  coincide con otra del registro).
- **Tablas del DB SI con columnas** (tabla 1.2, tabla 2.1/2.2, tabla 5.1, distancias de fachada y de cubierta-fachada):
  `pdftotext` las devuelve por columnas sueltas, sin texto seguido que se pueda cotejar al literal; no se hicieron fichas.
- **Documentos de apoyo DA DB-SI/1 a 4**: tratan productos de construcción, puertas y salida de edificio; nada del epígrafe
  que no esté ya en el DB SI.
- **RSCIEI (RD 164/2025)**: su anexo II regula la evacuación de humos en establecimientos industriales (T19 y T34); no se usa.
- Se descartaron manuales (CPEI, CCOO, CEIS Guadalajara) y webs comerciales (sin permiso, docs/PERMISOS_FUENTES.md).

## Cotejo

`python3 scripts/verificar-t18-estructurales.py --online --json data/verificacion/t18-estructurales.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en el texto de la página citada del PDF (`#page=N` del DB SI, `#pNN`
  del capítulo 41; `pdftotext`, espacios normalizados). Sin coincidencia difusa ni quitar tildes.
- `--online`: los dos PDF publicados son idénticos byte a byte a las copias; el portal del CTE sigue enlazando
  `DBSI.pdf` con las modificaciones del RD 164/2025; el consolidado del RD 314/2006 en el BOE sigue vigente y sin
  actualizaciones posteriores a la copia.

Resultado: **87 de 87** literales (CTE DB SI 48, INSST/Enciclopedia OIT 39). Además se leyó cada ficha frente a su
párrafo y se comprobó la numeración de los apartados con `pdftotext -layout`.

Notas de lectura:

- SI 1, 3.2 a): el PDF escribe «EI t (i↔o)» con un símbolo de uso privado que `pdftotext` no extrae como «↔»; la respuesta
  se corta antes («…al menos igual a la del elemento atravesado»), que es literal y seguido.
- Enciclopedia OIT, pág. 41.6: la traducción española dice «puede producirse un fuerte reavivamiento del incendio conocido.»
  (se perdió el nombre del fenómeno, *backdraft*); la respuesta se corta en «…reavivamiento del incendio». La OIT llama
  «fenómeno de descarga» a lo que se conoce como *flashover* (pág. 41.3 y 41.20); las fichas no usan esos términos
  ingleses porque no están en la fuente.
- SI 1, 1.4 conserva la llamada «(*)» de «puertas E 30 (*)» por ser cita literal (remite a la UNE-EN 81-58).
- Las fichas de fachadas (SI 2, 1.4 y 1.5) reproducen la lista literal con sus guiones («D-s3,d0 … ; - C-s3,d0 …»).

## Fichas ocultas

**Ninguna**: el mazo se crea solo con fichas literales; no se generó ninguna ficha que no se pudiera cotejar.

## Lo que falta del epígrafe

- **Estrategia, táctica y operativa** propias de la intervención de bomberos (fases de la intervención, ataque ofensivo y
  defensivo, instalaciones de mangueras, búsqueda y rescate): las fuentes aceptadas solo dan criterios generales
  (prioridad de la evacuación, primera medida, evacuaciones masivas). No hay texto en BOE, INSST ni CTE.
- **Técnicas de ventilación operativa** (ventilación por presión positiva, ventilación natural táctica, antiventilación):
  solo se cubre la ventilación de humos del edificio (control de humo del DB SI, escaleras y pasillos protegidos,
  presurización y mecanismos de control de la OIT).
- **Flashover, backdraft y fases del incendio** (crecimiento, totalmente desarrollado, declive) con esos nombres: solo
  «fenómeno de descarga», «reavivamiento» y las definiciones de fuego localizado y totalmente desarrollado del DB SI.
- Riesgos propios de **edificios de gran altura** y **aparcamientos subterráneos** solo en lo que dicen el DB SI (ascensor
  de emergencia, altura de evacuación, control de humo y compartimentación de aparcamientos) y la OIT (ascensores, tiro natural).

## Resultado

- `tema18` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema18/fichas_tema18.py` → `data/tema18/tema18_fichas.json` y `src/data/tema18Recall.ts`; fuente nueva
  `data/fuentes/CTE-DBSI` (PDF y `meta.json`).
- Test nuevo: `src/data/tema18Recall.test.ts` (módulo = JSON, citas oficiales con página, informe 87/87 con los SHA-256,
  48 + 39 por fuente, T18 fuera de «En preparación»; quedan T5 y T19).
- Los tests que usaban `tema18` como ejemplo de tema sin mazo pasan a usar `tema19` (excluido, sin mazo); el registro sigue
  exigiendo que no haya ningún mazo del T19 y que el del T18 no venga de manuales.
- T18 deja de salir «En preparación»: quedan **T5 y T19 (excluido)**.
- Total visible para el alumno: **3.209 → 3.296**.
