-- 69 · Total de preguntas publicadas por tema, para que «Temas» muestre el mismo dato en los 40.
-- (La 68 está reservada por la PR #352.)
-- Problema: get_concept_outline solo cuenta las preguntas ligadas a un concepto. El tema 2 mostraba 213
-- cuando tiene 603 practicables, y los temas sin conceptos no mostraban ningún número.
-- Devuelve {"1": 678, "2": 603, …}. Mismo filtro de visibilidad que la práctica (_puede_ver_pregunta),
-- de modo que cada cuenta ve solo el total que puede practicar. Solo lectura; no expone contenido.
-- Marcha atrás: 69_total_preguntas_por_tema_down.sql. La app funciona igual si la función no existe.
CREATE OR REPLACE FUNCTION public.get_topic_question_counts()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH grupos AS (
    -- Se agrupa por concepto antes de comprobar el permiso: una comprobación por concepto, no por pregunta.
    SELECT t.numero, q.concept_id, count(*) AS n
      FROM public.questions q
      JOIN public.topics t ON t.id = q.topic_id AND t.convocatoria_id = 1
     WHERE q.estado = 'publicada'
     GROUP BY t.numero, q.concept_id
  ), totales AS (
    SELECT numero, sum(n)::int AS n FROM grupos
     WHERE public._puede_ver_pregunta(numero, concept_id)
     GROUP BY numero
  )
  SELECT coalesce(jsonb_object_agg(numero::text, n), '{}'::jsonb) FROM totales
$function$;

REVOKE ALL ON FUNCTION public.get_topic_question_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_topic_question_counts() TO anon, authenticated, service_role;
