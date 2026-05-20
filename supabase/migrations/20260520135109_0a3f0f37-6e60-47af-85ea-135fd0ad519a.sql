-- Performance reviews table for HR Hub
CREATE TABLE public.employee_performance_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  employee_profile_id uuid REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
  review_period_start date NOT NULL,
  review_period_end date NOT NULL,
  review_type text NOT NULL DEFAULT 'annual',
  reviewer_name text,
  overall_rating integer,
  strengths text,
  areas_for_improvement text,
  goals text,
  employee_comments text,
  status text NOT NULL DEFAULT 'draft',
  reviewed_at timestamptz,
  acknowledged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.employee_performance_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users view own reviews" ON public.employee_performance_reviews
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "users insert own reviews" ON public.employee_performance_reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users update own reviews" ON public.employee_performance_reviews
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "users delete own reviews" ON public.employee_performance_reviews
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_perf_reviews_user ON public.employee_performance_reviews(user_id);
CREATE INDEX idx_perf_reviews_employee ON public.employee_performance_reviews(employee_profile_id);

CREATE OR REPLACE FUNCTION public.validate_employee_performance_reviews()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.review_type NOT IN ('annual','quarterly','probationary','30_day','60_day','90_day','exit','other') THEN
    RAISE EXCEPTION 'invalid review_type: %', NEW.review_type;
  END IF;
  IF NEW.status NOT IN ('draft','pending_review','acknowledged','completed') THEN
    RAISE EXCEPTION 'invalid status: %', NEW.status;
  END IF;
  IF NEW.overall_rating IS NOT NULL AND (NEW.overall_rating < 1 OR NEW.overall_rating > 5) THEN
    RAISE EXCEPTION 'overall_rating must be 1-5';
  END IF;
  IF NEW.review_period_end < NEW.review_period_start THEN
    RAISE EXCEPTION 'review_period_end must be >= review_period_start';
  END IF;
  IF NEW.reviewer_name IS NOT NULL AND length(NEW.reviewer_name) > 200 THEN RAISE EXCEPTION 'reviewer_name max 200'; END IF;
  IF NEW.strengths IS NOT NULL AND length(NEW.strengths) > 5000 THEN RAISE EXCEPTION 'strengths max 5000'; END IF;
  IF NEW.areas_for_improvement IS NOT NULL AND length(NEW.areas_for_improvement) > 5000 THEN RAISE EXCEPTION 'areas_for_improvement max 5000'; END IF;
  IF NEW.goals IS NOT NULL AND length(NEW.goals) > 5000 THEN RAISE EXCEPTION 'goals max 5000'; END IF;
  IF NEW.employee_comments IS NOT NULL AND length(NEW.employee_comments) > 5000 THEN RAISE EXCEPTION 'employee_comments max 5000'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_perf_reviews
  BEFORE INSERT OR UPDATE ON public.employee_performance_reviews
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_performance_reviews();

CREATE TRIGGER trg_perf_reviews_updated_at
  BEFORE UPDATE ON public.employee_performance_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();