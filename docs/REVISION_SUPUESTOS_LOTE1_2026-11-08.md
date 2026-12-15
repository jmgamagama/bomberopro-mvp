# Supuestos prácticos del lote 1 (08/11/2026, rama feat/supuestos-lote1)

Cotejo pregunta a pregunta de los 3 supuestos originales de normativa (`SUPUESTOS_LOTE1` en
`src/data/supuestos/supuestosData.ts`). Mismo criterio que las fichas de recuerdo: la respuesta tiene
que ser literal (entera y seguida, o fragmentos cuya unión es la respuesta sin palabras añadidas) en
el bloque o la página citados de la fuente oficial vigente. Si estaba cerca pero no casaba, se ha
reescrito al literal y se ha acotado la pregunta cuando hacía falta. No se tocan el lote 2 (T9 y
T22), T19, ni la ficha oculta `CPEI-T25-OF-5C738625`.

## Fuentes cotejadas (08/11/2026)

| Fuente | Copia | Huella y vigencia |
|---|---|---|
| Manual básico de rescate en accidentes de tráfico (DGT-APRAT, ed. 2019), PDF de dgt.es | `/workspace/fuentes_oficiales/tema21/DGT_rescate.pdf` (la misma de feat/t21-dgt / Merge 45; no va al repo) | sha256 `9d084c2f7a53d39a04f394de340e9277474309029ea1df30f4a6af894ae58672`. Aceptado como fuente oficial por José (02/11/2026). El `#page=N` es la página del PDF (folio impreso + 2), igual que en las fichas del T21. |
| CTE DB SI, versión de 4 de marzo de 2025 con las modificaciones del RD 164/2025 (BOE 10/04/2025); PDF de 05/05/2025 en codigotecnico.org | `data/fuentes/CTE-DBSI/DBSI.pdf` | sha256 `0a2e78cd62471d9cc5cfe2efbc6aa39fdbad73c124aea7b039f9de96c141e105`, idéntico a `meta.json`. En las págs. 10-51 el folio impreso coincide con `#page=N`. Misma copia usada en T18, T27-lote02 y T32. |
| RIPCI, RD 513/2017, BOE-A-2017-6606, texto consolidado | `data/fuentes/BOE-A-2017-6606/` (`scripts/fuente_boe.py`) | `sha256_texto_xml` `fb8ff7a262a4d720db89f65ff6179175140d5cd67481f74f982a0a6fe71a0555`. En boe.es, «última actualización publicada el 03/09/2025». API del BOE consultada el 08/11/2026: `fecha_actualizacion` 20251219T194402Z (igual que la copia), `vigencia_agotada` N, `estado_consolidacion` Finalizado. |
| INSST, Guía técnica para la utilización por los trabajadores de equipos de protección individual (RD 773/1997), 2022 | `/workspace/fuentes_oficiales/tema13/GT_EPI.pdf` (la misma de feat/insst-lotes; no va al repo) | sha256 `2d7eece56222cd214af07987ebe37c839e2709c9b47afcacf219320900cb088a`. El `#page=49` es la convención ya publicada en tema13-lote02 (el folio impreso de esa página es 51). |
| INSST, NTP 787: Equipos de protección respiratoria: identificación de los filtros según sus tipos y clases (2008) | `/workspace/fuentes_oficiales/tema13/NTP787.pdf` | sha256 `e738100c759940db1b9eb61e75c5060468d8c6b8b14ac56bd46b35c00889464d`. Sección 2, pág. 1 del PDF. |

CTE e INSST son fuentes aceptadas (José, 31/10/2026 y 01/11/2026). El manual de la DGT, el 02/11/2026.

## Resultado

Los 3 supuestos se publican enteros (24 preguntas). Pasan a `MAZOS_REVISADOS` y a `REVIEWED_DECKS`. El alumno
ve el menú «Casos prácticos» / «Supuestos» y esos 3 casos. Los 7 del lote 2 siguen pendientes.

