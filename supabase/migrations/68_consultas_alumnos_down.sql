-- Deshacer la migración 68. Borra también las consultas guardadas.
DROP FUNCTION IF EXISTS public.enviar_consulta(text, text, text);
DROP TABLE IF EXISTS public.consultas;
