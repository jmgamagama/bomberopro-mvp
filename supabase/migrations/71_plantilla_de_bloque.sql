-- 71 · Plantilla de bloque: explicación (idea, cómo se conecta, dónde se falla), tablas y secuencias.
-- Misma estructura para todos los temas. Se lee junto con el esquema (70) y con sus mismos permisos: un bloque solo
-- sale si la cuenta puede ver sus líneas. Sin fila publicada, el bloque se ve como hasta ahora.
-- tablas:     [{"titulo": "…", "cab": ["…"], "filas": [["…"]]}]
-- secuencias: [{"titulo": "…", "pasos": ["…"]}]  (en el orden correcto)
-- Marcha atrás: 71_plantilla_de_bloque_down.sql.
CREATE TABLE public.esquema_bloque (
  topic_id   integer NOT NULL REFERENCES public.topics(id),
  documento  text NOT NULL,
  bloque     text NOT NULL,
  idea       text NOT NULL,
  conecta    text NOT NULL,
  fallo      text NOT NULL,
  tablas     jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(tablas) = 'array'),
  secuencias jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(secuencias) = 'array'),
  publicado  boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (topic_id, documento, bloque)
);
ALTER TABLE public.esquema_bloque ENABLE ROW LEVEL SECURITY; -- sin políticas: solo se lee por la función
REVOKE ALL ON public.esquema_bloque FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.esquema_bloque TO service_role;

CREATE OR REPLACE FUNCTION public.get_concept_esquema(p_tema integer)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH base AS (
    SELECT t.id AS topic_id, c.documento, e.bloque, e.bloque_orden, e.orden,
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
    SELECT topic_id, documento, bloque, bloque_orden, jsonb_agg(j ORDER BY orden) AS lineas
      FROM base GROUP BY topic_id, documento, bloque, bloque_orden
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object('documento', b.documento, 'bloque', b.bloque, 'lineas', b.lineas,
                              'idea', x.idea, 'conecta', x.conecta, 'fallo', x.fallo,
                              'tablas', coalesce(x.tablas, '[]'::jsonb), 'secuencias', coalesce(x.secuencias, '[]'::jsonb))
                            ORDER BY b.bloque_orden), '[]'::jsonb)
    FROM bloques b
    LEFT JOIN esquema_bloque x ON x.topic_id = b.topic_id AND x.documento = b.documento AND x.bloque = b.bloque AND x.publicado
$function$;
