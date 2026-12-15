# Supuestos prácticos del lote 2 (08/11/2026, rama feat/supuestos-lote2)

Cotejo pregunta a pregunta de los 7 supuestos originales de cálculo hidráulico y física (temas 9 y 22,
`SUPUESTOS_LOTE2` en `src/data/supuestos/supuestosLote2.ts`). Criterio del lote 1 adaptado al cálculo:

- **Test de texto**: la respuesta correcta tiene que ser literal (entera y seguida, o fragmentos cuya unión es la
  respuesta sin palabras añadidas) en el apartado o la página citados. Si estaba cerca, se reescribe al literal y se
  acota la pregunta.
- **Cálculo y test de fórmula** (proporciones, conversiones, comparación de resultados): la fórmula tiene que estar en
  la fuente citada, en la localización citada; las cifras salen del enunciado o de la fuente, y la aritmética solo las
  combina. Cada resultado se recalcula dos veces: los pasos con `supuestosAudit.ts` (solo + − × /) y desde los datos
  físicos con la segunda implementación de `supuestosLote2.test.ts`.
- IDAE solo al pie de la letra (directiva de José). OpenStax, UPV (RiuNet) y Xunta son **fuentes educativas**
  admitidas solo para física e hidráulica general sin fuente oficial (`docs/AUDITORIA_FICHAS.md`); en pantalla van
  como «Fuente educativa».

No se tocan el lote 1, T19 ni la ficha oculta `CPEI-T25-OF-5C738625`. Copias de las fuentes fuera del repo, en
`/workspace/fuentes_lote2/` (texto extraído de cada página de OpenStax, PDF de la UPV, HTML de la Xunta, PDF del IDAE).

## Fuentes cotejadas (08/11/2026, 14:00 Europe/Madrid)

| Fuente | Copia | Huella y vigencia |
|---|---|---|
| IDAE, *Guía técnica de selección de equipos de transporte de fluidos* (documento reconocido del RITE, 2012), PDF de miteco.gob.es | `/workspace/fuentes_lote2/idae_live.pdf` (descargado hoy, HTTP 200) | sha256 `d9fa0d4890957048771f496851d3ce2e0d6fa0a56e04ddee819c6556493a37cf`, idéntico a `/workspace/fuentes_t9_ue/IDAE_BOMBAS.pdf` (la copia del T9). Página impresa = página del PDF − 2 (impresa 14 → `#page=16`; 24 → 26; 25 → 27). |
| RD 2032/2009, unidades legales de medida, BOE-A-2010-927, texto consolidado | `data/fuentes/BOE-A-2010-927/` | `sha256_texto_xml` `73ff17917287c59074415f49caf3ceccfa09c100571044fa64fc67b8a25ce275`. API del BOE consultada el 08/11/2026: `fecha_actualizacion` 20251219T123620Z (igual que la copia), `vigencia_agotada` N, `estado_consolidacion` Finalizado. Anexo, cap. IV, tabla 8: «1 bar = 0,1 MPa = 100 kPa = 10⁵ Pa». |
| OpenStax, *Física universitaria*, volumen 1 (edición en español, CC BY 4.0), 10 páginas de `FUENTES_LOTE2_VERIFICADAS` | `/workspace/fuentes_lote2/os_*.html` y `.txt` | Las 10 URL dan HTTP 200 hoy. sha256 (16) del texto extraído: 3.5 `b14447d35049025f`, 7.4 `c8cb818567745e0d`, 8.1 `dce499ecd9ca03c1`, 9.2 `19586b0069a375e9`, 14.1 `56414aeb8693c3c8`, 14.2 `5fb96b20c8f22da4`, 14.3 `0c2edb3f1ced4ea6`, 14.4 `b7944dae75702af1`, 14.5 `6ed5ab090523a6ce`, 14.6 `e4f26d2f5baa1ce3`. Encabezados (h3/h4) y números de ecuación comprobados en el HTML. |
| R. del Teso March, «Aplicación de la ecuación de Bernoulli en flujo a presión», artículo docente, UPV (RiuNet) | `/workspace/fuentes_lote2/upv.pdf` | HTTP 200 (`application/pdf`, 9 págs., 2025). sha256 `676a516d77a6085ebfbfed11c43dd8ca1579ffcc69700f3ada5816aed107eb32`. La fórmula de Darcy-Weisbach se ha comprobado sobre la imagen de la pág. 5 (el texto extraído pierde la π). |
| Xunta de Galicia, recurso «Pasear sin barreras», 3.3 Mecanismos para reducir la carga | `/workspace/fuentes_lote2/xunta.html` | HTTP 200. sha256 (16) `3124d89b7c9c08b3`. |

## Resultado

