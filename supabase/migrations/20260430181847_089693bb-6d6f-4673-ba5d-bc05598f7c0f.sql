-- POC plans table
CREATE TABLE public.poc_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  agency_name TEXT NOT NULL DEFAULT '',
  owner_name TEXT NOT NULL DEFAULT '',
  signer_title TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  audit_date DATE,
  surveyor_name TEXT NOT NULL DEFAULT '',
  surveyor_agency TEXT NOT NULL DEFAULT '',
  scope_summary TEXT NOT NULL DEFAULT '',
  findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  provider_signature TEXT,
  date_signed DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'signed', 'submitted')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.poc_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own POCs"
  ON public.poc_plans FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own POCs"
  ON public.poc_plans FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own POCs"
  ON public.poc_plans FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own POCs"
  ON public.poc_plans FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX idx_poc_plans_user_id ON public.poc_plans(user_id);
CREATE INDEX idx_poc_plans_created_at ON public.poc_plans(created_at DESC);

CREATE TRIGGER update_poc_plans_updated_at
  BEFORE UPDATE ON public.poc_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Length validation trigger
CREATE OR REPLACE FUNCTION public.validate_poc_plans_lengths()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.agency_name IS NOT NULL AND length(NEW.agency_name) > 200 THEN
    RAISE EXCEPTION 'Agency name exceeds maximum length of 200 characters';
  END IF;
  IF NEW.owner_name IS NOT NULL AND length(NEW.owner_name) > 200 THEN
    RAISE EXCEPTION 'Owner name exceeds maximum length of 200 characters';
  END IF;
  IF NEW.signer_title IS NOT NULL AND length(NEW.signer_title) > 200 THEN
    RAISE EXCEPTION 'Signer title exceeds maximum length of 200 characters';
  END IF;
  IF NEW.contact_email IS NOT NULL AND length(NEW.contact_email) > 320 THEN
    RAISE EXCEPTION 'Contact email exceeds maximum length of 320 characters';
  END IF;
  IF NEW.surveyor_name IS NOT NULL AND length(NEW.surveyor_name) > 200 THEN
    RAISE EXCEPTION 'Surveyor name exceeds maximum length of 200 characters';
  END IF;
  IF NEW.surveyor_agency IS NOT NULL AND length(NEW.surveyor_agency) > 200 THEN
    RAISE EXCEPTION 'Surveyor agency exceeds maximum length of 200 characters';
  END IF;
  IF NEW.scope_summary IS NOT NULL AND length(NEW.scope_summary) > 5000 THEN
    RAISE EXCEPTION 'Scope summary exceeds maximum length of 5000 characters';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_poc_plans_lengths_trigger
  BEFORE INSERT OR UPDATE ON public.poc_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_poc_plans_lengths();