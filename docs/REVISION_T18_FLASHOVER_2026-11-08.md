# T18 · lote 2: flashover, backdraft, explosión de humo e inflamabilidad (08/11/2026, rama feat/t18-flashover)

## Epígrafe (anexo I de las bases, BOP de Badajoz nº 135, 17/07/2026; data/temario/cpei-badajoz-2026-anexo1.md)

El Tema 18 trata el inicio, desarrollo y propagación de un incendio en el interior de edificaciones. El mazo `tema18`
(87 fichas, CTE DB SI y Enciclopedia OIT) no cubría los fenómenos de rápido desarrollo: las fuentes oficiales aceptadas
solo los nombran (RD 907/2013) o usan términos que chocan con el T8 y la NTP 132 (Enciclopedia OIT, cap. 95). Ver
/workspace/NOTA_FLASHOVER_BACKDRAFT_2026-11-08.md (fuera del repo).

El 08/11/2026 José pidió expresamente usar los manuales públicos del CEIS Guadalajara (y CONBE si hiciera falta) para
flashover, backdraft y límites de inflamabilidad. Este lote añade el mazo `tema18-lote02`, **revisado**, con **66 fichas
literales** (preguntas de redacción propia; respuestas de una frase o fragmento, literales y seguidas en la página citada).
No hizo falta CONBE. T18: 87 → 153 visibles. Total visible: 3.568 → **3.634**.

## Fuente

| Fuente | En el repo | Versión comprobada (08/11/2026) | Fichas |
| --- | --- | --- | ---: |
| CEIS Guadalajara y Grupo Tragsa, **Manual de incendios** (Manual 1), parte 3 «Incendios de interior. Ventilación de incendios», v6 | `data/fuentes/CEIS-M1-P3/` (meta.json + paginas.json, sin PDF) | PDF de 13/10/2015 (Last-Modified 11/11/2015), 92 págs., 15.250.007 bytes, SHA-256 `db435ea21ee5398721ff514e7cd0351495a08d30514778739726336ddee9857e`, idéntico al publicado | 58 |
| Ídem, parte 1 «Teoría del fuego», v6 | `data/fuentes/CEIS-M1-P1/` (meta.json + paginas.json, sin PDF) | PDF de 13/10/2015 (Last-Modified 11/11/2015), 43 págs., 4.439.014 bytes, SHA-256 `4b23cf11c591a375612141231f55c3181289285716cec6496b29be6c07fe0679`, idéntico al publicado | 8 |

