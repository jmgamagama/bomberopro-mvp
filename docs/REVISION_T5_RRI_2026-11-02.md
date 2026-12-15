# T5 · Reglamento de Régimen Interno del CPEI: apertura con el texto de 2012 (feat/t5-rri, 02/11/2026)

## Fuentes (BOP de Badajoz)

| Documento | BOP | Anuncio | Qué contiene |
| --- | --- | --- | --- |
| RRI del CPEI, texto único | nº 149, de 06/08/2012 | 5370/2012 (id_anuncio 70559) | Texto completo, arts. 1-48 y disposiciones. Copia en `data/fuentes/BOP-BA-2012-5370`; el anuncio publicado, descargado el 02/11/2026, es idéntico (sha256 `8770a194…`). |
| Aprobación inicial de la modificación puntual del RRI | nº 145, de 01/08/2022 | 3393/2022 (id_anuncio 138343) | Solo la exposición pública: el Consejo de Administración aprobó inicialmente el 21/06/2022 una modificación puntual; 30 días de información pública y, sin reclamaciones, acuerdo definitivo. **No incluye el texto modificado ni dice qué artículos cambian.** |

PDF/HTML guardados fuera del repo en `/workspace/fuentes_t5/` (anuncio 3393/2022 PDF sha256 `47cbb480…`).

## Qué se buscó

- **BOP de Badajoz**: sumarios de todos los días laborables del 02/08/2022 al 02/11/2026 (1.110 boletines),
  buscando «reglamento» o «régimen interno/interior» con CPEI, Consorcio o Incendios; además, todos los anuncios de la
  sección del CPEI de agosto de 2022 a diciembre de 2023, y el buscador de edictos por asunto. No hay aprobación
  definitiva ni texto del RRI modificado. Lo posterior del CPEI son otros reglamentos: Grupos Operativos Especiales
  de Emergencia (inicial 12/05/2023, anuncio 2592/2023; definitiva 29/08/2023, anuncio 4782/2023), Gestión de
  Servicios Extraordinarios (12/05/2023 y 29/08/2023) y gestión de servicios fuera de la jornada (23/10/2025, anuncio 4466/2025).
- **Web del CPEI / Diputación**: solo enlaza `reglamento_consorcio.pdf` (edición de octubre de 2006). El orden del día
  del Pleno de 28/06/2022 (punto 9) solo «da cuenta» de la modificación parcial.
- **Drive de José (tres cuentas), incluida la carpeta GoodNotes**: copias del reglamento y apuntes anteriores a 2022;
  ningún texto de la modificación de 21/06/2022. Material privado: no entra en el repo.

## Decisión

José (02/11/2026): si no aparece la modificación, abrir el T5 con la base de 2012 y un aviso de revisión. Texto del
aviso (src/data/avisosRevisionTema.ts), visible en la lista de recuerdo, en las fichas y en el material del tema 5:

> Texto de 2012 (BOP nº 149, 6/8/2012). El Consejo de Administración del CPEI aprobó el 21/06/2022 una modificación
> puntual (BOP nº 145, 1/8/2022) cuyo texto no se ha publicado: pendiente de revisión

## Cotejo

`python3 scripts/verificar-t5-rri.py --online` (solo lectura): exige que la respuesta y la cita de cada ficha estén
enteras y seguidas en el artículo citado (solo se admite la mayúscula inicial de la respuesta; las viñetas «* » de
las listas son formato) y que el enlace apunte a ese artículo. Resultado: **28 de 28**. Cambios:

- CPEI-T05-OF-4CA113DF (categorías, art. 6.2): la cita copiaba el párrafo 6.1; pasa al párrafo literal del 6.2.
- CPEI-T05-OF-BE97510E (promoción interna, art. 9): la cita y el enlace eran del art. 8; pasan al párrafo literal del art. 9 (`#a9`).
- Las 28 fuentes citan ahora «BOP Badajoz nº 149, de 06/08/2012, anuncio 5370/2012 (texto único)» y el artículo.

Ninguna ficha queda oculta. `tema5` pasa a «revisado»; total visible 3.296 → **3.324**. Queda «En preparación» solo T19 (excluido).
Los conceptos por niveles de #208 (`data/rri-cpei`, se cargan en Supabase) no se tocan.

## Pendiente

Conseguir el texto de la modificación de 2022 (expediente en la Secretaría del CPEI) y revisar los artículos afectados;
entonces quitar el aviso del tema 5.
