
-- Create employee_credentials table
CREATE TABLE public.employee_credentials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  employee_profile_id UUID REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
  credential_type TEXT NOT NULL,
  credential_name TEXT NOT NULL,
  credential_number TEXT,
  issuing_authority TEXT,
  issue_date DATE,
  expiration_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  document_path TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_employee_credentials_user_exp ON public.employee_credentials(user_id, expiration_date);
CREATE INDEX idx_employee_credentials_profile ON public.employee_credentials(employee_profile_id);

-- Enable RLS
ALTER TABLE public.employee_credentials ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users view own credentials"
ON public.employee_credentials FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users insert own credentials"
ON public.employee_credentials FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own credentials"
ON public.employee_credentials FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own credentials"
ON public.employee_credentials FOR DELETE
USING (auth.uid() = user_id);

-- Validation trigger
CREATE OR REPLACE FUNCTION public.validate_employee_credentials()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.credential_type NOT IN (
    'cpr','first_aid','driver_license','bci','fbi','abuser_registry',
    'tb_test','immunization','cna_license','rn_license','lpn_license',
    'dsp_certification','medication_admin','other'
  ) THEN
    RAISE EXCEPTION 'invalid credential_type: %', NEW.credential_type;
  END IF;
  IF NEW.status NOT IN ('active','expired','pending','revoked') THEN
    RAISE EXCEPTION 'invalid status: %', NEW.status;
  END IF;
  IF length(NEW.credential_name) > 200 THEN RAISE EXCEPTION 'credential_name max 200'; END IF;
  IF NEW.credential_number IS NOT NULL AND length(NEW.credential_number) > 100 THEN RAISE EXCEPTION 'credential_number max 100'; END IF;
  IF NEW.issuing_authority IS NOT NULL AND length(NEW.issuing_authority) > 200 THEN RAISE EXCEPTION 'issuing_authority max 200'; END IF;
  IF NEW.document_path IS NOT NULL AND length(NEW.document_path) > 1000 THEN RAISE EXCEPTION 'document_path max 1000'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  IF NEW.expiration_date IS NOT NULL AND NEW.issue_date IS NOT NULL AND NEW.expiration_date < NEW.issue_date THEN
    RAISE EXCEPTION 'expiration_date must be on or after issue_date';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_employee_credentials_trigger
BEFORE INSERT OR UPDATE ON public.employee_credentials
FOR EACH ROW EXECUTE FUNCTION public.validate_employee_credentials();

CREATE TRIGGER update_employee_credentials_updated_at
BEFORE UPDATE ON public.employee_credentials
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
