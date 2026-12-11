# T9 · Las 16 fichas que seguían ocultas (08/11/2026, rama feat/t9-ocultas)

Sigue a feat/t9-ntp362 y feat/t9-fuentes-ue (`docs/REVISION_T9_FUENTES_UE_2026-11-02.md`). Mismo criterio de José:
BOE consolidado; IDAE/MITECO **solo si se verifica al pie de la letra**; fórmulas aplanadas en la capa de texto se
**transcriben a mano desde la imagen** (como las 3 de la NTP 362), y tablas y listas con el patrón de feat/t25-ocultas
(«cabecera: celda» o `fragmentos` literales cuya unión es exactamente la respuesta, sin palabras añadidas).

## Fuentes cotejadas (08/11/2026)

| Fuente | Copia | Huella |
|---|---|---|
| Guía técnica IDAE «Selección de equipos de transporte de fluidos» (jun. 2012), PDF de miteco.gob.es (URL en el doc del 02/11) | `/workspace/fuentes_t9_ue/IDAE_BOMBAS.pdf` = `/workspace/fuentes_oficiales/tema09/guia_bombas.pdf` (no va al repo) | sha256 `d9fa0d4890957048771f496851d3ce2e0d6fa0a56e04ddee819c6556493a37cf` (las dos copias idénticas; no hizo falta volver a descargar) |
| RD 2032/2009, BOE-A-2010-927, texto consolidado | `data/fuentes/BOE-A-2010-927/` (scripts/fuente_boe.py) | `sha256_texto_xml` 73ff1791…a25ce275, `fecha_actualizacion_boe` 20251219T123620Z |

Páginas del PDF del IDAE renderizadas con `pdftoppm` a 200 y 600 ppp (PDF 10, 13-16, 19-21, 29, 67 y 103) y leídas
ampliadas; se miró también la capa de texto (`pdftotext`, con y sin `-layout`). El `#page=N` es la página del PDF
(página impresa + 2).

## Método y comprobación

`scripts/verificar-fichas-literal.py` añade dos tablas (sin coincidencia difusa):

- **TRANSCRITAS_IDAE**: la respuesta tiene que ser **exactamente** la transcripción registrada, la cita tiene que enlazar al
  PDF del IDAE con `#page=N` y **cada** forma aplanada registrada (lo que deja la capa de texto: «r» por ρ, «m» por μ,
  exponentes y subíndices en otra línea…) tiene que estar en la capa de texto de esa página. Notación ASCII como en la
  NTP 362: `^2`, `(1/2)`, `/(ρg)`.
- **FRAGMENTOS**: cada fragmento entero y seguido en el bloque BOE o en la página IDAE citada (y la fila de tabla, si se
  da), y la respuesta normalizada igual a la unión de los fragmentos normalizados.

Resultado: `python3 scripts/verificar-fichas-literal.py` → tema32 91/91, **tema9 84/84**, tema15 92/92, tema16-lote02
21/21. Prueba negativa: añadir una palabra, cambiar una fórmula o la página hace que la ficha salga `no_literal`.
Detalle por ficha: `data/verificacion/t9-ocultas.json`; resumen en `data/verificacion/abrir-t32-t9-t15.json`
(`mazos.tema9`, `t9_ocultas`). Test: `src/data/tema9Ocultas.test.ts`.

## Ficha a ficha

