-- 64_solape_conceptos_entrenar.sql (#299)
-- Lo que el alumno acaba de acertar en «Estudiar» (conceptos) deja de salirle como pregunta «nueva»
-- en Entrenar y en Por temas. Los dos motores guardan su memoria en tablas distintas y no se consultaban.
--
-- Regla (contrato del 12/11 en #299): no se ofrece como NUEVA la pregunta Q si, para ese alumno y concepto:
--   * es la última pregunta del concepto (last_question_id), la nota vigente es >= 3 y el repaso aún no toca;
--   * y el último TEST de Q fue correcto con nota >= 3 (un «lo recuerdo» no tapa un test fallado).
-- No cambia: repasos vencidos, críticas y ya vistas (siguen saliendo), las demás variantes del concepto,
-- FSRS, fechas, firmas ni permisos. Si no queda nada más, la tanda sale más corta: no se rellena con Q.
--
-- Número: 62 lo usó la PR #326 (cerrada) y 63 la #336 (cerrada, pero su función ya está en producción).
-- Parchea por reemplazo de texto con huella antes y después; aborta si algo no coincide.
-- Requiere la 59, la 60 y la 61. Deshacer: 64_solape_conceptos_entrenar_down.sql
-- Producción: solo con el «sí» escrito de JM.

CREATE INDEX IF NOT EXISTS concept_events_ultimo_test_idx
  ON public.concept_events (user_id, concept_id, question_id, created_at DESC, id DESC)
  WHERE kind = 'test';

-- Se calcula una vez por sesión (no una vez por pregunta del banco).
CREATE OR REPLACE FUNCTION public._recien_acertadas_en_conceptos(p_user uuid)
RETURNS SETOF bigint
LANGUAGE sql STABLE
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT cs.last_question_id
    FROM public.user_concept_state cs
    JOIN public.questions q ON q.id = cs.last_question_id AND q.concept_id = cs.concept_id
    JOIN LATERAL (
      SELECT ev.correct, ev.grade
        FROM public.concept_events ev
       WHERE ev.user_id = cs.user_id AND ev.concept_id = cs.concept_id
         AND ev.question_id = cs.last_question_id AND ev.kind = 'test'
       ORDER BY ev.created_at DESC, ev.id DESC
       LIMIT 1
    ) ultimo ON ultimo.correct IS TRUE AND ultimo.grade >= 3
   WHERE cs.user_id = p_user AND cs.last_grade >= 3 AND cs.due_at > now();
$$;
-- Interna: solo la usan los dos selectores (SECURITY DEFINER). No se puede llamar desde la API.
REVOKE ALL ON FUNCTION public._recien_acertadas_en_conceptos(uuid) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE d text; n int; h text;
  -- función, huella antes, fragmento, sustituto, huella después
  fns text[][] := ARRAY[
    ['public.get_study_session(integer)', '905f5f0617f90e52fa01d592e9f40efc',
     'AND NOT EXISTS (SELECT 1 FROM user_question_state u WHERE u.question_id = b.qid AND u.user_id = v_uid)',
     'AND NOT EXISTS (SELECT 1 FROM user_question_state u WHERE u.question_id = b.qid AND u.user_id = v_uid)
       AND b.qid NOT IN (SELECT public._recien_acertadas_en_conceptos(v_uid))', '02e418c06f9b37ca4797842e6d194fd0'],
    ['public.get_topic_study_questions(uuid,integer[],integer)', 'ed6553ef3fb73785b56f75fde451c4a8',
     'AND q.topic_id = ANY(p_topic_ids)',
     'AND q.topic_id = ANY(p_topic_ids)
       AND (uqs.user_id IS NOT NULL OR rq.user_id IS NOT NULL
            OR q.id NOT IN (SELECT public._recien_acertadas_en_conceptos(p_user_id)))', 'acc86e2ffee522c7e71ef91e09dd9551']];
BEGIN
  FOR i IN 1..array_length(fns,1) LOOP
    d := pg_get_functiondef(fns[i][1]::regprocedure);
    IF md5(d) <> fns[i][2] THEN
      RAISE EXCEPTION '64: % no es la versión esperada (%); revisar antes de seguir', fns[i][1], md5(d);
    END IF;
    n := (length(d) - length(replace(d, fns[i][3], ''))) / length(fns[i][3]);
    IF n <> 1 THEN RAISE EXCEPTION '64: parche % : coincidencias=% (esperaba 1)', fns[i][1], n; END IF;
    EXECUTE replace(d, fns[i][3], fns[i][4]);
    h := md5(pg_get_functiondef(fns[i][1]::regprocedure));
    IF h <> fns[i][5] THEN RAISE EXCEPTION '64: % queda con huella inesperada (%)', fns[i][1], h; END IF;
  END LOOP;
END $$;
