CREATE TABLE public.form_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  form_key TEXT NOT NULL,
  form_title TEXT NOT NULL,
  category TEXT NOT NULL,
  citation TEXT,
  submitted_by_name TEXT NOT NULL,
  submitted_by_role TEXT,
  supervisor_email TEXT,
  supervisor_name TEXT,
  individual_served TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  signature_data_url TEXT,
  pdf_url TEXT,
  email_status TEXT DEFAULT 'pending',
  email_message_id TEXT,
  notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.validate_form_submissions_lengths()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.form_title IS NOT NULL AND length(NEW.form_title) > 200 THEN
    RAISE EXCEPTION 'Form title exceeds maximum length of 200 characters';
  END IF;
  IF NEW.submitted_by_name IS NOT NULL AND length(NEW.submitted_by_name) > 200 THEN
    RAISE EXCEPTION 'Submitted by name exceeds maximum length of 200 characters';
  END IF;
  IF NEW.supervisor_email IS NOT NULL AND length(NEW.supervisor_email) > 320 THEN
    RAISE EXCEPTION 'Supervisor email exceeds maximum length of 320 characters';
  END IF;
  IF NEW.individual_served IS NOT NULL AND length(NEW.individual_served) > 200 THEN
    RAISE EXCEPTION 'Individual served exceeds maximum length of 200 characters';
  END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 5000 THEN
    RAISE EXCEPTION 'Notes exceeds maximum length of 5000 characters';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_form_submissions_lengths_trigger
BEFORE INSERT OR UPDATE ON public.form_submissions
FOR EACH ROW EXECUTE FUNCTION public.validate_form_submissions_lengths();

CREATE INDEX idx_form_submissions_user_submitted ON public.form_submissions(user_id, submitted_at DESC);
CREATE INDEX idx_form_submissions_category ON public.form_submissions(category);
CREATE INDEX idx_form_submissions_form_key ON public.form_submissions(form_key);
CREATE INDEX idx_form_submissions_submitted_at ON public.form_submissions(submitted_at DESC);

ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own form submissions"
ON public.form_submissions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all form submissions"
ON public.form_submissions
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can create their own form submissions"
ON public.form_submissions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Form submissions are immutable - no updates"
ON public.form_submissions
FOR UPDATE
TO authenticated
USING (false)
WITH CHECK (false);

CREATE POLICY "Form submissions are immutable - no deletes"
ON public.form_submissions
FOR DELETE
TO authenticated
USING (false);