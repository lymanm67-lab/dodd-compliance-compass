-- Add workflow tracking columns to mui_incidents
ALTER TABLE public.mui_incidents
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'open',
  ADD COLUMN IF NOT EXISTS severity TEXT NOT NULL DEFAULT 'high',
  ADD COLUMN IF NOT EXISTS reported_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS investigation_due_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS investigator_notes TEXT,
  ADD COLUMN IF NOT EXISTS dodd_case_number TEXT;

-- Update validation trigger to enforce status/severity values
CREATE OR REPLACE FUNCTION public.validate_mui_incidents()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF length(NEW.category) > 100 THEN RAISE EXCEPTION 'category max 100'; END IF;
  IF NEW.individual_name IS NOT NULL AND length(NEW.individual_name) > 200 THEN RAISE EXCEPTION 'individual_name max 200'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'location max 200'; END IF;
  IF NEW.description IS NOT NULL AND length(NEW.description) > 5000 THEN RAISE EXCEPTION 'description max 5000'; END IF;
  IF NEW.action_taken IS NOT NULL AND length(NEW.action_taken) > 5000 THEN RAISE EXCEPTION 'action_taken max 5000'; END IF;
  IF NEW.status NOT IN ('open','reported','investigating','closed') THEN RAISE EXCEPTION 'invalid status: %', NEW.status; END IF;
  IF NEW.severity NOT IN ('critical','high','medium','low') THEN RAISE EXCEPTION 'invalid severity: %', NEW.severity; END IF;
  IF NEW.investigator_notes IS NOT NULL AND length(NEW.investigator_notes) > 10000 THEN RAISE EXCEPTION 'investigator_notes max 10000'; END IF;
  IF NEW.dodd_case_number IS NOT NULL AND length(NEW.dodd_case_number) > 100 THEN RAISE EXCEPTION 'dodd_case_number max 100'; END IF;
  RETURN NEW;
END;
$function$;