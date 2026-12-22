-- 64 down: restaura exactamente las funciones anteriores (huellas 905f5f06… y ed6553ef…).
-- No toca respuestas, progreso ni repasos guardados.
DO $$
DECLARE d text; n int; h text;
  -- función, huella antes, fragmento, sustituto, huella después
  fns text[][] := ARRAY[
    ['public.get_study_session(integer)', '02e418c06f9b37ca4797842e6d194fd0',
     'AND NOT EXISTS (SELECT 1 FROM user_question_state u WHERE u.question_id = b.qid AND u.user_id = v_uid)
       AND b.qid NOT IN (SELECT public._recien_acertadas_en_conceptos(v_uid))',
     'AND NOT EXISTS (SELECT 1 FROM user_question_state u WHERE u.question_id = b.qid AND u.user_id = v_uid)', '905f5f0617f90e52fa01d592e9f40efc'],
    ['public.get_topic_study_questions(uuid,integer[],integer)', 'acc86e2ffee522c7e71ef91e09dd9551',
     'AND q.topic_id = ANY(p_topic_ids)
       AND (uqs.user_id IS NOT NULL OR rq.user_id IS NOT NULL
            OR q.id NOT IN (SELECT public._recien_acertadas_en_conceptos(p_user_id)))',
     'AND q.topic_id = ANY(p_topic_ids)', 'ed6553ef3fb73785b56f75fde451c4a8']];
BEGIN
  FOR i IN 1..array_length(fns,1) LOOP
    d := pg_get_functiondef(fns[i][1]::regprocedure);
    IF md5(d) <> fns[i][2] THEN
      RAISE EXCEPTION '64 down: % no es la versión esperada (%); revisar antes de seguir', fns[i][1], md5(d);
    END IF;
    n := (length(d) - length(replace(d, fns[i][3], ''))) / length(fns[i][3]);
    IF n <> 1 THEN RAISE EXCEPTION '64 down: parche % : coincidencias=% (esperaba 1)', fns[i][1], n; END IF;
    EXECUTE replace(d, fns[i][3], fns[i][4]);
    h := md5(pg_get_functiondef(fns[i][1]::regprocedure));
    IF h <> fns[i][5] THEN RAISE EXCEPTION '64 down: % queda con huella inesperada (%)', fns[i][1], h; END IF;
  END LOOP;
END $$;
DROP FUNCTION IF EXISTS public._recien_acertadas_en_conceptos(uuid);
DROP INDEX IF EXISTS public.concept_events_ultimo_test_idx;
