-- 65 down: restaura exactamente la función anterior (huella 5d9679e9…): el simulacro vuelve a no
-- tocar la memoria del alumno. No borra estados ni repasos que la 65 ya haya programado.
DO $$
DECLARE d text; n int; h text;
  f   constant text := 'private._record_attempt_v2_unfiltered(uuid,uuid,bigint,boolean,text,integer,text,uuid,integer,text)';
  old constant text := 'IF v_simulacro AND v_acierto THEN RETURN jsonb_build_object(''status'', ''saved'', ''attempt_id'', v_attempt_id, ''acierto'', v_acierto); END IF;';
  new constant text := 'IF v_simulacro THEN RETURN jsonb_build_object(''status'', ''saved'', ''attempt_id'', v_attempt_id, ''acierto'', v_acierto); END IF;';
BEGIN
  d := pg_get_functiondef(f::regprocedure);
  IF md5(d) <> '9a4799237b9102fc1de0cf98c6c39424' THEN
    RAISE EXCEPTION '65 down: % no es la versión esperada (%); revisar antes de seguir', f, md5(d);
  END IF;
  n := (length(d) - length(replace(d, old, ''))) / length(old);
  IF n <> 1 THEN RAISE EXCEPTION '65 down: coincidencias=% (esperaba 1)', n; END IF;
  EXECUTE replace(d, old, new);
  h := md5(pg_get_functiondef(f::regprocedure));
  IF h <> '5d9679e962e919bdb812563f65b5416e' THEN RAISE EXCEPTION '65 down: queda con huella inesperada (%)', h; END IF;
END $$;
