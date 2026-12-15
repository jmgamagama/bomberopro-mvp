# Permisos de uso de fuentes no normativas

> **Decisión de JM (23/10/2026):** BomberoPro tiene permiso para usar como fuente los manuales y documentos de
> estudio (manual del CPEI, libros de CCOO y manuales del CEIS Guadalajara). Los temas 15, 18 y 19 dejan de
> estar excluidos y sus preguntas publicadas se mantienen. Reglas al usarlos:
> - Redacción propia: no copiar párrafos ni imágenes; las preguntas y explicaciones se escriben de nuevo.
> - Cita precisa en cada pregunta: manual, edición y página o apartado.
> - Pendiente: guardar junto a este documento la autorización por escrito (o el correo que la confirme), sobre
>   todo para los manuales del CEIS Guadalajara (CC BY-NC-SA, no comercial) si la app tiene plan de pago.
>
> **Decisión de JM (10/11/2026):** los manuales CONBÉ (incl. MF0402) son públicos y pueden ser fuente de datos y
> conceptos. Las preguntas y explicaciones deben ser **originales de BomberoPro**: redacción propia, sin copiar
> párrafos, tablas ni imágenes, y con cita precisa (manual, edición y apartado o página) en cada ficha. Al no ser
> norma oficial, cada dato técnico se etiqueta como «material técnico» y se contrasta con la norma vigente cuando
> exista.
>
> **Decisión de JM (11/12/2026): se aceptan el INSST y el material del CEIS Guadalajara.** Se le preguntó por las
> dos fuentes que frenaban la integración de las fichas revisadas del handoff del 08/11/2026 (rama
> `grok/integrar-fichas-handoff-2026-12`) y respondió «Acepta el INSST y también el material de Guadalajara».
>
> - **INSST** (Notas Técnicas de Prevención, temario de Titulados Superiores, Enciclopedia OIT publicada por el INSST,
>   guías técnicas y el documento de la CNSST que publica el INSST). Regla: cada ficha cita el documento concreto
>   (identificador `INSST-…`, página, SHA-256 del PDF y URL de insst.es), nunca «el INSST» en general. Comprobado el
>   11/12/2026 en los mazos integrados: 383 fichas citan el INSST y las 383 llevan documento y página. El aviso de las NTP
>   («se autoriza su reproducción sin ánimo de lucro citando la fuente») no cubre de forma expresa un plan de pago: JM
>   lo acepta así.
> - **CEIS Guadalajara** (Manual de incendios v6, 2015, partes 1 y 3; Grupo Tragsa y CEIS Guadalajara): mazo
>   `tema18-lote02`, 66 fichas. **La licencia es CC BY-NC-SA 4.0: no permite uso comercial** y obliga a compartir las
>   obras derivadas con la misma licencia. BomberoPro tiene plan Pro de pago y este mazo es Pro, así que ese uso no
>   está cubierto por la licencia. **Es una decisión del propietario, bajo su responsabilidad**: no se ha guardado
>   ninguna autorización escrita del CEIS (manualesbb@ceisguadalajara.es) y nadie ha contactado con ellos. Cada ficha
>   lleva autoría y licencia; las respuestas son fragmentos literales y breves del manual y las preguntas, de redacción
>   propia (esto se aparta de la regla de «redacción propia» del 23/10/2026 para las respuestas; JM acepta el lote tal
>   cual). No se usa ninguna imagen. Si el CEIS lo pidiera o JM cambiara de criterio, basta con quitar
>   `tema18-lote02` de `MAZOS_REVISADOS` (src/data/recallReview.ts) y de `REVIEWED_DECKS` (recallReviewMotivos.ts)
>   para ocultarlo.
> - **Otras fuentes del mismo handoff que NO dependen de esta decisión** (se integran con el criterio de fuentes que
>   JM delegó en Academia el 02/11/2026; ver los docs/REVISION_* de cada una): manual de la DGT-APRAT de 2019 (T21,
>   115 fichas), ADR 2025 del BOE (T25), texto único del RRI de 2012 (T5, con aviso de la modificación de 2022),
>   CTE DB SI, MITECO, DOE, EUR-Lex y BOE. Quedan señaladas para que JM las confirme al revisar la PR.
>
> **Propuesta de separación reversible (14/12/2026, PR #338, a la espera de José y de Codex):** mientras no haya
> permiso escrito, las fichas de la #338 de INSST (375), CEIS Guadalajara (66) y DGT-APRAT (115) no se muestran al
> alumno ni viajan en el bundle de producción (`src/data/derechosFuentes.ts`); tampoco los 10 supuestos, por falta de
> revisión humana acreditada. Visible por defecto: 3.450 fichas. No se borra ni se mueve nada; se activa cambiando el
> estado de la familia. Inventario, licencias y qué falta: `docs/INVENTARIO_DERECHOS_FUENTES_338.md`.
>
> Lo que sigue es el análisis anterior (11/10/2026), que se conserva como histórico.

Fecha: 11/10/2026. Rama `feat/temas-fase2-oficial`.

## Temas excluidos

| Tema (BOP Badajoz nº 135, 17/07/2026) | Epígrafe | Estado |
| --- | --- | --- |
| 15 | Material específico de rescate | Manuales excluidos. Desde el 17/10/2026 hay un mazo `tema15` (pendiente de revisión) hecho solo con fuentes oficiales gratuitas; ver abajo |
| 18 | Incendios estructurales | Excluido: sin fichas |
| 19 | Incendios industriales | Sin fichas, pero **incluido** desde el 18/11/2026 (decisión de JM: deben estar todos los temas; issue #318). El CEP 38 (instalaciones urbanas eléctricas), que se había marcado como T19, no corresponde a este epígrafe; se cargó en el tema 28 (ver abajo) |

## Motivo

Estos tres temas no se pueden sacar de una norma publicada en el BOE o el DOE: su contenido técnico está en
manuales de formación. Las fichas antiguas (BASE_MIRA) venían de esos manuales, sobre todo del manual del CPEI
(en el tema 18, el «manual CPEI de incendios interiores», sin URL ni copia localizada), de libros de CCOO y de los
manuales del CEIS Guadalajara. No tenemos permiso de uso de ninguno de ellos para esta app, así que, por decisión de
producto, los temas quedan fuera. No se han descargado esos manuales ni se han generado fichas a partir de ellos.

- **Manual del CPEI de Badajoz**: sin licencia pública conocida. Hace falta autorización expresa.
- **Libros de CCOO**: obra protegida (temarios distribuidos mediante convenios de CCOO con editoriales). Hace falta
  autorización del titular de los derechos. Hay que confirmar con CCOO qué editorial o entidad es la titular de los
  libros concretos.
- **Manuales del CEIS Guadalajara**: licencia Creative Commons BY-NC-SA 4.0 (reconocimiento, no comercial,
  compartir igual). Si la app tiene un plan de pago (plan Pro), el uso «no comercial» no está garantizado. Además,
  el aviso de los manuales dice que sus imágenes no se pueden distribuir ni modificar sin autorización previa de
  sus autores. Hace falta autorización expresa para el uso comercial o confirmar por escrito que el uso propuesto
  es aceptable.

## A quién pedir permiso (datos de contacto públicos)

Datos consultados en la web el 11/10/2026. No se ha enviado ninguna solicitud.

### CPEI de la Diputación de Badajoz (Consorcio para la Prevención y Extinción de Incendios)

- Dirección: Carretera de Cáceres, s/n, 06007 Badajoz (06071 en la web de la Diputación).
- Teléfono: 924 212 330 (el portal de transparencia da también el 924 212 325). Fax: 924 273 945.
- Correo electrónico: cpei@dip-badajoz.es
- Fuentes: https://www.dip-badajoz.es/diputacion/delegaciones/cpei/ ·
  https://transparencia.dip-badajoz.es/transparencia-institucional/organizacion/entes-dependientes/consorcio-de-prevencion-y-extincion-de-incendios/
- Sede de la Diputación: c/ Felipe Checa, 23, 06071 Badajoz.

### CCOO (Federación de Servicios a la Ciudadanía, Coordinadora de Bomberas y Bomberos)

- Dirección: C/ Fernández de la Hoz, 21, 1.ª planta, 28010 Madrid.
- Teléfono: 91 757 22 99. Fax: 91 548 16 13.
- Correo electrónico: ccoo.bomberos@fsc.ccoo.es
- Fuente: https://bomberos.fsc.ccoo.es/Contacta
- Nota: no hemos encontrado un contacto público específico de derechos de autor o de la editorial de los libros de
  CCOO para bomberos. La Coordinadora es el punto de partida para que indique quién es el titular.

### Consorcio CEIS Guadalajara (Servicio de Prevención, Extinción de Incendios, Protección Civil y Salvamento de la Provincia de Guadalajara)

- Correo de los manuales: manualesbb@ceisguadalajara.es (lo dan los propios manuales y el folleto del proyecto).
- Web: https://www.ceisguadalajara.es/documentacion/ (aviso de licencia CC BY-NC-SA).
- Colección impresa: a través de la APTB (marketing@aptb.org), según la web del CEIS.
- No hemos verificado un teléfono ni una dirección postal en las páginas consultadas, así que no se incluyen.

## Tema 15 y lotes nuevos de los temas 13 y 21 desde fuentes oficiales gratuitas (17/10/2026)

Rama `feat/temas-cep-huecos`. Se usó el índice del manual CEP solo como mapa de huecos: no se ha copiado nada de él,
ni del manual del CPEI, ni de los libros de CCOO, ni de los manuales del CEIS, ni de normas UNE de pago.

- `tema15` (92 fichas): NTP 221, 841 y 842 y Guía técnica de equipos de trabajo (INSST); RD 1644/2008, RD 1215/1997
  (solo puntos que no estaban en el tema 31) e ITC-BT-40 del REBT (boe.es). Las escaleras no se duplican: ya están en
  los temas 22 y 31. Siguen sin fichas el cabrestante/tráctel, los detectores, la cámara térmica, los cojines y el
  resto del material que solo está en manuales o normas UNE.
- `tema13-lote02` (47 fichas): NTP 787, fichas de selección y uso de filtros y de equipos respiratorios aislantes y
  Guía técnica de EPI (INSST). El ERA de bomberos (autonomía, presiones, procedimientos) no se cubre: solo está en
  normas UNE de pago o en manuales sin permiso.
- `tema21-lote02` (73 fichas): Manual básico de rescate en accidentes de tráfico (DGT-APRAT, 2019; NIPO
  128-19-003-4), descarga pública y gratuita en dgt.es (comprobado con curl el 17/10/2026: HTTP 200, PDF sin
  registro). No se ha encontrado aviso de derechos en el texto. Los vehículos de hidrógeno apenas se tratan en él (1 ficha).

**Aviso de licencia del INSST.** Las NTP llevan la nota «Reservados todos los derechos. Se autoriza su reproducción
sin ánimo de lucro citando la fuente». Las fichas son extractos breves con cita de fuente y localización, como en los
lotes 02 de los temas 10 y 12, pero si la app tiene plan de pago (plan Pro) el «sin ánimo de lucro» no está
garantizado: conviene confirmar con el INSST que este uso es aceptable antes de publicar estos mazos. Los tres mazos
están en `pendiente` y el alumno no los ve.

## CEP 38 y 39: electricidad y gas (18/10/2026)

Rama `feat/temas-cep-electricidad-gas`. El índice del vol. III del manual CEP (temas 29-39) se usó solo como mapa;
no se ha copiado nada de él.

- **CEP 38 (instalaciones urbanas eléctricas)** se había marcado a mano como T19, pero según el anexo I del BOP
  n.º 135 (`data/temario/cpei-badajoz-2026-anexo1.md`) el tema 19 es «Incendios industriales». La red eléctrica, la
  alta tensión, los centros de transformación, la puesta a tierra y el riesgo eléctrico son del **tema 28
  (Electricidad)**. Por eso no se ha creado un mazo `tema19`: se ha añadido `tema28-lote02` (74 fichas, pendiente)
  con fuentes oficiales gratuitas: REBT ITC-BT-09, 18 y 24 y RD 337/2014 (ITC-RAT 01, 14 y 15), en boe.es, más el
  RD 614/2001 (puntos que no estaban en el lote 1) y la NTP 400 del INSST (mismo aviso «sin ánimo de lucro» que el
  resto de NTP). No hay fuente oficial gratuita localizada para el epígrafe del tema 19; desde el 18/11/2026 el tema está incluido y pendiente (decisión de JM, issue #318).
- **CEP 39 (instalaciones urbanas de gas natural y GLP)** no tiene tema propio en el anexo I del BOP 135. Lo más
  cercano son el tema 25 (mercancías peligrosas, BLEVE) y el tema 21 (vehículos a gas, ya cubierto en
  `tema21-lote02`). No se han creado fichas del RD 919/2006 ni de sus ITC-ICG porque el temario oficial no lo incluye.

## Supuestos prácticos (18/10/2026)

Rama `feat/supuestos-practicos`. Los 3 supuestos iniciales son **originales**: cada dato y cada respuesta sale de
fuentes oficiales gratuitas ya usadas en las fichas (manual DGT-APRAT de rescate, CTE DB SI, RIPCI en boe.es, Guía
técnica de EPI y NTP 787 del INSST). El test de `src/data/supuestos/supuestos.test.ts` comprueba que cada enlace
citado ya figura en `data/`.

- El formato de ejemplo del CEP (libro con copyright) y el material de formación interna del CPEI que hay en el Drive
  de José se usaron **solo como mapa** de tipos de caso. No hay en el repo ni en el bundle ningún texto, cifra de
  enunciado ni pregunta suyos. Inventario privado: `/workspace/inventario_supuestos.md` (fuera del repo).
- Los derechos del material interno son de la Diputación de Badajoz / CPEI; los supuestos de la academia «Bomberos
  Integral & Emergencias» son de esa academia. Ambos necesitan permiso expreso.
- **Cálculos no incluidos por falta de fuente oficial gratuita**: autonomía o consumo de aire del ERA (solo en normas
  UNE de pago o manuales sin permiso) y regla del 9 de superficie quemada (no está en ninguna fuente usada en las
  fichas). Solo hay cálculo cuando la fórmula sale del texto oficial (radio de acción de BIE, reserva de agua de la
  red de BIE y capacidad del depósito de un hidrante, RIPCI).

- **Importación privada (rama `feat/supuestos-import-privado`)**: José puede estudiar su material en su
  dispositivo importando un JSON propio («Mis supuestos (privado)», `docs/SUPUESTOS_IMPORT_PRIVADO.md`). El
  contenido se queda en el `localStorage` de su navegador y cuenta; en el repo solo hay el código, un ejemplo
  ficticio y el conversor `scripts/convertir-base-casos.ts` (sin datos, escribe fuera del repo).

## Manual de incendios del CEIS Guadalajara: T18 lote 02 (08/11/2026)

Rama `feat/t18-flashover`. José pidió expresamente el 08/11/2026 usar los manuales públicos del CEIS Guadalajara (y CONBE
si hiciera falta) para flashover, backdraft y límites de inflamabilidad; ya había autorizado su uso el 23/10/2026.

- **Fuente**: CEIS Guadalajara y Grupo Tragsa, Manual de incendios (Manual 1) v6, PDF de 13/10/2015: parte 1 «Teoría del
  fuego» (SHA-256 `4b23cf11c591a375612141231f55c3181289285716cec6496b29be6c07fe0679`) y parte 3 «Incendios de interior.
  Ventilación de incendios» (SHA-256 `db435ea21ee5398721ff514e7cd0351495a08d30514778739726336ddee9857e`), enlazadas desde
  https://www.ceisguadalajara.es/documentacion/domcumentacion-2/ y alojadas en `ceis.antiun.net`. Descargadas y comprobadas
  el 08/11/2026.
- **Licencia**: CC BY-NC-SA 4.0. El pie de cada página dice: «No se permite un uso comercial de la obra original ni de las
  posibles obras derivadas, la distribución de las cuales se debe hacer con una licencia igual a la que regula la obra
  original. Asimismo, no se podrán distribuir o modificar las imágenes contenidas en este manual sin la autorización previa
  de los autores o propietarios originales aquí indicados».
- **Cómo se usa**: preguntas de redacción propia; respuestas de una frase o fragmento literal con manual, parte, página y
  enlace; autoría y licencia en cada ficha; ninguna imagen; el repo guarda solo el texto de las páginas citadas
  (`data/fuentes/CEIS-M1-P1` y `CEIS-M1-P3`), no los PDF. Las fichas de este mazo se comparten con la misma licencia.
- **Riesgo abierto (decisión de José)**: el mazo es «Pro» (`PRO_DECKS_FROM_SERVER`). Si el plan Pro es de pago, el uso «no
  comercial» no está cubierto por la licencia: hace falta la autorización por escrito del CEIS (manualesbb@ceisguadalajara.es)
  o dejar este mazo en la parte gratuita. No se ha contactado con nadie.

## Avispón asiático y enjambres: T24 lote 02 (08/11/2026)

Rama `feat/t24-velutina`. Solo fuentes ya aceptadas: MITECO (Estrategia estatal del avispón asiático y memoria técnica de
Vespa spp. del Catálogo), DOE (Orden de 29/04/2021, protocolo extremeño), BOE (RD 209/2002, Ley 42/2007 y Resolución de
7/11/2024 sobre la apicultura), EUR-Lex (Reglamento de Ejecución (UE) 2016/1141 consolidado) e INSST (Guía técnica de agentes
biológicos, 2024). No se usa el manual del CEIS Guadalajara (no trata himenópteros).

- **Reutilización**: textos de las administraciones públicas (Ley 37/2007 y RD 1495/2011; EUR-Lex, Decisión 2011/833/UE),
  citados con fuente, URL y página. Los PDF no se guardan en el repo (la portada de la Estrategia lleva fotografías de terceros):
  solo el SHA-256 y el texto de las páginas citadas.
- **Sin usar (decisión de José)**: el manual del ICASST (Gobierno de Canarias) «Retirada de enjambres en los SPEIS», que no
  está entre las fuentes aceptadas. No se ha contactado con nadie.

## Vehículos prioritarios y permisos de conducción: T14 lote 02 (08/11/2026)

Rama `feat/t14-prioritarios`. Solo textos consolidados vigentes del BOE (RDL 6/2015, RD 1428/2003, RD 2822/1998, RD 159/2021
y RD 818/2009), descargados con `scripts/fuente_boe.py` (API de datos abiertos del BOE).

- **Reutilización**: legislación consolidada del BOE, de libre reutilización citando la fuente (Ley 37/2007 y RD 1495/2011).
  Se guarda en el repo el texto consolidado (XML del BOE, bloques y texto legible), como en las demás normas del BOE.
- No se ha usado ninguna fuente nueva ni pendiente de aceptar. No se ha contactado con nadie.

## Primeros auxilios: T17 lote 02 (08/11/2026)

Rama `feat/t17-primeros-auxilios`. Solo cuatro Notas Técnicas de Prevención del INSST (NTP 524, 469, 546 y 568), fuente
aceptada por José (el INSST en general, 02/11/2026), descargadas de insst.es; copias en `data/fuentes/INSST-NTP<n>/` con SHA-256.

- **Reutilización**: publicaciones del INSST citando la fuente, como el resto de las NTP ya usadas (T8, T9, T15, T25).
- Las NTP son guías de buenas prácticas, no obligatorias, de 1997 a 2000 (fecha en cada ficha).
- **Sin usar**: las guías ERC y cualquier manual sanitario (no aceptados); la NTP 247 (reanimación cardiopulmonar), por ser RCP.
- No se ha contactado con nadie.

## Qué hacer cuando haya permiso

1. Guardar la autorización (o la confirmación de la licencia) junto a este documento.
2. Reconstruir los temas 18 y 19 (y completar el 15) con el mismo proceso de la fase 2: fichas solo del texto autorizado,
   comprobación automática contra el apartado citado y revisión a mano de al menos 20 fichas (máximo 5 % de errores).