Los 7 supuestos se publican enteros (41 preguntas, 24 de cálculo). Pasan a `MAZOS_REVISADOS` y a
`REVIEWED_DECKS`; el alumno ve los 10 casos (lotes 1 y 2) en «Casos prácticos» / «Supuestos». Ninguna cifra ni
resultado cambia: las reescrituras son de redacción (respuestas al literal, preguntas acotadas, explicaciones y
citas más precisas). La segunda implementación de `supuestosLote2.test.ts` sigue igual y en verde.

## supuesto-t9-hidrostatica-01 — Aljibe y tubo en U (6 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t9-hidrostatica-01-p1` | OpenStax 14.1, «Presión en un fluido con densidad constante», tras la ec. 14.9 | OK, reescrita | De «Solo de la profundidad bajo la superficie libre (y de la densidad del líquido)» a **«Solo de la profundidad desde la superficie»**, del literal «la presión en un fluido solo depende de la profundidad desde la superficie y no de la forma del recipiente». El distractor «De la inclinación y la forma de las paredes» pasa a «De la forma del recipiente». |
| `t9-hidrostatica-01-p2` | OpenStax 14.1, ec. 14.9 (p = p₀ + ρgh) | OK | 1000 × 9,81 × 3,6 = 35 316 Pa = 35,316 kPa. |
| `t9-hidrostatica-01-p3` | OpenStax 14.2, «Manómetros» (p_g = hρg) + BOE tabla 8 | OK | 2,4 bar = 240 000 Pa; 240 000 / 9810 = 24,4648 m. |
| `t9-hidrostatica-01-p4` | OpenStax 14.2, ejemplo 14.2 (ρ₁h₁ = ρ₂h₂) | OK | 870 × 34 / 1000 = 29,58 cm. |
| `t9-hidrostatica-01-p5` | OpenStax 14.2, ejemplo 14.2 | OK, reescrita | La respuesta «porque al ser menos denso necesita más altura…» no está en la fuente; pasa a las alturas calculadas: **«La del aceite: 34 cm frente a 29,58 cm del agua, medidos desde la superficie de separación»**. Distractores ajustados («Las dos quedan a la misma altura»: el ejemplo dice que solo con la misma densidad). |
| `t9-hidrostatica-01-p6` | OpenStax 14.6, «Ecuación de Bernoulli para fluidos estáticos» (p₁ + ρgh₁ = p₂ + ρgh₂) + BOE tabla 8 | OK, cita precisada | Antes citaba la ec. 14.9 (presión desde la superficie libre); ahora cita la relación entre dos puntos de un fluido en reposo. 750 000 − 137 340 = 612 660 Pa = 6,1266 bar. |

## supuesto-t9-pascal-arquimedes-01 — Gato hidráulico y bidón (6 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t9-pascal-arquimedes-01-p1` | OpenStax 14.3, «Aplicaciones del principio de Pascal…», ec. 14.12 | OK | 220 × 120/3 = 8800 N. El texto exige pistones a la misma altura, como el enunciado. |
| `t9-pascal-arquimedes-01-p2` | OpenStax 14.3, ec. 14.12 y ejemplo 14.3 (F₂ = πr₂²/πr₁² · F₁) | OK | Doble diámetro → A₂ × 4 → F₂ × 4. |
| `t9-pascal-arquimedes-01-p3` | OpenStax 14.3, ec. 14.12 | OK | 13 500 × 3/120 = 337,5 N. |
| `t9-pascal-arquimedes-01-p4` | OpenStax 14.4, «Principio de Arquímedes» (F_B = w_fl) | OK | 1000 × 0,22 × 9,81 = 2158,2 N. |
| `t9-pascal-arquimedes-01-p5` | OpenStax 14.4, «Densidad y principio de Arquímedes» y fig. 14.21 | OK, reescrita | De «Subirá y flotará, porque su peso (unos 736 N) es menor que el empuje…» a **«Flotará: su densidad media (unos 341 kg/m³) es menor que la del fluido que lo rodea»** (literal: «Si la densidad media de un objeto es menor que la del fluido que lo rodea, flotará»; 75/0,22 = 340,9). Se quita de la explicación la frase no cotejada sobre el empuje y la profundidad. |
| `t9-pascal-arquimedes-01-p6` | OpenStax 14.4, «Medición de densidad» | OK | «El objeto sufre una pérdida de peso aparente igual al peso del fluido desplazado»: 2648,7 − 343,35 = 2305,35 N. |