- Índice oficial: https://www.ceisguadalajara.es/documentacion/domcumentacion-2/ (enlaza los PDF alojados en `ceis.antiun.net`).
- **Licencia: CC BY-NC-SA 4.0** (pie de cada página y aviso de https://www.ceisguadalajara.es/documentacion/): reconocimiento
  (Grupo Tragsa y CEIS Guadalajara), **no comercial** (ni la obra original ni sus derivadas) y compartir igual; las imágenes
  no se pueden distribuir ni modificar sin autorización de sus autores. Por eso el repo no guarda los PDF: guarda la URL, el
  SHA-256 y el texto (pdftotext) de las 17 páginas citadas. Las fichas, como obra derivada, quedan bajo CC BY-NC-SA 4.0
  (consta en el JSON del mazo y en cada `fuente`).
- `recallAudit.ts`: se añaden `ceisguadalajara.es` y `ceis.antiun.net` a los dominios admitidos (consorcio público y el
  alojamiento de sus PDF enlazado desde su web).
- Las definiciones de flashover, backdraft e ILC del manual citan la **NFPA 921 (2008)**, apdos. 3.3.78, 3.3.14 y 3.3.79;
  la pregunta lo indica.

Fichas por página (pág. del PDF → pág. impresa): parte 3: 5→87 (4), 6→88 (4), 7→89 (2), 8→90 (2), 9→91 (2), 10→92 (13),
11→93 (4), 12→94 (5), 13→95 (17), 17→99 (1), 18→100 (1), 37→119 (1), 39→121 (1), 74→156 (1); parte 1: 20→36 (6),
21→37 (1), 32→48 (1).

Por apartado: inicio, desarrollo y propagación 7; ILC/ILV 3; flashover y rollover 16; infraventilado y flashover inducido
por la ventilación 7; backdraft 14; explosión de humo 5; inflamabilidad de los gases de incendio 6; límites y rango de
inflamabilidad 8 (LII, LSI, rango, dilución, llamas como fuente de ignición dentro del margen de inflamabilidad).

## Coherencia con otros temas

- **T8 (deflagración)**: el INSST (Tema 33) llama deflagración a la reacción cuyo frente de llamas va a más de 1 m/s. El
  CEIS define backdraft y explosión de humo como «una deflagración»: es coherente (son deflagraciones); no se llama
  deflagración al flashover, que el CEIS define como fase transitoria.
- **NTP 132 (flashback / retroceso de llama)**: el CEIS no usa «retroceso de llama» para ningún fenómeno de interior.
- **Rollover / flashover**: el manual distingue inflamación puntual del colchón (rollover) y generalizada (flashover), pág. 88.
- Ninguna respuesta repite otra del registro.

## Excluido a propósito (datos no fiables o sin condiciones)

- **Tabla 3 «Rangos de inflamabilidad»** (parte 1, pág. 36): da LII/LSI de 16 sustancias **sin unidades ni condiciones de
  medida** (temperatura, presión, oxidante) y con un **LII del CO de 15,5** que contradice el **12 %** que da el propio
  manual en la parte 3 (pág. 95). Regla de José: ningún LII/LSI sin sustancia, unidades, condiciones y fuente, y nada por
  bueno solo por estar copiado. No se usa ninguna cifra de esa tabla.
- **Cifras del CO** (LII 12 %, temperatura de ignición 609 ºC, «rara vez sobrepasa el 5 %»): sin condiciones de medida y
  con la incoherencia anterior. Se conserva solo la idea (es un error asociar el backdraft al CO).
- **«A 500 ºC la energía radiada es 64 veces mayor que a temperatura ambiente»** (pág. 88): con la Ley de Stefan-Boltzmann
  sale ×48 respecto a 20 ºC (en esa misma página el manual toma aire a 20 ºC como referencia) y ×64 solo respecto a 0 ºC.
- **Punto ideal de combustión y punto estequiométrico** (parte 1, pág. 36): definiciones imprecisas («punto en el que se
  genera una explosión»).
- **Tabla 4 de temperaturas de inflamación y autoinflamación** (parte 1): sin condiciones; no es del T18.
- Erratas del original que se citan tal cual en las respuestas: «un etapa de flashover» (pág. 93) y «por de la falta de
  oxígeno» (pág. 94).

## Sin cubrir

- **Frothover y slop-over**: no aparecen en el Manual 1 (búsqueda en las partes 1, 3 y 5). El boilover ya está en
  `tema25-lote03` (ITC MIE APQ-1) y la parte 5 del CEIS lo repite (pág. 216); no se duplica.
- Valores numéricos de LII/LSI por sustancia: haría falta una fuente con condiciones de medida (p. ej. fichas
  internacionales de seguridad química del INSST) en un lote aparte.
- Técnicas de ventilación (VPP, VPN), lectura del incendio y técnicas de aplicación de agua de la parte 3: material
  abundante para un lote 3.

## Cotejo

`python3 scripts/verificar-t18-lote02.py --online --json data/verificacion/t18-lote02.json`: **66 de 66** literales en la
página citada, **0** respuestas repetidas; los dos PDF publicados son idénticos (SHA-256) y el texto de cada página citada
coincide con `paginas.json`. Test: `src/data/tema18Lote02Recall.test.ts`.
