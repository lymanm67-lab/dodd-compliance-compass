-- Table for SOC 2 self-test runs (each test attempt is dated; full history kept)
CREATE TABLE public.soc2_test_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  control_id TEXT NOT NULL,
  control_category TEXT NOT NULL,
  control_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pass','fail','not_applicable','in_progress')),
  notes TEXT,
  evidence_paths TEXT[] DEFAULT ARRAY[]::TEXT[],
  auto_check_results JSONB DEFAULT '{}'::jsonb,
  tested_by_name TEXT,
  tested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_soc2_test_runs_user_control ON public.soc2_test_runs(user_id, control_id, tested_at DESC);
CREATE INDEX idx_soc2_test_runs_user_date ON public.soc2_test_runs(user_id, tested_at DESC);

ALTER TABLE public.soc2_test_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own test runs"
  ON public.soc2_test_runs FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users insert own test runs"
  ON public.soc2_test_runs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own test runs"
  ON public.soc2_test_runs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own test runs"
  ON public.soc2_test_runs FOR DELETE
  USING (auth.uid() = user_id);

-- Validation trigger
CREATE OR REPLACE FUNCTION public.validate_soc2_test_runs_lengths()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 10000 THEN
    RAISE EXCEPTION 'Notes exceeds maximum length of 10000 characters';
  END IF;
  IF length(NEW.control_id) > 100 THEN
    RAISE EXCEPTION 'control_id exceeds 100 chars';
  END IF;
  IF length(NEW.control_name) > 300 THEN
    RAISE EXCEPTION 'control_name exceeds 300 chars';
  END IF;
  IF NEW.tested_by_name IS NOT NULL AND length(NEW.tested_by_name) > 200 THEN
    RAISE EXCEPTION 'tested_by_name exceeds 200 chars';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_soc2_test_runs_lengths
  BEFORE INSERT OR UPDATE ON public.soc2_test_runs
  FOR EACH ROW EXECUTE FUNCTION public.validate_soc2_test_runs_lengths();

CREATE TRIGGER trg_soc2_test_runs_updated_at
  BEFORE UPDATE ON public.soc2_test_runs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for evidence
INSERT INTO storage.buckets (id, name, public)
VALUES ('soc2-evidence', 'soc2-evidence', false);

CREATE POLICY "Users view own soc2 evidence"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'soc2-evidence'
    AND (auth.uid()::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'admin'))
  );

CREATE POLICY "Users upload own soc2 evidence"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'soc2-evidence'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users delete own soc2 evidence"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'soc2-evidence'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );