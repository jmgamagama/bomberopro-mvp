# T9 · EUR-Lex, MITECO/IDAE y fórmulas de la NTP 362 (feat/t9-fuentes-ue, 02/11/2026)

Decisiones de José (delegadas en Academia):
- EUR-Lex y MITECO se aceptan como fuentes oficiales.
- IDAE solo si el texto se verifica **al pie de la letra**.
- Las 3 fórmulas de la NTP 362 (velocidad de salida, caudal másico por orificio y alcance del chorro) se transcriben **a mano desde la imagen del PDF del INSST**, citando la página.

## Documentos vigentes cotejados (descargados el 02/11/2026, 11:26-11:28 CET)

| Doc | URL | sha256 | Nota |
|---|---|---|---|
| IDAE_BOMBAS | https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/Eficiencia/RITE/documentosreconocidosrite/Gu%C3%ADas%20t%C3%A9cnicas/Guia_Bombas_Ventiladores.pdf | `d9fa0d48…3a37cf` | Guía técnica IDAE «Selección de equipos de transporte de fluidos», jun. 2012 (documento reconocido del RITE). Idéntica a la copia de `/workspace/fuentes_oficiales/tema09/guia_bombas.pdf`. |
| R547 | https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:02012R0547-20170109 | `b1a9c0ed…cd5c` (XHTML) | eur-lex.europa.eu responde 202/403 a descargas automáticas; el mismo texto consolidado se bajó de la Oficina de Publicaciones (`publications.europa.eu/resource/celex/02012R0547-20170109` → cellar `a0172def-…0022.02/DOC_1`, «TEXTO consolidado: 32012R0547 — ES — 09.01.2017»). La consulta SPARQL del cellar solo da ese consolidado y ningún acto derogatorio: es el vigente. |
| NTP362 | https://www.insst.es/documents/94886/7875530/ntp_362.pdf | `eb02abf2…de2e0` | Mismo PDF que feat/t9-ntp362. |

Copias locales (no van al repo): `/workspace/fuentes_t9_ue/` (IDAE_BOMBAS.pdf, R547.html, R547.txt) y `/workspace/fuentes_insst/NTP362.pdf`.

## Método

`scripts/verificar-fichas-literal.py` admite ahora:
- **IDAE/MITECO**: `miteco.gob.es/…/Guia_Bombas_Ventiladores.pdf#page=N` → la respuesta entera y seguida en la pág. N del PDF (o siguiendo en la N+1), tras normalizar. Sin coincidencia difusa.
- **EUR-Lex**: `eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:02012R0547-20170109` → la respuesta entera en el texto consolidado.
- **TRANSCRITAS** (3 fórmulas NTP 362): la respuesta tiene que ser exactamente la transcripción registrada y su forma aplanada tiene que estar en la capa de texto de la página citada (comprobación cruzada imagen ↔ capa de texto).

`verificar-t9-ntp362.py` e `verificar-insst-lotes.py` usan la misma tabla TRANSCRITAS.

## Fórmulas de la NTP 362 (transcritas desde la imagen a 300 ppp)

| Ficha | Pág. PDF | Imagen (lo que se ve) | Capa de texto | Respuesta |
|---|---|---|---|---|
| 0F2FD506 velocidad de salida | 3 | v₂ = [2 (pₕ - pₐ) ρ⁻¹ + 2 gh]^1/2 (exponente 1/2 volado) | `v2 = [2 (ph - pa) ρ -1 + 2 gh]1/2` | `v2 = [2 (ph − pa) ρ^-1 + 2 gh]^(1/2)` |
| D493D3E9 caudal másico (pₕ = pₐ) | 3 | Qₘ = C_d Aρ(2gh)^1/2 | `Qm = Cd Aρ(2gh)1/2` | `Qm = Cd Aρ(2gh)^(1/2)` |
| B4A1C5E5 alcance del chorro | 7 (deducción x = vt, y = gt²/2 en la 6) | x = v (2y/g)^1/2 | `x = v (2y/g)1/2` | `x = v (2y/g)^(1/2)` |

Las preguntas se acotan a lo que dice el PDF: la de velocidad pide la expresión general v₂ (el PDF no escribe la forma con pₕ = pₐ para la velocidad); la del caudal, el caso pₕ = pₐ. La cita enlaza a `ntp_362.pdf#page=3` y `#page=7`.

## Resultado

- Se abren **43** fichas del T9: 3 fórmulas NTP 362, **38 de 52 IDAE** (todas reescritas a la letra del PDF; 9 con la pregunta acotada al texto) y **2 de 2 EUR-Lex** (BEP: anexo I, punto 3; exclusión de las bombas contra incendios: art. 1.2.b), ambas reescritas al literal).
- **T9: 25 → 68 de 84** visibles; sigue **pendiente**. **Total visible para el alumno: 2.886 → 2.929.** En la pestaña: «T968».
- Siguen ocultas **16**: 14 IDAE no verificables al pie de la letra y 2 BOE ya ocultas antes (no tocadas).

### Ocultas, con motivo (02/11/2026)

> **Actualización 08/11/2026 (feat/t9-ocultas):** las 16 se abren (fórmulas transcritas desde la imagen, fragmentos literales de tabla y lista, y A83C1878 con la pregunta acotada al párrafo monobloc). T9 84 de 84, revisado; total visible 3.345. Ver `docs/REVISION_T9_OCULTAS_2026-11-08.md`.

- `CPEI-T09-OF-7FF3307F`: la respuesta no está literal en el bloque citado
- `CPEI-T09-OF-3909180C`: la respuesta no está literal en el bloque citado
- `CPEI-T09-OF-B76CA198`: pág. 101 (PDF 103): los datos están en la nomenclatura con los símbolos griegos sustituidos en la capa de texto («r = 1.000 kg/m3», «m = 0,001 Pa.s»); no hay literal fiable
- `CPEI-T09-OF-E8EFF948`: pág. 11: los tres modos son viñetas con fórmulas («Energía de presión: epr = p p ρ»…); no hay una frase literal seguida que responda
- `CPEI-T09-OF-BDF2E465`: pág. 11: solo está como fórmula (Hp = p/ρg + z + v²/2g) con subíndices y exponentes aplanados en la capa de texto
- `CPEI-T09-OF-3D462C54`: pág. 65: la presión dinámica solo está como fórmula (pD = ½ ρ v²) aplanada en la capa de texto
- `CPEI-T09-OF-E4B6B464`: pág. 65: la presión total solo está como fórmula (pT = pE + ½ ρ v² = pE + pD); el texto no la define con palabras
- `CPEI-T09-OF-DC6F3830`: pág. 12: la expresión de pérdidas primarias es una fórmula (HL,tub = f L/D v²/2g) partida en la capa de texto
- `CPEI-T09-OF-33B3CFC6`: pág. 13: Re solo está como fórmula (Re = ρvD/µ) partida en la capa de texto
- `CPEI-T09-OF-A83C1878`: pág. 8: «equipos contra incendios» aparece en dos párrafos distintos (monobloc y bancada); no hay una frase literal que dé los dos tipos
- `CPEI-T09-OF-B1A1B860`: pág. 13: Hm solo está como fórmula con subíndices y exponentes aplanados
- `CPEI-T09-OF-E07CE23D`: pág. 14: Pf = ρgQHm solo está como fórmula con ρ y el punto de m aplanados
- `CPEI-T09-OF-26003FD5`: pág. 17: las tres viñetas son literales a ojo, pero la capa de texto las intercala con la columna derecha («p x = pe – ε …»); el script no lo confirma y no se abre
- `CPEI-T09-OF-2A9527A7`: pág. 18: el dato es una fila de la tabla 3.1 (20 °C · 2.344,2 Pa · 0,24 m c.a.); no hay frase literal
- `CPEI-T09-OF-22662AE4`: pág. 19: NPSH solo está como fórmula aplanada en la capa de texto
- `CPEI-T09-OF-CD08AC5B`: pág. 27: el caudal, la altura y la potencia están en tres líneas separadas por fórmulas («el caudal se divide por 2» … «la potencia se divide por 8»); no hay literal seguido

El detalle por ficha está en `data/verificacion/abrir-t32-t9-t15.json` (`mazos.tema9`, `t9_fuentes_ue`).
