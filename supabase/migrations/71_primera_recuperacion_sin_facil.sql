-- 71: la primera recuperación de un concepto recién leído no puede valer «Fácil».
--
-- Qué pasaba: al aprender un concepto nuevo, el alumno lee su ficha y unos pasos después responde
-- su primera pregunta. Si acertaba con «Lo sé» en menos de 15 s, la nota era 4 («Fácil») y FSRS le
-- daba una estabilidad inicial de 13,8 días: el siguiente repaso llegaba a las dos semanas de haber
-- leído el dato por primera vez. Ese acierto mide memoria de hace dos minutos, no memoria a largo
-- plazo, y en los datos de diciembre de 2026 una parte notable de las primeras recuperaciones salía «Fácil».
--
-- Qué cambia: si es la PRIMERA nota del concepto y su ficha se vio hace menos de 12 horas, la nota
-- 4 pasa a 3 («Bien»): estabilidad inicial 3,7 días, primer repaso a los 4 días. Todo lo demás
-- queda igual: fallos (1), dudas (2), aciertos normales (3), notas de conceptos ya repasados y la
-- primera respuesta de un concepto que el alumno nunca ha leído en BomberoPro (por ejemplo, desde
-- «Practicar preguntas»), que sí puede valer 4 porque demuestra un conocimiento previo.
-- El evento guarda la nota aplicada (grade = 3); confidence y response_ms no cambian, así que
-- siempre se puede reconstruir qué habría pasado sin esta regla.
--
-- No toca tablas, permisos, contratos de RPC ni el cliente. Solo _record_concept_event.
-- Marcha atrás: 71_primera_recuperacion_sin_facil_down.sql restaura la definición anterior exacta.

DO $guard$
DECLARE h text;
BEGIN
  SELECT md5(pg_get_functiondef('public._record_concept_event(uuid,uuid,text,text,bigint,boolean,text,text,integer,uuid,timestamptz)'::regprocedure)) INTO h;
  IF h <> '330736fcadca8d07afc1ddf20e5d50a4' THEN
    RAISE EXCEPTION '71: _record_concept_event no es la versión esperada (%); revisar antes de aplicar', h;
  END IF;
END $guard$;

