-- Demo data for Role Walkthroughs sandbox
CREATE TABLE public.demo_walkthrough_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  walkthrough_id TEXT NOT NULL,
  record_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_demo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_demo_walkthrough_records_user_walkthrough
  ON public.demo_walkthrough_records (user_id, walkthrough_id);

CREATE INDEX idx_demo_walkthrough_records_type
  ON public.demo_walkthrough_records (user_id, walkthrough_id, record_type);

ALTER TABLE public.demo_walkthrough_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own demo records"
  ON public.demo_walkthrough_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own demo records"
  ON public.demo_walkthrough_records FOR INSERT
  WITH CHECK (auth.uid() = user_id AND is_demo = true);

CREATE POLICY "Users update own demo records"
  ON public.demo_walkthrough_records FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND is_demo = true);

CREATE POLICY "Users delete own demo records"
  ON public.demo_walkthrough_records FOR DELETE
  USING (auth.uid() = user_id);

-- Validation trigger
CREATE OR REPLACE FUNCTION public.validate_demo_walkthrough_records()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.is_demo IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'demo_walkthrough_records.is_demo must be true';
  END IF;
  IF length(NEW.walkthrough_id) > 100 THEN
    RAISE EXCEPTION 'walkthrough_id exceeds 100 chars';
  END IF;
  IF length(NEW.record_type) > 100 THEN
    RAISE EXCEPTION 'record_type exceeds 100 chars';
  END IF;
  IF octet_length(NEW.payload::text) > 50000 THEN
    RAISE EXCEPTION 'payload exceeds 50KB';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_demo_walkthrough_records
  BEFORE INSERT OR UPDATE ON public.demo_walkthrough_records
  FOR EACH ROW EXECUTE FUNCTION public.validate_demo_walkthrough_records();

CREATE TRIGGER trg_demo_walkthrough_records_updated_at
  BEFORE UPDATE ON public.demo_walkthrough_records
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();