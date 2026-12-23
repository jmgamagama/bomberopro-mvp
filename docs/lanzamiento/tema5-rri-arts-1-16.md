# Paquete · Tema 5 (Reglamento de Régimen Interno del CPEI), arts. 1-48 (completo)

Estado: **LISTO para aprobar**. Va como una fila de `docs/LANZAMIENTO.md`. Fecha: 01/11/2026 (ampliado con los arts. 23-48); filtro de calidad aplicado el 23/12/2026.

## Qué cambia en producción
- Se publican 259 conceptos y 777 preguntas nuevas (259 por nivel). Fuente: BOP de Badajoz n.º 149/2012.
  - Arts. 1-16: 54 conceptos y 162 preguntas (PR #208, ya fusionada).
  - Arts. 17-22: 51 conceptos y 153 preguntas (rama `claude/project-thread-tlkef6`).
  - Arts. 35-48: 84 conceptos y 252 preguntas (misma rama). Incluye las 40 faltas del art. 35, que cayó en el examen de 2023.
  - Arts. 23-34: 70 conceptos y 210 preguntas (misma rama). Uniformidad, parques, funcionamiento, deberes y responsabilidad.
- 154 preguntas que ya estaban publicadas se ligan a su concepto con nivel 2 (33 de los arts. 1-16, 18 de los arts. 17-22, 70 de los arts. 23-34 y 33 de los arts. 35-48). Antes del cambio, el valor anterior se guarda en `qa_changes_20260923`.
- 7 preguntas duplicadas se despublican, con registro: 7002, 12293, 12296, 6993, 6995, 6996 y 6997.
- No hay migraciones. Solo datos y un cambio del cargador (`scripts/cargar_conceptos.py`), que no se ejecuta en la app: muestra «Art. 35 (faltas graves, n.º 12)» en las listas del art. 35.
- Requisito: la PR #212 (arts. 17-48) ya está fusionada; falta fusionar la corrección de la revisión de Codex (capítulos de los arts. 23-48 y una pregunta del art. 25).

## Pasos, en este orden (tema 5 resuelto por número, nunca por id)
1. Carga de contenido ya publicado:
   - `python3 scripts/cargar_conceptos.py data/rri-cpei/caps-i-ii.json --estado publicado --compacto`
   - `python3 scripts/cargar_conceptos.py data/rri-cpei/cap-iii-arts-13-16.json --estado publicado --compacto`
   - `python3 scripts/cargar_conceptos.py data/rri-cpei/cap-iii-arts-17-22.json --estado publicado --compacto`
   - `python3 scripts/cargar_conceptos.py data/rri-cpei/caps-iv-vii-arts-23-34.json --estado publicado --compacto`
   - `python3 scripts/cargar_conceptos.py data/rri-cpei/cap-iii-arts-35-48.json --estado publicado --compacto`
   - Va en tramos: primero los conceptos y después las preguntas por lotes de ≈40; se comprueba antes en memoria que los tramos dan la misma huella que la carga entera. Es idempotente: el art. 1, que ya está en borrador desde el 31/10, se sobrescribe.
2. Vínculos:
   - `python3 scripts/aplicar_vinculos.py data/rri-cpei/vinculos-produccion-caps-i-ii.json`
   - `python3 scripts/aplicar_vinculos.py data/rri-cpei/vinculos-produccion-cap-iii-arts-13-16.json`
   - `python3 scripts/aplicar_vinculos.py data/rri-cpei/vinculos-produccion-cap-iii-arts-17-22.json`
   - `python3 scripts/aplicar_vinculos.py data/rri-cpei/vinculos-produccion-caps-iv-vii-arts-23-34.json`
   - `python3 scripts/aplicar_vinculos.py data/rri-cpei/vinculos-produccion-cap-iii-arts-35-48.json`
3. Comprobación (lectura). Debe dar exactamente:
   - 777 preguntas `RRI:%` publicadas y 259 conceptos `RRI-%` publicados.
   - md5 de preguntas `cfbb813dac5f04a17b318d8cb8579a1a` y md5 de conceptos `17ca49c8d765a2efe57e6b79960687d3` (consultas en «Huella»).
   - 154 preguntas antiguas con `concept_id like 'RRI-%'` y nivel 2.
   - 7 duplicadas con estado `duplicada`.

## Comprobado
- 23/12: filtro de calidad de la ruta (fuente exacta, una sola respuesta válida, opciones creíbles).
  - 43 preguntas de nivel 1 eran «¿…? Sí / No» con «Sí» correcto: se reformulan como afirmaciones falsas con la respuesta «No, <lo que dice el BOP>». El reparto Sí/No del banco pasa de 171/44 a 141/97, así que la forma ya no delata la respuesta.
  - En el art. 35, la pregunta de nivel 1 cambia la categoría (muy grave preguntada como grave, grave como leve y leve como grave).
  - Un distractor de nivel 2 (art. 22.1) se sustituye porque era absoluto.
  - Validador OK, revisión ciega independiente de las preguntas cambiadas al 100 %. Staging actualizado (`UPDATE` por `hash_dedupe`, 0 filas nuevas): huella de preguntas `cfbb813d…`, igual que la carga en memoria; conceptos sin cambios.
- 05/11: corrección de la revisión de Codex. Las etiquetas de capítulo pasan a «Caps. IV-VIII» (arts. 23-34) y «Caps. VIII-XI» (arts. 35-48); antes ponían «Cap. IV-VII» y «Cap. III». La pregunta de nivel 3 sobre el Parque Comarcal (art. 25.b) se reescribió porque el Central también podía defenderse; la revisión ciega la da por inequívoca. Huella de preguntas nueva.
- Staging (`fxhvgvehhekqeqpkxtrm`), 31/10 y 01/11 (arts. 23-34 cargados el 01/11 en 7 tramos, misma huella que la carga entera en memoria):
  - Carga completa de los cinco bloques en estado publicado: 777/777 preguntas y 259 conceptos, sin órdenes repetidos.
  - Huella idéntica a una carga independiente en Postgres en memoria hecha desde el repo (preguntas y conceptos).
  - La huella ordena con `COLLATE "C"`: staging y producción usan `en_US.UTF-8`, que ordena distinto los ids con guiones y daría otro md5 con los mismos datos.
- Los vínculos no pueden ensayarse en staging, porque no tiene los ids reales. Se cubren así:
  - Prueba `supabase/tests/vinculos_rri_cpei.pglite.mjs` con los cinco bloques (3/3).
  - Precomprobación en producción, de solo lectura (31/10 y 01/11): las 161 preguntas afectadas (36 + 18 + 74 + 33) existen, están publicadas y no tienen concepto.
- Contenido: validador OK y revisión ciega al 100 % (150/150, 45/45, 153/153, 210/210 y 252/252). Ver `data/rri-cpei/*_calidad.md`.

## Vuelta atrás
```sql
BEGIN;
-- 1) Ocultar lo nuevo (no se borra nada)
UPDATE public.questions SET estado = 'borrador' WHERE hash_dedupe LIKE 'RRI:%';
UPDATE public.concepts  SET estado = 'borrador' WHERE id LIKE 'RRI-%';
-- 2) Deshacer vínculos y duplicadas con el registro
UPDATE public.questions q SET concept_id = NULLIF(split_part(l.valor_anterior,'|',1),''),
       nivel = NULLIF(split_part(l.valor_anterior,'|',2),'')::int
  FROM public.qa_changes_20260923 l
 WHERE l.question_id = q.id AND l.campo = 'concept_id|nivel' AND l.motivo LIKE 'revisión arts. % RRI CPEI%';
UPDATE public.questions q SET estado = l.valor_anterior
  FROM public.qa_changes_20260923 l
 WHERE l.question_id = q.id AND l.campo = 'estado' AND l.motivo LIKE 'revisión arts. % RRI CPEI%';
COMMIT;
```

## Huella
```sql
SELECT md5(string_agg(hash_dedupe || enunciado || opciones::text || correcta || nivel::text || concept_id, '' ORDER BY hash_dedupe COLLATE "C"))
  FROM public.questions WHERE hash_dedupe LIKE 'RRI:%';
SELECT md5(string_agg(id || orden::text || cita, '' ORDER BY id COLLATE "C")) FROM public.concepts WHERE id LIKE 'RRI-%';
```
