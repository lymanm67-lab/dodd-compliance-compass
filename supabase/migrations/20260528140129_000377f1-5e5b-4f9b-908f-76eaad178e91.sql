
CREATE TABLE public.agency_employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  department text,
  position text,
  status text NOT NULL DEFAULT 'onboarding',
  hire_date date,
  location text,
  manager text,
  address text,
  city text,
  state text,
  zip text,
  ssn_masked text,
  filing_status text,
  dependents_amount numeric,
  extra_withholding numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.agency_employees TO authenticated;
GRANT ALL ON public.agency_employees TO service_role;

ALTER TABLE public.agency_employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner can select agency_employees"
  ON public.agency_employees FOR SELECT
  USING (auth.uid() = owner_user_id);

CREATE POLICY "owner can insert agency_employees"
  ON public.agency_employees FOR INSERT
  WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "owner can update agency_employees"
  ON public.agency_employees FOR UPDATE
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "owner can delete agency_employees"
  ON public.agency_employees FOR DELETE
  USING (auth.uid() = owner_user_id);

CREATE INDEX idx_agency_employees_owner_status
  ON public.agency_employees (owner_user_id, status);

CREATE INDEX idx_agency_employees_owner_lastname
  ON public.agency_employees (owner_user_id, last_name);

CREATE OR REPLACE FUNCTION public.validate_agency_employees()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status NOT IN ('active','inactive','onboarding','terminated') THEN
    RAISE EXCEPTION 'invalid status: %', NEW.status;
  END IF;
  IF length(NEW.first_name) > 100 THEN RAISE EXCEPTION 'first_name max 100'; END IF;
  IF length(NEW.last_name) > 100 THEN RAISE EXCEPTION 'last_name max 100'; END IF;
  IF NEW.email IS NOT NULL AND length(NEW.email) > 320 THEN RAISE EXCEPTION 'email max 320'; END IF;
  IF NEW.phone IS NOT NULL AND length(NEW.phone) > 50 THEN RAISE EXCEPTION 'phone max 50'; END IF;
  IF NEW.department IS NOT NULL AND length(NEW.department) > 100 THEN RAISE EXCEPTION 'department max 100'; END IF;
  IF NEW.position IS NOT NULL AND length(NEW.position) > 100 THEN RAISE EXCEPTION 'position max 100'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'location max 200'; END IF;
  IF NEW.manager IS NOT NULL AND length(NEW.manager) > 200 THEN RAISE EXCEPTION 'manager max 200'; END IF;
  IF NEW.address IS NOT NULL AND length(NEW.address) > 300 THEN RAISE EXCEPTION 'address max 300'; END IF;
  IF NEW.city IS NOT NULL AND length(NEW.city) > 100 THEN RAISE EXCEPTION 'city max 100'; END IF;
  IF NEW.state IS NOT NULL AND length(NEW.state) > 50 THEN RAISE EXCEPTION 'state max 50'; END IF;
  IF NEW.zip IS NOT NULL AND length(NEW.zip) > 20 THEN RAISE EXCEPTION 'zip max 20'; END IF;
  IF NEW.ssn_masked IS NOT NULL AND length(NEW.ssn_masked) > 20 THEN RAISE EXCEPTION 'ssn_masked max 20'; END IF;
  IF NEW.filing_status IS NOT NULL AND length(NEW.filing_status) > 50 THEN RAISE EXCEPTION 'filing_status max 50'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_agency_employees
  BEFORE INSERT OR UPDATE ON public.agency_employees
  FOR EACH ROW EXECUTE FUNCTION public.validate_agency_employees();

CREATE TRIGGER trg_agency_employees_updated_at
  BEFORE UPDATE ON public.agency_employees
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
