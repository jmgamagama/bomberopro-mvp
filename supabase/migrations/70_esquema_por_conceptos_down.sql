-- Marcha atrás de la 70. Borra también las líneas del esquema (la copia de trabajo está en el repositorio privado).
DROP FUNCTION IF EXISTS public.get_temas_con_esquema();
DROP FUNCTION IF EXISTS public.get_concept_esquema(integer);
DROP TABLE IF EXISTS public.concept_esquema;