## supuesto-t21-ve-01 — Colisión de un turismo eléctrico (7 preguntas)

Fuente: Anexo I del manual DGT, págs. PDF 140, 155, 156 y 159.

| Id | Página | Veredicto | Nota |
|---|---:|---|---|
| `t21-ve-01-p1` | 155 | OK | Secuencia IRPIA: «Identificación, Reconocimiento, Prohibición, Inmovilización y Aislamiento». Literal en 3.1 Medidas iniciales. |
| `t21-ve-01-p2` | 156 | OK, reescrita | Aclaración: «aunque el motor no suene puede estar encendido». Se quitan el «Que» y la coma, y la glosa de la pág. 155 sobre desconectar el encendido (no está en la página citada). |
| `t21-ve-01-p3` | 156 | OK | «Al menos 5 metros». Literal: «deben alejarse al menos 5 metros para garantizar la desconexión del encendido». Igual que la ficha `CPEI-T21-OF-63D1E730`. |
| `t21-ve-01-p4` | 155 | OK, reescrita | Fase rápida: de «En la desconexión de la batería auxiliar de 12/24 V» a **«Desconexión de la batería auxiliar 12/24v»**, como en el recuadro de aislamiento y en `CPEI-T21-OF-028FB48C`. |
| `t21-ve-01-p5` | 140 | OK, reescrita | De una paráfrasis («cable de alto voltaje, diferenciado…») a **«Los cables de alto voltaje se identifican por una protección de color naranja normalizado»** (frase seguida de 1.2 Cables de alimentación). La explicación recupera el resto del párrafo (12/24 voltios y 750 voltios). |
| `t21-ve-01-p6` | 159 | OK, reescrita | De «componentes de alto voltaje… o de gas» a **«Con componentes eléctricos de AV (cables naranja, batería AV…) o gas (depósitos, tuberías…)»**, como en 3.3 Accidente y en `CPEI-T21-OF-0872478D`. |
| `t21-ve-01-p7` | 156 | OK, reescrita | De «Que se produzca un arco eléctrico» a **«Un arco eléctrico»**, fragmento de «puede producirse un arco eléctrico». Igual que `CPEI-T21-OF-7C2C0B9D`. |

## supuesto-t32-vivienda-01 — Humo en la escalera (9 preguntas)

Fuentes: CTE DB SI 5, págs. 36-37; Guía técnica de EPI, Apéndice 4.1, pág. 49; NTP 787, pág. 1. El enunciado da una altura de evacuación descendente de 13 m.

| Id | Cita | Veredicto | Nota |
|---|---|---|---|
| `t32-viv-01-p1` | SI 5, 1.1, pág. 36 | OK | «anchura mínima libre 3,5 m». |
| `t32-viv-01-p2` | SI 5, 1.1, pág. 36 | OK | «altura mínima libre o gálibo 4,5 m». |
| `t32-viv-01-p3` | SI 5, 1.2, pág. 36 | OK, reescrita | De «supera los 9 m» a **«es mayor que 9 m»**, como el DB SI: «Los edificios con una altura de evacuación descendente mayor que 9 m deben disponer de un espacio de maniobra…». |
| `t32-viv-01-p4` | SI 5, 1.2, pág. 36 | OK | 23 m para «edificios de hasta 15 m de altura de evacuación» (este tiene 13 m). La explicación se ajusta a «hasta 15 m», «más de 15 m y hasta 20 m» y «más de 20 m». |
| `t32-viv-01-p5` | SI 5, 1.2, pág. 37 | OK | «debe mantenerse libre de mobiliario urbano, arbolado, jardines, mojones u otros obstáculos». |
| `t32-viv-01-p6` | Guía EPI, selección y uso, pág. 49 | OK | Evitar «el equipo filtrante». Literal: «Se debe evitar el uso de equipos filtrantes en atmósferas con posible deficiencia de oxígeno…». Se quita de la explicación la glosa sobre subir con equipos aislantes autónomos. |
| `t32-viv-01-p7` | NTP 787, 2, pág. 1 | OK, reescrita | De «Un 17 % en volumen» a **«Como mínimo, un 17% en volumen de oxígeno»**, como en la NTP y en `tema13-lote02`. |
| `t32-viv-01-p8` | Guía EPI, tipos de EPR, pág. 49 | OK, reescrita | De «el propio usuario» a **«Una botella a presión portada por el mismo usuario del equipo»**, como en la Guía y en la ficha ya publicada del T13. |
| `t32-viv-01-p9` | Guía EPI, selección y uso, pág. 49 | OK | «La presencia de vello facial, cicatrices, etc.» es fragmento seguido. |