## supuesto-t9-caudal-01 — Cisterna nodriza (5 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t9-caudal-01-p1` | OpenStax 14.5, «La tasa de flujo y su relación con la velocidad» (Q = Av; 1 L = 10⁻³ m³) | OK | 0,0012 × 3,5 = 0,0042 m³/s = 4,2 l/s = 252 l/min. |
| `t9-caudal-01-p2` | OpenStax 14.5, ec. 14.13 y «un litro (L) es 1/1.000 de un metro cúbico» | OK | 252 × 60 / 1000 = 15,12 m³/h; solo una opción coincide (test). |
| `t9-caudal-01-p3` | OpenStax 14.5, ec. 14.13 (Q = dV/dt; el texto da Q = V/t) | OK | 7560 / 252 = 30 min. |
| `t9-caudal-01-p4` | OpenStax 14.5, ec. 14.14 (A₁v₁ = A₂v₂) | OK | 0,0042 / 0,0003 = 14 m/s. |
| `t9-caudal-01-p5` | OpenStax 14.5, ec. 14.14 y ejemplo 14.5 (v₂ = r₁²v₁/r₂²) | OK, cita precisada | Mitad de diámetro → v × 4. Se añade el ejemplo 14.5, donde está la relación con el cuadrado del radio. |

## supuesto-t9-bernoulli-perdidas-01 — Red de agua (7 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t9-bernoulli-perdidas-01-p1` | UPV, 3. La ecuación de Bernoulli, pág. 4 | OK, reescrita | Respuesta «la velocidad aumenta y la presión disminuye» → **«mayor velocidad y menor presión»**, del literal «para un mismo caudal, a menor sección, mayor velocidad y menor presión». La pregunta se acota («para un mismo caudal, a menor sección») y los distractores siguen el mismo formato. Página de 3 a 4 (el recuadro está en la pág. 4). |
| `t9-bernoulli-perdidas-01-p2` | OpenStax 14.6, ec. 14.16 | OK | ½ × 1000 × (23,04 − 2,56) = 10 240 Pa; 310 000 − 10 240 = 299 760 Pa = 299,76 kPa. |
| `t9-bernoulli-perdidas-01-p3` | UPV, «La ecuación de Bernoulli para sistemas reales», pág. 4 | OK | 46 − 11 − 2,8 = 32,2 mca. |
| `t9-bernoulli-perdidas-01-p4` | UPV, pág. 4 (Bernoulli con pérdidas; «Altura Piezométrica (suma de la presión y la cota)») | OK | 3,15 − 2,72 = 0,43 m. |
| `t9-bernoulli-perdidas-01-p5` | UPV, «4. Cálculo de pérdidas por fricción: Fórmula de Darcy-Weisbach», pág. 5 | OK | h_f = 8fLQ²/(π²gD⁵) (comprobada sobre la imagen): proporcional a L → 1,9 × 130/40 = 6,175 mca. Se corrige la mayúscula del título («Fórmula»). |
| `t9-bernoulli-perdidas-01-p6` | UPV, pág. 5 | OK | Q × 2 → h_f × 4. |
| `t9-bernoulli-perdidas-01-p7` | UPV, pág. 5 | OK | D × 2 → h_f ÷ 32. |

## supuesto-t9-descarga-chorro-01 — Fuga y chorro vertical (5 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t9-descarga-chorro-01-p1` | OpenStax 14.6, ec. 14.16 | OK, pregunta acotada | El apartado no nombra a Torricelli. La pregunta pasa a pedir la consecuencia de aplicar Bernoulli entre la superficie libre y el agujero (misma presión, v ≈ 0 arriba): ρgh = ½ρv², solo interviene h. |
| `t9-descarga-chorro-01-p2` | OpenStax 14.6, ec. 14.16 | OK | 36 / 19,62 = 1,8349 m. |
| `t9-descarga-chorro-01-p3` | OpenStax 9.2, «Momento y fuerza», ec. 9.9; 14.5 (Q = Av y ec. 14.15, dm/dt = ρAv) | OK, cita ampliada | Se añade la cita de 14.5 para el caudal y la masa por segundo. 1000 × 0,0048 × 6 = 28,8 N. |
| `t9-descarga-chorro-01-p4` | OpenStax 3.5, «Ecuaciones cinemáticas para objetos en caída libre», ec. 3.17 | OK | v = 0 arriba: 289 / 19,62 = 14,7299 m. Se quita la glosa sobre el rozamiento del aire (el enunciado lo desprecia). |
| `t9-descarga-chorro-01-p5` | OpenStax 3.5, ec. 3.17 | OK | h ∝ v₀²: altura × 4 → velocidad × 2. |

