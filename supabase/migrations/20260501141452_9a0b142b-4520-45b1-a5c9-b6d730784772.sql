-- Applicant leads table for sourced DSP/caregiver candidates
CREATE TABLE public.applicant_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source_url TEXT NOT NULL,
  source_site TEXT NOT NULL,
  candidate_name TEXT,
  headline TEXT,
  location TEXT,
  zip_code TEXT,
  years_experience INTEGER,
  certifications TEXT[],
  fit_score INTEGER CHECK (fit_score >= 0 AND fit_score <= 100),
  fit_reasoning TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  outreach_status TEXT NOT NULL DEFAULT 'new' CHECK (outreach_status IN ('new','contacted','responded','hired','rejected','archived')),
  outreach_notes TEXT,
  tags TEXT[],
  search_query TEXT,
  search_zip TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_applicant_leads_status ON public.applicant_leads(outreach_status);
CREATE INDEX idx_applicant_leads_zip ON public.applicant_leads(zip_code);
CREATE INDEX idx_applicant_leads_score ON public.applicant_leads(fit_score DESC);
CREATE UNIQUE INDEX idx_applicant_leads_source_url ON public.applicant_leads(source_url);

ALTER TABLE public.applicant_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view applicant leads"
  ON public.applicant_leads FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert applicant leads"
  ON public.applicant_leads FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update applicant leads"
  ON public.applicant_leads FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete applicant leads"
  ON public.applicant_leads FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.validate_applicant_leads_lengths()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.candidate_name IS NOT NULL AND length(NEW.candidate_name) > 200 THEN RAISE EXCEPTION 'Candidate name exceeds 200 chars'; END IF;
  IF NEW.headline IS NOT NULL AND length(NEW.headline) > 500 THEN RAISE EXCEPTION 'Headline exceeds 500 chars'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'Location exceeds 200 chars'; END IF;
  IF NEW.contact_email IS NOT NULL AND length(NEW.contact_email) > 320 THEN RAISE EXCEPTION 'Email exceeds 320 chars'; END IF;
  IF NEW.fit_reasoning IS NOT NULL AND length(NEW.fit_reasoning) > 5000 THEN RAISE EXCEPTION 'Fit reasoning exceeds 5000 chars'; END IF;
  IF NEW.outreach_notes IS NOT NULL AND length(NEW.outreach_notes) > 10000 THEN RAISE EXCEPTION 'Outreach notes exceeds 10000 chars'; END IF;
  IF length(NEW.source_url) > 2000 THEN RAISE EXCEPTION 'Source URL exceeds 2000 chars'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_applicant_leads_lengths_trigger
  BEFORE INSERT OR UPDATE ON public.applicant_leads
  FOR EACH ROW EXECUTE FUNCTION public.validate_applicant_leads_lengths();

CREATE TRIGGER update_applicant_leads_updated_at
  BEFORE UPDATE ON public.applicant_leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();