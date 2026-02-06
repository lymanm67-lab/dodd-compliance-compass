
-- Table for consultant client records
CREATE TABLE public.consultant_client_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  agency_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT,
  contact_phone TEXT,
  provider_type TEXT NOT NULL DEFAULT 'group_home',
  status TEXT NOT NULL DEFAULT 'onboarding',
  compliance_score INTEGER NOT NULL DEFAULT 0,
  open_issues INTEGER NOT NULL DEFAULT 0,
  revenue NUMERIC NOT NULL DEFAULT 0,
  next_review TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.consultant_client_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own clients"
  ON public.consultant_client_records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clients"
  ON public.consultant_client_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clients"
  ON public.consultant_client_records FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clients"
  ON public.consultant_client_records FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_consultant_client_records_updated_at
  BEFORE UPDATE ON public.consultant_client_records
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
