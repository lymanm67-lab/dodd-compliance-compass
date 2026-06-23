
CREATE TABLE IF NOT EXISTS public.consultation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  agency_name text,
  agency_stage text,
  topics text[] DEFAULT '{}'::text[],
  financing_interest text,
  financing_amount text,
  financing_timeline text,
  credit_score_band text,
  credit_rebuild_interest text,
  message text,
  source text,
  ip_address text,
  user_agent text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.consultation_requests TO authenticated;
GRANT ALL ON public.consultation_requests TO service_role;

ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view consultation requests"
  ON public.consultation_requests
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update consultation requests"
  ON public.consultation_requests
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.validate_consultation_requests()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF length(NEW.name) > 200 THEN RAISE EXCEPTION 'name max 200'; END IF;
  IF length(NEW.email) > 320 THEN RAISE EXCEPTION 'email max 320'; END IF;
  IF NEW.phone IS NOT NULL AND length(NEW.phone) > 50 THEN RAISE EXCEPTION 'phone max 50'; END IF;
  IF NEW.agency_name IS NOT NULL AND length(NEW.agency_name) > 200 THEN RAISE EXCEPTION 'agency_name max 200'; END IF;
  IF NEW.agency_stage IS NOT NULL AND length(NEW.agency_stage) > 50 THEN RAISE EXCEPTION 'agency_stage max 50'; END IF;
  IF NEW.message IS NOT NULL AND length(NEW.message) > 5000 THEN RAISE EXCEPTION 'message max 5000'; END IF;
  IF NEW.source IS NOT NULL AND length(NEW.source) > 100 THEN RAISE EXCEPTION 'source max 100'; END IF;
  IF NEW.financing_interest IS NOT NULL AND NEW.financing_interest NOT IN ('yes','no','not_sure') THEN RAISE EXCEPTION 'invalid financing_interest'; END IF;
  IF NEW.financing_amount IS NOT NULL AND length(NEW.financing_amount) > 50 THEN RAISE EXCEPTION 'financing_amount max 50'; END IF;
  IF NEW.financing_timeline IS NOT NULL AND length(NEW.financing_timeline) > 50 THEN RAISE EXCEPTION 'financing_timeline max 50'; END IF;
  IF NEW.credit_score_band IS NOT NULL AND NEW.credit_score_band NOT IN ('above_680','below_680','not_sure') THEN RAISE EXCEPTION 'invalid credit_score_band'; END IF;
  IF NEW.credit_rebuild_interest IS NOT NULL AND NEW.credit_rebuild_interest NOT IN ('yes','no','tell_me_more') THEN RAISE EXCEPTION 'invalid credit_rebuild_interest'; END IF;
  IF NEW.status NOT IN ('new','contacted','scheduled','closed','archived') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF array_length(NEW.topics, 1) > 20 THEN RAISE EXCEPTION 'too many topics'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_consultation_requests_trg
  BEFORE INSERT OR UPDATE ON public.consultation_requests
  FOR EACH ROW EXECUTE FUNCTION public.validate_consultation_requests();

CREATE TRIGGER consultation_requests_updated_at
  BEFORE UPDATE ON public.consultation_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_consultation_requests_created_at ON public.consultation_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_consultation_requests_status ON public.consultation_requests (status);
