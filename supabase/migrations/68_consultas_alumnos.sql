-- Migración 68: el alumno con sesión envía su consulta desde la app, sin abrir el correo.
-- Qué hace: tabla `consultas` (cada alumno solo lee las suyas) y enviar_consulta(), única vía de escritura
-- (con sesión, motivo de la lista, mensaje de 5 a 2000 caracteres, máximo 10 al día).
-- Las consultas se borran si se borra la cuenta. El equipo las lee desde el panel de Supabase.
-- Deshacer: 68_consultas_alumnos_down.sql (borra la tabla y las consultas guardadas).

CREATE TABLE IF NOT EXISTS public.consultas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  motivo text NOT NULL CHECK (motivo IN ('Temario y estudio', 'Tests y simulacros', 'Tarjetas y repasos', 'Pruebas físicas y psicotécnicos')),
  mensaje text NOT NULL CHECK (char_length(mensaje) BETWEEN 5 AND 2000),
  contexto text CHECK (char_length(contexto) <= 120),
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'resuelta')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS consultas_user_idx ON public.consultas (user_id, created_at);
CREATE INDEX IF NOT EXISTS consultas_estado_idx ON public.consultas (estado, created_at);

ALTER TABLE public.consultas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.consultas FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.consultas TO authenticated;
DROP POLICY IF EXISTS consultas_propias ON public.consultas;
CREATE POLICY consultas_propias ON public.consultas
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.enviar_consulta(p_motivo text, p_mensaje text, p_contexto text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_mensaje text := btrim(coalesce(p_mensaje, ''), E' \t\r\n');
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501'; END IF;
  IF p_motivo IS NULL OR p_motivo NOT IN ('Temario y estudio', 'Tests y simulacros', 'Tarjetas y repasos', 'Pruebas físicas y psicotécnicos')
     OR char_length(v_mensaje) NOT BETWEEN 5 AND 2000 THEN
    RAISE EXCEPTION 'invalid_arguments' USING ERRCODE = '22023';
  END IF;
  -- El cerrojo evita que dos envíos a la vez se salten el límite diario.
  PERFORM pg_advisory_xact_lock(hashtextextended('consultas:' || v_uid::text, 0));
  IF (SELECT count(*) FROM consultas WHERE user_id = v_uid AND created_at > now() - interval '1 day') >= 10 THEN
    RAISE EXCEPTION 'rate_limited' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO consultas (user_id, motivo, mensaje, contexto)
  VALUES (v_uid, p_motivo, v_mensaje, left(nullif(btrim(p_contexto), ''), 120));
  RETURN jsonb_build_object('status', 'received');
END $$;
REVOKE ALL ON FUNCTION public.enviar_consulta(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enviar_consulta(text, text, text) TO authenticated;