## supuesto-t9-bombeo-01 — Depósito elevado y grupo de bombeo (6 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t9-bombeo-01-p1` | OpenStax 8.1, «Energía potencial gravitacional cerca de la superficie de la Tierra», ecs. 8.4 y 8.5 | OK, cita precisada | ΔU = mg(y_B − y_A) es la ec. 8.4 (se añade a la cita). 24 000 × 9,81 × 9 = 2 118 960 J = 2118,96 kJ. |
| `t9-bombeo-01-p2` | OpenStax 7.4, ec. 7.10 (P_ave = ΔW/Δt) | OK | 2 118 960 / 2500 = 847,584 s = 14,1264 min. |
| `t9-bombeo-01-p3` | OpenStax 7.4, ec. 7.10 | OK | Doble altura → doble energía → doble tiempo. |
| `t9-bombeo-01-p4` | IDAE, 2.2, pág. impresa 14 (PDF 16) | OK, al pie de la letra | «La potencia mecánica útil que recibe el fluido viene dada por: P_f = ṁ·ω_esp = ṁ·g·H_m = ρ·g·Q·H_m» y «el rendimiento total del sistema como el cociente entre la potencia manométrica suministrada al caudal de fluido que sale de la bomba, y la total suministrada al eje de la misma, η_t = P_f / P_eje». 5650,56 / 0,64 = 8829 W = 8,829 kW. |
| `t9-bombeo-01-p5` | IDAE, 4.2 «Acoplamiento en serie», pág. impresa 24 (PDF 26) | OK, al pie de la letra | «La curva característica del conjunto de ambas bombas está formada por la suma de la altura manométrica de cada una de ellas para un mismo caudal» (Q_serie = Q₁ = Q₂; H_m,serie = H_m1 + H_m2): 30 + 30 = 60 m c.a. |
| `t9-bombeo-01-p6` | IDAE, 4.2 «Acoplamiento en paralelo», pág. impresa 25 (PDF 27) | OK, pregunta acotada | «Cuando se unen dos bombas idénticas en paralelo, el punto de funcionamiento nominal del conjunto es 2Q*,H*». La pregunta dice ahora «punto de funcionamiento nominal» (antes «punto nominal») y se quita de la explicación la frase sobre la curva del circuito, que no está en esa página. 14 l/s a 40 m c.a. |

## supuesto-t22-poleas-01 — Izado con poleas (6 preguntas)

| Id | Fuente y localización | Veredicto | Nota |
|---|---|---|---|
| `t22-poleas-01-p1` | Xunta, «Polea fija» | OK, reescrita | Respuesta **«no reduce la fuerza que necesitas para levantar el objeto, pero sí cambia la dirección en la que aplicas la fuerza»** (frase literal; antes «igual al peso de la carga; la polea solo cambia la dirección…»). La pregunta se acota a «la polea fija…» y los distractores siguen el mismo formato. |
| `t22-poleas-01-p2` | Xunta, «Polea móvil» (F = P/2) + OpenStax 8.1 (peso mg) | OK, cita ampliada | Se añade OpenStax 8.1 para P = m·g («su peso mg cerca de la superficie de la Tierra»). 64 × 9,81 / 2 = 313,92 N. |
| `t22-poleas-01-p3` | Xunta, «Polipasto» | OK, reescrita | Respuesta **«F = P/2, pero para levantar la carga tiramos hacia abajo, que es mucho más cómodo»** (F = P/2 y el fragmento literal «…pero sabemos que en este caso para levantar la carga tiramos hacia abajo, que es mucho más cómodo»). Distractores: F = P/4, F = P y F = 2P. |
| `t22-poleas-01-p4` | OpenStax 8.1, ecs. 8.4 y 8.5 | OK | 64 × 9,81 × 8,5 = 5336,64 J. |
| `t22-poleas-01-p5` | OpenStax 7.4, ec. 7.10 | OK | 5336,64 / 40 = 133,416 W. |
| `t22-poleas-01-p6` | OpenStax 8.1, ec. 8.4 | OK, pregunta acotada | La pregunta pide ahora «el trabajo que hay que hacer sobre la carga» (lo que da ΔU), y la respuesta pasa de «es el mismo, m·g·h: la polea reduce la fuerza, no el trabajo» a **«es el mismo, m·g·Δy = 5336,64 J»**. |

## Comprobaciones

- `supuestosLote2.test.ts`: segunda implementación de los 24 cálculos sin cambios (ningún resultado se ha tocado);
  enlaces de cada pregunta en `FUENTES_LOTE2_VERIFICADAS`; ahora exige que los 7 estén revisados con este informe.
- `supuestosAntiCopia.test.ts` en verde contra `/workspace/privado/supuestos_jose.json` (el archivo está en la caja,
  así que la comparación se ejecuta).
- `npm run auditar:fichas`: 10 supuestos, 0 problemas; huellas nuevas en `docs/AUDITORIA_FICHAS.md`.

## Qué no se publica

- Nada del lote 2 queda fuera.
- `CPEI-T25-OF-5C738625` (errata «-0-0-» del BOE): decisión pendiente de José; no se ha tocado.
- Siguen sin hacerse (como en el diseño del lote): pérdidas numéricas en mangueras con tablas de fabricante o UNE,
  curvas de bombas concretas y velocidades con raíz cuadrada.