| Id | Motivo el 02/11 | Qué se ve en la fuente / qué se hace | Vía | Resultado |
|---|---|---|---|---|
| `7FF3307F` (BOE, tabla 3) | equivalencia solo en una fila de tabla | Fila literal «presión, tensión pascal Pa N/m2 …». Pregunta acotada a nombre, símbolo y «Expresión mediante otras unidades SI». Respuesta: **«pascal, Pa; Expresión mediante otras unidades SI: N/m2»** (fragmentos «pascal Pa», cabecera, «N/m2»; fila comprobada). | fragmentos | **Abierta** |
| `3909180C` (BOE, tabla 6 + nota d) | tabla y nota separadas | Fila «volumen litro (d) L, l 1 L = 1 l = 1 dm3 = 103 cm3 = 10−3 m3» y nota (d) a la que remite la propia fila. Para no reproducir «103» (el BOE aplana 10³), se acota a «1 L = 1 l = 1 dm3». Respuesta: **«1 L = 1 l = 1 dm3; se recomienda la utilización de la «L» mayúscula para evitar el riesgo de confusión entre la letra l (ele) y la cifra 1 (uno)»**. Mismo patrón que la fila + nota ª del T25. | fragmentos | **Abierta** |
| `B76CA198` (pág. 101 / PDF 103) | ρ y μ sustituidos en la capa | Imagen, «Letras griegas»: «μ Viscosidad dinámica del fluido, (Pa.s) , para agua a 20 °C, μ = 0,001 Pa.s» y «ρ Densidad, (kg/m³), para agua a 20 °C, ρ = 1.000 kg/m³». Capa: «m = 0,001 Pa.s», «r = 1.000 kg/m3». Respuesta: las dos líneas, densidad primero. | transcrita | **Abierta** |
| `E8EFF948` (pág. 11 / PDF 13) | viñetas con fórmulas | Imagen: «Energía de presión: e_pr = p_p/ρ», «Energía potencial: e_p = g z_p», «Energía cinética: e_c = v_p²/2». Capa: «epr = p p ρ», «ep = g z p», «ec = v 2p 2». Respuesta: **«Energía de presión: epr = pp/ρ; Energía potencial: ep = g zp; Energía cinética: ec = vp^2/2»**. | transcrita | **Abierta** |
| `BDF2E465` (pág. 11 / PDF 13) | fórmula aplanada | Imagen: H_p = ω_esp/g = p_p/(ρ g) + z_p + v_p²/(2g) [m c.a.], «Donde H_p se denomina “altura del punto p”». Pregunta acotada a Hp. Respuesta: **«Hp = ωesp/g = pp/(ρg) + zp + vp^2/(2g) [m c.a.]»**. | transcrita | **Abierta** |
| `3D462C54` (pág. 65 / PDF 67) | fórmula aplanada | El texto da pD en el ejemplo 2.1: «La presión dinámica en Pa viene dada por: p_D = ½ ρ_a v² = …». Pregunta acotada al ejemplo 2.1. Respuesta: **«pD = (1/2) ρa v^2»** (se quita la glosa «es la energía cinética…», que no está así). | transcrita | **Abierta** |
| `E4B6B464` (pág. 65 / PDF 67) | sin definición en palabras | «En flujos de aire, la energía mecánica empleada habitualmente es la presión total: p_T = p_E + ½ ρ v_p² = p_E + p_D [Pa]». Pregunta reescrita a eso. Respuesta: **«pT = pE + (1/2) ρ vp^2 = pE + pD [Pa]»**. | transcrita | **Abierta** |
| `DC6F3830` (pág. 12 / PDF 14) | fórmula partida | Imagen: H_L,tub = f (L/D)(v²/2g), «Siendo f el factor de fricción de Darcy». Respuesta: **«HL,tub = f (L/D) (v^2/(2g)), siendo f el factor de fricción de Darcy»** (se quitan «L la longitud y D el diámetro interior», que el PDF no dice ahí). | transcrita | **Abierta** |
| `33B3CFC6` (pág. 13 / PDF 15) | fórmula partida | Imagen: Re = ρvD/μ y «donde ρ es la densidad del fluido, v la velocidad del flujo, D el diámetro interior del tubo y μ la viscosidad dinámica del fluido» (capa: «r», «m»). Respuesta: fórmula + esa frase (se quita «es adimensional», que no está en esa página). | transcrita | **Abierta** |
| `A83C1878` (pág. 8 / PDF 10) | dos párrafos (monobloc y bancada) | No hay una frase que dé los dos tipos: **no se unen**. Pregunta acotada a un solo párrafo: «¿qué aplicaciones industriales se citan para las bombas compactas o monobloc?». Respuesta literal seguida: «Aplicaciones industriales para bombeo de aguas limpias y no agresivas: equipos de presión, aire acondicionado y calefacción, sistemas de riego y equipos contra incendios». | literal | **Abierta** (pregunta acotada) |
| `B1A1B860` (pág. 13 / PDF 15) | fórmula aplanada | Imagen: H_m = (p_s − p_e)/(ρ g) + (z_s − z_e) + (v_s² − v_e²)/(2g). Respuesta: **«Hm = (ps − pe)/(ρg) + (zs − ze) + (vs^2 − ve^2)/(2g)»** (se quita la glosa «aumento de energía… en metros»). | transcrita | **Abierta** |
| `E07CE23D` (pág. 14 / PDF 16) | ρ y punto de ṁ aplanados | «La potencia mecánica útil que recibe el fluido viene dada por: P_f = ṁω_esp = ṁ g H_m = ρ gQ H_m». Respuesta: **«Pf = ṁωesp = ṁ g Hm = ρ g Q Hm»** (se quitan las unidades «en W, con Q en m3/s…», que no están en esa línea). | transcrita | **Abierta** |
| `26003FD5` (pág. 17 / PDF 19) | viñetas intercaladas con la columna derecha | Con `pdftotext` sin `-layout` cada viñeta sale entera y seguida (la fórmula de p_x queda entre ellas, no dentro). Las tres viñetas seguidas de «Problemas de la cavitación:». Respuesta = unión literal de las tres. | fragmentos | **Abierta** |
| `2A9527A7` (pág. 18 / PDF 20) | fila de tabla 3.1 | Fila «20 \| 2.344,2 \| 0,24» bajo «T (°C) \| Presión de vapor p_v: Pa \| m c.a.». Leída como «cabecera: celda»: **«T (°C): 20; Presión de vapor pv: 2.344,2 Pa; 0,24 m c.a.»**. La fila seguida está en la capa de texto. | transcrita (tabla) | **Abierta** |
| `22662AE4` (pág. 19 / PDF 21) | fórmula aplanada | «… altura neta positiva definida por: NPSH = (p_e − p_v)/(ρ g) + v_e²/(2 g)». Respuesta: **«NPSH = (pe − pv)/(ρg) + ve^2/(2g)»** (se quita la glosa en palabras). | transcrita | **Abierta** |
| `CD08AC5B` (pág. 27 / PDF 29) | tres líneas separadas por fórmulas | Ejemplo 4.6 («si se reduce la velocidad de giro a la mitad»): «despejando: Q2 = Q1/2: el caudal se divide por 2», «… H2 = H1/4: la altura se divide por 4», «… P2 = P1/8: la potencia se divide por 8». Respuesta = unión de los tres literales: **«El caudal se divide por 2; la altura se divide por 4; la potencia se divide por 8»** (se quita «Q ∝ n, H ∝ n², P ∝ n³», que no está). | fragmentos | **Abierta** |

## Resultado

- Se abren **16 de 16**. Ninguna queda oculta.
- **T9: 68 → 84 de 84** visibles. Con las 84 literales, `tema9` pasa a **revisado** (`MAZOS_REVISADOS` en
  `src/data/recallReview.ts`, motivo en `recallReviewMotivos.ts`) y sale de `REVIEWED_CARDS_IN_PENDING_DECKS`, como T32.
- **Total visible para el alumno: 3.329 → 3.345.**
- Las preguntas se acotaron o reescribieron para que la respuesta sea solo lo que dice la fuente (7FF3307F, 3909180C,
  BDF2E465, 3D462C54, E4B6B464, A83C1878, B1A1B860, E07CE23D, 2A9527A7, 22662AE4, CD08AC5B). Se quitaron glosas y unidades
  que la fuente no daba en ese punto. `data/tema09/tema09_fichas.json` y `data/verificacion/insst-lotes.json` se
  sincronizan con el `.ts`.
