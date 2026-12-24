-- 65_simulacro_fallos_a_repaso.sql
-- Los FALLOS del simulacro programan repaso. Hasta ahora (decisión de la 08) el simulacro guardaba
-- el intento en `attempts` y salía sin tocar la memoria del alumno: un error de examen no volvía
-- nunca en «Repasar errores» ni en la sesión diaria, aunque es la señal más valiosa que tenemos.
--
-- Regla nueva:
--   * Fallo en simulacro → se trata como cualquier fallo: user_question_state pasa a «dudada»
--     (o «crítica» si respondió con seguridad alta), review_queue vuelve al paso 0 (repaso en 4 h)
--     y el concepto recibe la evidencia del test fallado (una sola memoria, 12/18).
--   * Acierto en simulacro → sigue sin mover el calendario (se responde bajo presión y puede ser
--     suerte; no debe espaciar un repaso). Igual que antes.
--   * En blanco → el cliente no lo envía (MockExam filtra `answered`); no cambia nada.
-- No cambia: firmas, permisos, idempotencia (client_attempt_id), contadores de sesión ni FSRS.
-- Se aplica hacia delante: los fallos de simulacro ya guardados no se reprograman.
--
-- Parchea por reemplazo de texto con huella antes y después; aborta si algo no coincide.
-- Deshacer: 65_simulacro_fallos_a_repaso_down.sql
-- Producción: solo con el «sí» escrito de JM.
DO $$
DECLARE d text; n int; h text;
  f   constant text := 'private._record_attempt_v2_unfiltered(uuid,uuid,bigint,boolean,text,integer,text,uuid,integer,text)';
  old constant text := 'IF v_simulacro THEN RETURN jsonb_build_object(''status'', ''saved'', ''attempt_id'', v_attempt_id, ''acierto'', v_acierto); END IF;';
  new constant text := 'IF v_simulacro AND v_acierto THEN RETURN jsonb_build_object(''status'', ''saved'', ''attempt_id'', v_attempt_id, ''acierto'', v_acierto); END IF;';
BEGIN
  d := pg_get_functiondef(f::regprocedure);
  IF md5(d) <> '5d9679e962e919bdb812563f65b5416e' THEN
    RAISE EXCEPTION '65: % no es la versión esperada (%); revisar antes de seguir', f, md5(d);
  END IF;
  n := (length(d) - length(replace(d, old, ''))) / length(old);
  IF n <> 1 THEN RAISE EXCEPTION '65: coincidencias=% (esperaba 1)', n; END IF;
  EXECUTE replace(d, old, new);
  h := md5(pg_get_functiondef(f::regprocedure));
  IF h <> '9a4799237b9102fc1de0cf98c6c39424' THEN RAISE EXCEPTION '65: queda con huella inesperada (%)', h; END IF;
END $$;