## supuesto-t33-agua-01 — BIE e hidrante de una nave (8 preguntas)

Fuente: RIPCI, anexo I, sección 1.ª, apartados 2 (abastecimiento), 3 (hidrantes) y 5 (BIE). El enunciado da manguera plana de 45 mm y 20 m (el máximo del apartado 5.3) e hidrante urbano solo para llenado de camiones, alimentado por depósito propio. Se trabaja con los valores mínimos del reglamento.

| Id | Apartado | Veredicto | Nota |
|---|---|---|---|
| `t33-agua-01-p1` | 5.3 | OK | Radio de acción = longitud de la manguera incrementada en 5 m → 20 + 5 = 25 m. El «+ 5 m» y el máximo de 20 m para manguera plana están en el RIPCI; el 20 m también lo da el enunciado. |
| `t33-agua-01-p2` | 5.3 | OK | «la separación máxima entre cada BIE y su más cercana será de 50 m». |
| `t33-agua-01-p3` | 5.3 | OK | «Se situará siempre una BIE a una distancia máxima de 5 metros de distancia de cada salida de sector de incendio, medida sobre un recorrido de evacuación». |
| `t33-agua-01-p4` | 5.4 | OK | BIE de manguera plana (45 mm): caudal mínimo 160 l/min, «lo cual para el caso de K=85 implica tener una presión mínima a la entrada de 3,5 bar (350 kPa)». |
| `t33-agua-01-p5` | 5.4 y 2 | OK | «durante una hora como mínimo, el caudal descargado por las dos hidráulicamente más desfavorables» × 160 l/min → 2 × 160 × 60 = 19.200 l. El apartado 2 exige asegurar caudal y presión «durante el tiempo de autonomía requerido». La hora = 60 min es conversión de unidad, no un número inventado. |
| `t33-agua-01-p6` | 3.3 | OK, pregunta acotada | «La distancia de recorrido real, medida horizontalmente, a cualquier hidrante, será inferior a 100 m en zonas urbanas». Se quita «como máximo» de la pregunta (la fuente dice «inferior a», no «igual o menor»). Respuesta: «Inferior a 100 m». |
| `t33-agua-01-p7` | 3.3 | OK | En zonas urbanas, si el único uso previsto es el llenado de camiones, «la presión mínima requerida será 100 kPa (1 kg/cm2) en la boca de salida». |
| `t33-agua-01-p8` | 3.3 y 3.4 | OK | «El caudal ininterrumpido mínimo a suministrar por cada boca… será de 500 l/min» y, si hay depósitos para hidrantes de llenado, «una autonomía de, al menos, 60 minutos». Con una sola boca: 500 × 60 = 30.000 l. |

Ninguna pregunta se ha dejado fuera: todas las cifras salen del RIPCI citado y la aritmética solo combina esas cifras con el enunciado.

## Qué no se publica

- Lote 2 (`supuesto-t9-hidrostatica-01`, `supuesto-t9-pascal-arquimedes-01`, `supuesto-t9-caudal-01`, `supuesto-t9-bernoulli-perdidas-01`, `supuesto-t9-descarga-chorro-01`, `supuesto-t9-bombeo-01`, `supuesto-t22-poleas-01`): otra pieza.
- `CPEI-T25-OF-5C738625` (errata «-0-0-» del BOE): decisión pendiente de José; no se ha tocado.