CREATE OR REPLACE FUNCTION public._record_concept_event(p_user uuid, p_client_event_id uuid, p_concept_id text, p_kind text, p_question_id bigint, p_correct boolean, p_confidence text, p_self_grade text, p_response_ms integer, p_session_id uuid, p_now timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_existing concept_events%ROWTYPE;
  v_st user_concept_state%ROWTYPE;
  v_grade integer;
  v_t double precision;
  v_r double precision;
  v_next record;
  v_due timestamptz;
  v_event_id bigint;
  v_conf text := CASE lower(coalesce(p_confidence,'')) WHEN 'baja' THEN 'baja' WHEN 'media' THEN 'media' WHEN 'alta' THEN 'alta' END;
BEGIN
  SELECT NULL::double precision AS s_new, NULL::double precision AS d_new INTO v_next;
  IF p_kind NOT IN ('ficha','recuerdo','test') THEN RAISE EXCEPTION 'invalid_kind' USING ERRCODE = '22023'; END IF;
  IF NOT EXISTS (SELECT 1 FROM concepts WHERE id = p_concept_id AND estado = 'publicado') THEN
    RAISE EXCEPTION 'concept_not_found' USING ERRCODE = 'P0002';
  END IF;
  IF p_kind = 'test' AND (p_question_id IS NULL OR p_correct IS NULL) THEN
    RAISE EXCEPTION 'invalid_arguments' USING ERRCODE = '22023';
  END IF;
  IF p_kind = 'test' AND NOT EXISTS (SELECT 1 FROM questions WHERE id = p_question_id AND concept_id = p_concept_id) THEN
    RAISE EXCEPTION 'question_concept_mismatch' USING ERRCODE = '22023';
  END IF;
  IF p_kind = 'recuerdo' AND p_self_grade NOT IN ('no','dude','si') THEN
    RAISE EXCEPTION 'invalid_arguments' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO v_existing FROM concept_events WHERE user_id = p_user AND client_event_id = p_client_event_id;
  IF FOUND THEN
    IF v_existing.concept_id IS DISTINCT FROM p_concept_id OR v_existing.kind IS DISTINCT FROM p_kind
       OR v_existing.question_id IS DISTINCT FROM p_question_id OR v_existing.correct IS DISTINCT FROM p_correct THEN
      RAISE EXCEPTION 'client_event_id_reused' USING ERRCODE = '23505';
    END IF;
    RETURN jsonb_build_object('status','duplicate','event_id',v_existing.id,'due_at',v_existing.due_after);
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext(p_user::text || '|' || p_concept_id));
  SELECT * INTO v_st FROM user_concept_state WHERE user_id = p_user AND concept_id = p_concept_id;
  v_grade := CASE
    WHEN p_kind = 'test' AND NOT p_correct THEN 1
    WHEN p_kind = 'test' AND v_conf = 'baja' THEN 2
    WHEN p_kind = 'test' AND v_conf = 'alta' AND coalesce(p_response_ms, 999999) < 15000 THEN 4
    WHEN p_kind = 'test' THEN 3
    WHEN p_kind = 'recuerdo' THEN CASE p_self_grade WHEN 'no' THEN 1 WHEN 'dude' THEN 2 ELSE 3 END
    ELSE NULL END;
  -- 71: primera nota de un concepto cuya ficha se leyó hace menos de 12 h → como mucho «Bien».
  IF v_grade = 4 AND v_st.stability IS NULL AND v_st.first_seen_at IS NOT NULL
     AND p_now - v_st.first_seen_at < interval '12 hours' THEN
    v_grade := 3;
  END IF;
  v_t := CASE WHEN v_st.last_review_at IS NULL THEN NULL
              ELSE extract(epoch FROM (p_now - v_st.last_review_at)) / 86400.0 END;
  v_r := CASE WHEN v_st.stability IS NULL OR v_t IS NULL THEN NULL ELSE public.fsrs_r(v_t, v_st.stability) END;
  IF v_grade IS NULL THEN
    INSERT INTO user_concept_state (user_id, concept_id, first_seen_at, due_at, updated_at)
    VALUES (p_user, p_concept_id, p_now, p_now, p_now)
    ON CONFLICT (user_id, concept_id) DO UPDATE SET updated_at = p_now;
    v_due := COALESCE(v_st.due_at, p_now);
  ELSE
    SELECT * INTO v_next FROM public.fsrs_next(v_st.stability, v_st.difficulty, coalesce(v_t, 0), v_grade);
    v_due := CASE
      WHEN v_grade = 1 THEN p_now + interval '10 minutes'
      WHEN v_st.stability IS NOT NULL AND v_t < 0.5 THEN GREATEST(v_st.due_at, p_now + interval '1 day')
      ELSE p_now + make_interval(secs => GREATEST(1, round(v_next.s_new)) * 86400)
    END;
    INSERT INTO user_concept_state (user_id, concept_id, stability, difficulty, reps, lapses, first_seen_at,
                                    last_review_at, due_at, last_grade, last_question_id, updated_at)
    VALUES (p_user, p_concept_id, v_next.s_new, v_next.d_new, 1, 0, p_now, p_now, v_due, v_grade,
            p_question_id, p_now)
    ON CONFLICT (user_id, concept_id) DO UPDATE SET
      stability = v_next.s_new, difficulty = v_next.d_new,
      reps = user_concept_state.reps + 1,
      lapses = user_concept_state.lapses + CASE WHEN v_grade = 1 AND user_concept_state.reps > 0 THEN 1 ELSE 0 END,
      last_review_at = p_now, due_at = v_due, last_grade = v_grade,
      last_question_id = COALESCE(p_question_id, user_concept_state.last_question_id),
      updated_at = p_now;
  END IF;
  INSERT INTO concept_events (user_id, concept_id, client_event_id, kind, question_id, correct, confidence,
                              self_grade, grade, response_ms, session_id, r_before, s_before, s_after, d_after,
                              due_after, created_at)
  VALUES (p_user, p_concept_id, p_client_event_id, p_kind, p_question_id, p_correct, v_conf,
          CASE WHEN p_kind = 'recuerdo' THEN p_self_grade END, v_grade, p_response_ms, p_session_id,
          v_r, v_st.stability, COALESCE(v_next.s_new, v_st.stability), COALESCE(v_next.d_new, v_st.difficulty),
          v_due, p_now)
  RETURNING id INTO v_event_id;
  IF p_kind = 'test' THEN
    UPDATE questions SET veces_respondida = COALESCE(veces_respondida,0) + 1,
                         veces_acertada = COALESCE(veces_acertada,0) + CASE WHEN p_correct THEN 1 ELSE 0 END
     WHERE id = p_question_id;
  END IF;
  SELECT * INTO v_st FROM user_concept_state WHERE user_id = p_user AND concept_id = p_concept_id;
  RETURN jsonb_build_object(
    'status','saved', 'event_id', v_event_id, 'grade', v_grade, 'due_at', v_st.due_at,
    'stability', v_st.stability,
    'estado', public.concept_visible_state(v_st.stability, v_st.reps, v_st.lapses, v_st.last_review_at, v_st.last_grade, p_now));
END $function$;
