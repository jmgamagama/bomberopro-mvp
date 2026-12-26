-- 70 · Esquema por conceptos: una línea por concepto, agrupada en bloques, con el dato clave en **negrita**.
-- (La 68 está reservada por la PR #352.)
-- El texto vive en la base de datos, no en public/material: el de los temas internos (38-40) no puede ir en el
-- repositorio público y debe respetar el plan de cada cuenta. Nada se ve hasta poner publicado = true.
-- No toca el motor de repasos: «lo sabía / no lo sabía» usa record_concept_event, que ya existe.
-- El esquema se puede abrir cuando se quiera, así que la lectura dice qué respuestas cuentan como repaso:
--   cuenta_si: concepto sin evaluar o ya vencido. Si hay un «Lo sabía» pendiente de verificar con test (19) y el
--     concepto tiene pregunta, no cuenta: lo comprueba el test de «Estudiar», y repetir aquí lo retrasaría 20 h.
--     Sin pregunta, la verificación es otra tarjeta, a las 20 h, igual que en _concept_session.
--   cuenta_no: siempre, salvo que ya conste como fallo y aún no haya vencido (no suma dos olvidos por uno).
-- Marcha atrás: 70_esquema_por_conceptos_down.sql.
CREATE TABLE public.concept_esquema (
  concept_id     text PRIMARY KEY REFERENCES public.concepts(id),
  bloque         text NOT NULL,
  bloque_orden   integer NOT NULL,
  orden          integer NOT NULL,
  imprescindible boolean NOT NULL DEFAULT false,
  linea          text NOT NULL CHECK (linea LIKE '%**%**%'),
  desarrollo     text,
  trampa         text,
  publicado      boolean NOT NULL DEFAULT false,
  updated_at     timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.concept_esquema ENABLE ROW LEVEL SECURITY; -- sin políticas: solo se lee por las funciones
REVOKE ALL ON public.concept_esquema FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.concept_esquema TO service_role;

-- Líneas visibles para la cuenta actual. Sin sesión no devuelve nada (la línea contiene la respuesta).
CREATE FUNCTION public.get_concept_esquema(p_tema integer)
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

-- Temas con esquema para la cuenta actual, p. ej. [38,40]. Decide si «Temas» enseña el botón.
CREATE FUNCTION public.get_temas_con_esquema()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH docs AS (
    SELECT DISTINCT t.numero, c.documento
      FROM concept_esquema e
      JOIN concepts c ON c.id = e.concept_id AND c.estado = 'publicado'
      JOIN topics t ON t.id = c.topic_id AND t.convocatoria_id = 1
     WHERE e.publicado AND auth.uid() IS NOT NULL
  )
  SELECT coalesce(jsonb_agg(DISTINCT numero), '[]'::jsonb) FROM docs WHERE public._puede_ver_concepto(numero, documento)
$function$;

REVOKE ALL ON FUNCTION public.get_concept_esquema(integer), public.get_temas_con_esquema() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_concept_esquema(integer), public.get_temas_con_esquema() TO authenticated, service_role;
