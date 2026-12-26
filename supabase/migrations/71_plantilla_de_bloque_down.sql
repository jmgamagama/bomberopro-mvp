-- Deshace 71: vuelve a la lectura de la 70 y borra las explicaciones.
CREATE OR REPLACE FUNCTION public.get_concept_esquema(p_tema integer)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH base AS (
    SELECT c.documento, e.bloque, e.bloque_orden, e.orden,
           jsonb_build_object('id', c.id, 'linea', e.linea, 'imprescindible', e.imprescindible,
             'respuesta', c.respuesta, 'desarrollo', e.desarrollo, 'trampa', e.trampa,
             'cita', c.cita, 'fuente', c.fuente, 'pagina', c.pagina,
             'estado', public.concept_visible_state(s.stability, coalesce(s.reps, 0), coalesce(s.lapses, 0),
                                                    s.last_review_at, s.last_grade, now()),
             'cuenta_si', CASE
               WHEN s.stability IS NULL THEN true
               WHEN s.verificar_pendiente AND EXISTS (
                 SELECT 1 FROM questions q WHERE q.concept_id = c.id AND q.estado = 'publicada'
                    AND NOT EXISTS (SELECT 1 FROM question_reports r WHERE r.question_id = q.id
                                       AND r.user_id = auth.uid() AND r.categoria <> 'otro')) THEN false
               ELSE s.due_at <= now() OR (s.verificar_pendiente AND s.last_review_at <= now() - interval '20 hours') END,
             'cuenta_no', s.stability IS NULL OR s.last_grade <> 1 OR s.due_at <= now()) AS j
      FROM concept_esquema e
      JOIN concepts c ON c.id = e.concept_id AND c.estado = 'publicado'
      JOIN topics t ON t.id = c.topic_id AND t.convocatoria_id = 1 AND t.numero = p_tema
      LEFT JOIN user_concept_state s ON s.concept_id = c.id AND s.user_id = auth.uid()
     WHERE e.publicado AND auth.uid() IS NOT NULL AND public._puede_ver_concepto(t.numero, c.documento)
  ), bloques AS (
    SELECT documento, bloque, bloque_orden, jsonb_agg(j ORDER BY orden) AS lineas
      FROM base GROUP BY documento, bloque, bloque_orden
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object('documento', documento, 'bloque', bloque, 'lineas', lineas)
                            ORDER BY bloque_orden), '[]'::jsonb) FROM bloques
$function$;

DROP TABLE public.esquema_bloque;
