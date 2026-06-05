
CREATE TABLE public.pause_webinar_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  provider_type TEXT NOT NULL,
  current_status TEXT NOT NULL,
  county TEXT,
  currently_certified BOOLEAN DEFAULT false,
  planned_to_apply BOOLEAN DEFAULT false,
  biggest_concern TEXT,
  wants_readiness_call BOOLEAN DEFAULT false,
  lead_stage TEXT NOT NULL DEFAULT 'registered',
  attended BOOLEAN DEFAULT false,
  admin_notes TEXT,
  follow_up_status TEXT
);

GRANT SELECT, INSERT, UPDATE ON public.pause_webinar_registrations TO authenticated;
GRANT ALL ON public.pause_webinar_registrations TO service_role;
ALTER TABLE public.pause_webinar_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own pause webinar registration"
  ON public.pause_webinar_registrations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users update own pause webinar registration"
  ON public.pause_webinar_registrations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER pause_webinar_registrations_updated_at
  BEFORE UPDATE ON public.pause_webinar_registrations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.validate_pause_webinar_registration()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.first_name) > 100 THEN RAISE EXCEPTION 'first_name max 100'; END IF;
  IF length(NEW.last_name) > 100 THEN RAISE EXCEPTION 'last_name max 100'; END IF;
  IF length(NEW.email) > 320 THEN RAISE EXCEPTION 'email max 320'; END IF;
  IF NEW.phone IS NOT NULL AND length(NEW.phone) > 50 THEN RAISE EXCEPTION 'phone max 50'; END IF;
  IF length(NEW.provider_type) > 100 THEN RAISE EXCEPTION 'provider_type max 100'; END IF;
  IF length(NEW.current_status) > 100 THEN RAISE EXCEPTION 'current_status max 100'; END IF;
  IF NEW.county IS NOT NULL AND length(NEW.county) > 100 THEN RAISE EXCEPTION 'county max 100'; END IF;
  IF NEW.biggest_concern IS NOT NULL AND length(NEW.biggest_concern) > 200 THEN RAISE EXCEPTION 'biggest_concern max 200'; END IF;
  IF NEW.admin_notes IS NOT NULL AND length(NEW.admin_notes) > 10000 THEN RAISE EXCEPTION 'admin_notes max 10000'; END IF;
  IF NEW.follow_up_status IS NOT NULL AND length(NEW.follow_up_status) > 200 THEN RAISE EXCEPTION 'follow_up_status max 200'; END IF;
  IF NEW.lead_stage NOT IN ('registered','attended','checklist_done','call_requested','consult_booked','proposal_sent','converted','not_ready') THEN
    RAISE EXCEPTION 'invalid lead_stage: %', NEW.lead_stage;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER validate_pause_webinar_registration_trg
  BEFORE INSERT OR UPDATE ON public.pause_webinar_registrations
  FOR EACH ROW EXECUTE FUNCTION public.validate_pause_webinar_registration();

CREATE INDEX idx_pause_webinar_registrations_email ON public.pause_webinar_registrations(email);
CREATE INDEX idx_pause_webinar_registrations_user_id ON public.pause_webinar_registrations(user_id);
CREATE INDEX idx_pause_webinar_registrations_lead_stage ON public.pause_webinar_registrations(lead_stage);

CREATE TABLE public.readiness_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  item_key TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, item_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.readiness_checklist_items TO authenticated;
GRANT ALL ON public.readiness_checklist_items TO service_role;
ALTER TABLE public.readiness_checklist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own checklist items"
  ON public.readiness_checklist_items FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER readiness_checklist_items_updated_at
  BEFORE UPDATE ON public.readiness_checklist_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.readiness_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  documentation_pct INT DEFAULT 0,
  training_pct INT DEFAULT 0,
  compliance_pct INT DEFAULT 0,
  billing_pct INT DEFAULT 0,
  business_pct INT DEFAULT 0,
  growth_pct INT DEFAULT 0,
  overall_pct INT DEFAULT 0,
  level TEXT,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.readiness_scores TO authenticated;
GRANT ALL ON public.readiness_scores TO service_role;
ALTER TABLE public.readiness_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own readiness score"
  ON public.readiness_scores FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER readiness_scores_updated_at
  BEFORE UPDATE ON public.readiness_scores
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.compliance_vault_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  notes TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.compliance_vault_files TO authenticated;
GRANT ALL ON public.compliance_vault_files TO service_role;
ALTER TABLE public.compliance_vault_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own vault files"
  ON public.compliance_vault_files FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER compliance_vault_files_updated_at
  BEFORE UPDATE ON public.compliance_vault_files
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.validate_vault_file()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.category) > 100 THEN RAISE EXCEPTION 'category max 100'; END IF;
  IF length(NEW.file_name) > 500 THEN RAISE EXCEPTION 'file_name max 500'; END IF;
  IF length(NEW.file_path) > 1000 THEN RAISE EXCEPTION 'file_path max 1000'; END IF;
  IF NEW.mime_type IS NOT NULL AND length(NEW.mime_type) > 200 THEN RAISE EXCEPTION 'mime_type max 200'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  IF NEW.size_bytes IS NOT NULL AND NEW.size_bytes > 26214400 THEN RAISE EXCEPTION 'file size exceeds 25MB'; END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER validate_vault_file_trg
  BEFORE INSERT OR UPDATE ON public.compliance_vault_files
  FOR EACH ROW EXECUTE FUNCTION public.validate_vault_file();

-- Storage policies for compliance-vault bucket (bucket created via tool)
CREATE POLICY "Users read own vault objects"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'compliance-vault' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users insert own vault objects"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'compliance-vault' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users update own vault objects"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'compliance-vault' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users delete own vault objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'compliance-vault' AND (storage.foldername(name))[1] = auth.uid()::text);
