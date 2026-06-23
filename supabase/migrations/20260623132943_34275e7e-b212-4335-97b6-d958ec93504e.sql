-- 1. ab_experiments: tighten anonymous SELECT/UPDATE to recent rows with strong identifier
DROP POLICY IF EXISTS "Users can read own experiments" ON public.ab_experiments;
CREATE POLICY "Users can read own experiments"
  ON public.ab_experiments
  FOR SELECT
  USING (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR (
      auth.uid() IS NULL
      AND user_id IS NULL
      AND anonymous_id IS NOT NULL
      AND length(anonymous_id) > 10
      AND created_at > now() - interval '15 minutes'
    )
  );

DROP POLICY IF EXISTS "Users can update own experiments" ON public.ab_experiments;
CREATE POLICY "Users can update own experiments"
  ON public.ab_experiments
  FOR UPDATE
  USING (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR (
      auth.uid() IS NULL
      AND user_id IS NULL
      AND anonymous_id IS NOT NULL
      AND length(anonymous_id) > 10
      AND created_at > now() - interval '24 hours'
    )
  )
  WITH CHECK (
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR (
      auth.uid() IS NULL
      AND user_id IS NULL
      AND anonymous_id IS NOT NULL
      AND length(anonymous_id) > 10
    )
  );

-- 2. training_case_studies: hide correct_answers via column-level privileges,
--    expose grading RPC that returns answers only after a recorded attempt.
DROP POLICY IF EXISTS "Anyone can view case studies" ON public.training_case_studies;
CREATE POLICY "Anyone can view case study questions"
  ON public.training_case_studies
  FOR SELECT
  USING (true);

REVOKE SELECT ON public.training_case_studies FROM anon, authenticated;
GRANT SELECT (id, module_id, title, scenario, questions, points_value, sort_order, created_at, updated_at)
  ON public.training_case_studies TO anon, authenticated;
GRANT ALL ON public.training_case_studies TO service_role;

CREATE OR REPLACE FUNCTION public.grade_case_study(
  p_case_study_id uuid,
  p_answers jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_correct jsonb;
  v_points int;
  v_total int;
  v_correct_count int := 0;
  v_key text;
  v_score int;
  v_passed boolean;
  v_points_earned int;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'authentication required';
  END IF;

  SELECT correct_answers, COALESCE(points_value, 0)
    INTO v_correct, v_points
  FROM public.training_case_studies
  WHERE id = p_case_study_id;

  IF v_correct IS NULL THEN
    RAISE EXCEPTION 'case study not found';
  END IF;

  v_total := (SELECT count(*) FROM jsonb_object_keys(v_correct));
  IF v_total = 0 THEN
    v_score := 0;
  ELSE
    FOR v_key IN SELECT jsonb_object_keys(v_correct) LOOP
      IF (p_answers ->> v_key) IS NOT NULL
         AND (p_answers ->> v_key) = (v_correct ->> v_key) THEN
        v_correct_count := v_correct_count + 1;
      END IF;
    END LOOP;
    v_score := round((v_correct_count::numeric / v_total) * 100);
  END IF;

  v_passed := v_score >= 70;
  v_points_earned := CASE WHEN v_passed THEN v_points ELSE round(v_points * 0.25)::int END;

  INSERT INTO public.user_case_study_attempts (
    user_id, case_study_id, answers, score, passed, points_earned
  ) VALUES (
    auth.uid(), p_case_study_id, p_answers, v_score, v_passed, v_points_earned
  );

  RETURN jsonb_build_object(
    'score', v_score,
    'passed', v_passed,
    'points_earned', v_points_earned,
    'correct_answers', v_correct
  );
END;
$$;

REVOKE ALL ON FUNCTION public.grade_case_study(uuid, jsonb) FROM public;
GRANT EXECUTE ON FUNCTION public.grade_case_study(uuid, jsonb) TO authenticated;
