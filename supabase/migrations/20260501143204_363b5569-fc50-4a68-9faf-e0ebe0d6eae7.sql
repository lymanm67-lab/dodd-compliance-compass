-- Add hiring lifecycle columns to applicant_leads
ALTER TABLE public.applicant_leads
  ADD COLUMN IF NOT EXISTS lifecycle_stage text NOT NULL DEFAULT 'sourced',
  ADD COLUMN IF NOT EXISTS role_key text,
  ADD COLUMN IF NOT EXISTS stage_notes text,
  ADD COLUMN IF NOT EXISTS checklist jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Validation trigger for lifecycle_stage values
CREATE OR REPLACE FUNCTION public.validate_applicant_lifecycle_stage()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.lifecycle_stage NOT IN (
    'sourced','screened','interview_scheduled','interviewed',
    'background_check','offer','onboarding','training','active','terminated'
  ) THEN
    RAISE EXCEPTION 'Invalid lifecycle_stage: %', NEW.lifecycle_stage;
  END IF;
  IF NEW.role_key IS NOT NULL AND length(NEW.role_key) > 100 THEN
    RAISE EXCEPTION 'role_key exceeds 100 chars';
  END IF;
  IF NEW.stage_notes IS NOT NULL AND length(NEW.stage_notes) > 10000 THEN
    RAISE EXCEPTION 'stage_notes exceeds 10000 chars';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_applicant_lifecycle ON public.applicant_leads;
CREATE TRIGGER trg_validate_applicant_lifecycle
BEFORE INSERT OR UPDATE ON public.applicant_leads
FOR EACH ROW EXECUTE FUNCTION public.validate_applicant_lifecycle_stage();

CREATE INDEX IF NOT EXISTS idx_applicant_leads_lifecycle ON public.applicant_leads(lifecycle_stage);
CREATE INDEX IF NOT EXISTS idx_applicant_leads_role_key ON public.applicant_leads(role_key);