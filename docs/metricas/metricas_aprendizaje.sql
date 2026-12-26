-- Métricas de aprendizaje de BomberoPro (solo lectura). Definición y objetivos: docs/metricas/METRICAS_APRENDIZAJE.md
-- Se ejecuta en el SQL Editor de Supabase (o por la conexión de Claude) y devuelve una fila por semana ISO.
-- No devuelve datos personales: solo agregados. Excluye las cuentas de prueba (*.invalid, *.test, example.*).
--
-- Columnas:
--   alumnos                 alumnos con al menos un evento de estudio esa semana
--   recuerdo_7d / n_7d      % de preguntas de comprobación acertadas cuando el concepto se había visto por
--                           última vez hace 5-10 días (recuerdo real a ~1 semana) y cuántas hubo
--   recuerdo_30d / n_30d    lo mismo a 21-45 días (recuerdo a ~1 mes)
--   prevision_7d/30d        recuerdo medio que predecía FSRS para esas mismas preguntas (calibración:
--                           si la previsión supera mucho al recuerdo real, el motor espacia de más)
--   aciertos_min            aciertos por minuto de estudio activo (tiempo hasta responder, pestaña visible)
--   primera_tras_ficha      % de acierto en la primera pregunta de un concepto leído en la última hora
--   ficha_seg_mediana       segundos que pasa el alumno en una ficha nueva (lectura)
--   sesiones_terminadas     % de sesiones por conceptos empezadas que se terminan
--   examen_cubierto_med     mediana entre alumnos de «Examen cubierto» (preguntas de 50) al día de hoy
WITH pruebas AS (
  SELECT u.id FROM auth.users u
   WHERE u.email ILIKE '%.invalid' OR u.email ILIKE '%.test' OR u.email ILIKE '%@example.%'
),
ev AS (
  SELECT e.*, date_trunc('week', e.created_at)::date AS semana,
         lag(e.created_at) OVER w AS prev_at,
         count(*) FILTER (WHERE e.grade IS NOT NULL) OVER (PARTITION BY e.user_id, e.concept_id ORDER BY e.created_at, e.id
                                                           ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS notas_previas,
         max(e.created_at) FILTER (WHERE e.kind = 'ficha') OVER (PARTITION BY e.user_id, e.concept_id ORDER BY e.created_at, e.id) AS ficha_at
    FROM public.concept_events e
   WHERE e.user_id NOT IN (SELECT id FROM pruebas)
  WINDOW w AS (PARTITION BY e.user_id, e.concept_id ORDER BY e.created_at, e.id)
),
t AS (
  SELECT ev.*, extract(epoch FROM ev.created_at - ev.prev_at) / 86400.0 AS dias FROM ev
),
semanal AS (
  SELECT semana,
    count(DISTINCT user_id) AS alumnos,
    round(100 * avg(correct::int) FILTER (WHERE kind = 'test' AND dias BETWEEN 5 AND 10)) AS recuerdo_7d,
    count(*) FILTER (WHERE kind = 'test' AND dias BETWEEN 5 AND 10) AS n_7d,
    round(100 * avg(r_before) FILTER (WHERE kind = 'test' AND dias BETWEEN 5 AND 10)) AS prevision_7d,
    round(100 * avg(correct::int) FILTER (WHERE kind = 'test' AND dias BETWEEN 21 AND 45)) AS recuerdo_30d,
    count(*) FILTER (WHERE kind = 'test' AND dias BETWEEN 21 AND 45) AS n_30d,
    round(100 * avg(r_before) FILTER (WHERE kind = 'test' AND dias BETWEEN 21 AND 45)) AS prevision_30d,
    round((count(*) FILTER (WHERE kind = 'test' AND correct AND response_ms IS NOT NULL)
           / nullif(sum(response_ms) FILTER (WHERE kind = 'test' AND response_ms IS NOT NULL) / 60000.0, 0))::numeric, 2) AS aciertos_min,
    round(100 * avg(correct::int) FILTER (WHERE kind = 'test' AND notas_previas = 0
                                           AND ficha_at > created_at - interval '1 hour')) AS primera_tras_ficha,
    round((percentile_cont(0.5) WITHIN GROUP (ORDER BY response_ms) FILTER (WHERE kind = 'ficha') / 1000.0)::numeric, 1) AS ficha_seg_mediana
  FROM t GROUP BY semana
),
ses AS (
  SELECT date_trunc('week', s.iniciada_at)::date AS semana,
         round(100.0 * count(s.finalizada_at) / nullif(count(*), 0)) AS sesiones_terminadas
    FROM public.study_sessions s
   WHERE s.modo = 'conceptos' AND s.user_id NOT IN (SELECT id FROM pruebas)
   GROUP BY 1
),
cubierto AS (
  SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY (public._exam_coverage(x.user_id, now())->>'cubierto')::numeric) AS med
    FROM (SELECT DISTINCT user_id FROM public.concept_events WHERE user_id NOT IN (SELECT id FROM pruebas)) x
)
SELECT s.*, ses.sesiones_terminadas, round((SELECT med FROM cubierto)::numeric, 1) AS examen_cubierto_med
  FROM semanal s LEFT JOIN ses USING (semana)
 ORDER BY s.semana DESC;
