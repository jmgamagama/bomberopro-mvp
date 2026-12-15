# T17 · Socorrismo, lote 2: primeros auxilios con cuatro NTP del INSST (08/11/2026, rama feat/t17-primeros-auxilios)

## Por qué este tema

Con el contador por tema del registro (nueve mazos de T14 a T40 ya ampliados el 08/11/2026), el tema visible con menos fichas era el **T17 (14 fichas, solo el RD 365/2009 de desfibriladores)**, y su informe de calidad (`data/tema17/tema17_calidad.md`) dejaba **pendiente** casi todo el epígrafe: «sin fuente de administración oficial accesible». El INSST, aceptado por José como fuente oficial (todas sus NTP y documentos), publica cuatro NTP de primeros auxilios que cubren heridas, hemorragias, quemaduras, fracturas y luxaciones.

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026)

> **Tema 17.** Socorrismo: Definición. Normas generales de actuación ante un accidente. Anatomía y fisiología humana: Sistemas respiratorios, cardiocirculatorio y locomotor. Soporte vital básico. Atención inicial. Reanimación cardio pulmonar. Heridas y hemorragias: clasificación y comportamiento. Quemaduras: clasificación, manejo y complicaciones. Fracturas y luxaciones: clasificación, manejo. Traumatismo craneal, traumatismo de columna, politraumatizado. Atención inicial ante emergencias neurológicas, psiquiátricas-gestacionales y cuidados al neonato.

El mazo `tema17` (14 fichas) cubre el RD 365/2009. Este lote añade `tema17-lote02` con **203 fichas literales**, sin repetir ninguna respuesta del registro. El alumno ve el T17 con **217** fichas (14 + 203).

## Fuentes (INSST, PDF oficiales)

Descargados el 08/11/2026 de insst.es; copia en `data/fuentes/INSST-NTP<n>/` con `meta.json` (URL, URL de descarga, SHA-256) y página citada por ficha (`#page=N`).

| NTP | Título | Año | Copia en el repo | Fichas |
| --- | --- | --- | --- | ---: |
| 524 | Primeros auxilios: quemaduras | 1999 | `data/fuentes/INSST-NTP524/` | 59 |
| 469 | Primeros auxilios: hemorragias y shock | 1997 | `data/fuentes/INSST-NTP469/` | 61 |
| 546 | Primeros auxilios: fracturas, luxaciones y esguinces | 2000 | `data/fuentes/INSST-NTP546/` | 48 |
| 568 | Primeros auxilios: contusiones y heridas | 2000 | `data/fuentes/INSST-NTP568/` | 35 |

Total **203**. Por apartado: quemaduras (concepto, piel, profundidad, regla de los 9, gravedad, norma general, qué no hacer, fuego, químicas y eléctricas), hemorragias (circulatorio, concepto y clasificación, exteriorizadas, compresión directa, arterial y torniquete, internas), shock (tipos, signos, actuación), aparato osteomuscular, fracturas (signos, inmovilización), traumatismo craneal y de columna, luxaciones y esguinces, contusiones y heridas (leves, graves, abdomen y tórax; tétanos).

## Cotejo

`python3 scripts/verificar-t17-lote02.py --online --json data/verificacion/t17-lote02.json` (solo lectura salvo el informe):

- Cada respuesta debe estar **entera y seguida** en la página citada del PDF (`pdftotext`; fichas que abarcan dos páginas, «págs. A-B», con las dos unidas). Normalización: NFC, espacios, ligaduras y guion blando; los símbolos de viñeta «●» del PDF se descartan (son marcas de lista). Sin coincidencia difusa, sin quitar tildes ni cambiar mayúsculas.
- Cada PDF debe tener el SHA-256 de `meta.json`; ninguna respuesta puede repetir la de otra ficha del registro (`src/data/*Recall.ts`). Comprobado que una alteración de una cifra («10 minutos» por «15 minutos») hace fallar el cotejo.
- `--online`: los cuatro PDF publicados hoy son idénticos (SHA-256) a las copias.

Resultado: **203 de 203** literales, **0** respuestas repetidas, 4 de 4 PDF idénticos a los publicados.

Notas de lectura:

- Se evitaron los tramos donde la extracción del PDF parte palabras («sangra do», «llama da», «de más», «sangran te») y la cita «2030 minutos» (el guion se pierde en la extracción); la ficha de la ducha química usa el párrafo de la NTP que no lo contiene.
- Las fichas de listas copian los elementos seguidos en el orden de la NTP (por ejemplo los factores de gravedad de una herida).
- Las preguntas dicen siempre «Según la NTP nn del INSST»: son **guías de buenas prácticas, no obligatorias**, de 1997 a 2000, y no se presentan como norma. Dentro de cada ficha consta la fecha de la NTP.
- El cuadro 1 de la NTP 469 (arterias/venas) se extrae por filas: las fichas de presión («a mucha presión» frente a «con poca presión») son literales; la atribución arteria/vena sigue el propio cuadro y es coherente con el texto.

## Fuera del lote (decisión previa)

- **RCP y soporte vital básico**: fuera del plan Pro. No hay ficha de la NTP 247 ni de los pasos de SVB que citan las NTP 524 y 469 (solo se mantiene la referencia «ver NTP nº 247.89» dentro del literal de la introducción de la NTP 469).
- **Guías ERC y manuales de Cruz Roja**: no aceptados como fuente.
- Párrafos de las NTP que se dejaron fuera por ser claramente anticuados o dudosos: el taponamiento nasal con gasa mojada en agua oxigenada (NTP 469) y los algoritmos gráficos.

## Lo que queda sin cubrir del epígrafe

- **Anatomía y fisiología del sistema respiratorio**, **soporte vital básico**, **atención inicial** y **RCP** (RCP fuera de Pro; sin NTP aceptada para el resto de la anatomía respiratoria).
- **Politraumatizado**, **emergencias neurológicas, psiquiátricas-gestacionales y cuidados al neonato**: no hay NTP del INSST ni otra fuente aceptada.
- **Complicaciones de las quemaduras** más allá de las que cita la NTP 524 (quemaduras respiratorias e intoxicación por gases, sí cubiertas).
- El Decreto 16/2019 de Extremadura (DEA): modificado por el Decreto-ley 3/2021 y sin texto consolidado oficial (ya anotado en el informe del lote 01).

## Decisiones para José

1. **Vigencia clínica de las NTP**: son de 1997 a 2000. Hay prácticas que han cambiado: el torniquete se describe como último recurso tras la compresión directa y arterial (NTP 469); la NTP 568 recomienda povidona yodada y profilaxis antitetánica según dosis y años; la NTP 524 fija el enfriamiento en 20-30 minutos. Las fichas dicen «Según la NTP…» y el temario del examen del CPEI no se sabe si sigue estas guías u otras (ERC, Cruz Roja). Si José prefiere ocultar las 8 fichas del torniquete y las 3 del tétanos hasta contrastarlas con una fuente aceptada, se hace con un cambio de visibilidad.
2. **Aceptar o no las guías ERC / el manual de Cruz Roja** (el INSST ya cubre heridas, quemaduras, hemorragias y fracturas, pero no el politraumatizado, las emergencias neurológicas ni el neonato).

## Resultado

- `tema17-lote02` registrado (`src/data/recallRegistry.ts`) y **revisado** (`recallReview.ts`, `recallReviewMotivos.ts`).
- Datos: `data/tema17/fichas_tema17_lote02.py` → `data/tema17/tema17_lote02_fichas.json` y `src/data/tema17Lote02Recall.ts`; fuentes nuevas en `data/fuentes/` (4 PDF del INSST).
- Verificación: `scripts/verificar-t17-lote02.py` + `data/verificacion/t17-lote02.json`; test nuevo `src/data/tema17Lote02Recall.test.ts` (módulo = JSON = registro, citas a la página del PDF, informe 203/203 sin repetidas con SHA-256, reparto por fuente, sin RCP, sin repetir el lote 01, mazo revisado con su informe, T17 visible 217).
- Totales: registro 4.043 → **4.246** fichas; visibles para el alumno **3.803 → 4.006**; pestaña T17 14 → **217**.
- Sin cambios en el algoritmo de repaso ni en `www/index.html`.
