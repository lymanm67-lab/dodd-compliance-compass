
-- Agencies
CREATE TABLE public.dodd_training_agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  county TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.dodd_training_agency_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.dodd_training_agencies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(agency_id, user_id)
);
CREATE INDEX idx_dta_members_user ON public.dodd_training_agency_members(user_id);
CREATE INDEX idx_dta_members_agency ON public.dodd_training_agency_members(agency_id);

CREATE TABLE public.dodd_training_action_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.dodd_training_agencies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  due_date DATE,
  assigned_to UUID REFERENCES auth.users(id),
  created_by UUID REFERENCES auth.users(id),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_dta_action_items_agency ON public.dodd_training_action_items(agency_id);

CREATE TABLE public.dodd_training_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.dodd_training_agencies(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  category TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_dta_docs_agency ON public.dodd_training_documents(agency_id);

CREATE TABLE public.dodd_training_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES public.dodd_training_agencies(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  author_id UUID REFERENCES auth.users(id),
  visibility TEXT NOT NULL DEFAULT 'agency',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_dta_notes_agency ON public.dodd_training_notes(agency_id);

-- Membership helper (avoids recursive RLS)
CREATE OR REPLACE FUNCTION public.is_dodd_agency_member(_user_id UUID, _agency_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.dodd_training_agency_members
    WHERE user_id = _user_id AND agency_id = _agency_id
  );
$$;

-- Validation
CREATE OR REPLACE FUNCTION public.validate_dodd_training_lengths()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF TG_TABLE_NAME = 'dodd_training_agencies' THEN
    IF length(NEW.name) > 200 THEN RAISE EXCEPTION 'name max 200'; END IF;
    IF NEW.county IS NOT NULL AND length(NEW.county) > 100 THEN RAISE EXCEPTION 'county max 100'; END IF;
    IF NEW.status NOT IN ('active','paused','completed','archived') THEN RAISE EXCEPTION 'invalid status'; END IF;
  ELSIF TG_TABLE_NAME = 'dodd_training_action_items' THEN
    IF length(NEW.title) > 300 THEN RAISE EXCEPTION 'title max 300'; END IF;
    IF NEW.description IS NOT NULL AND length(NEW.description) > 5000 THEN RAISE EXCEPTION 'description max 5000'; END IF;
    IF NEW.status NOT IN ('open','in_progress','blocked','done') THEN RAISE EXCEPTION 'invalid status'; END IF;
  ELSIF TG_TABLE_NAME = 'dodd_training_documents' THEN
    IF length(NEW.file_name) > 300 THEN RAISE EXCEPTION 'file_name max 300'; END IF;
    IF length(NEW.file_path) > 1000 THEN RAISE EXCEPTION 'file_path max 1000'; END IF;
    IF NEW.category IS NOT NULL AND length(NEW.category) > 100 THEN RAISE EXCEPTION 'category max 100'; END IF;
  ELSIF TG_TABLE_NAME = 'dodd_training_notes' THEN
    IF length(NEW.body) > 10000 THEN RAISE EXCEPTION 'body max 10000'; END IF;
    IF NEW.visibility NOT IN ('agency','admin_only') THEN RAISE EXCEPTION 'invalid visibility'; END IF;
  ELSIF TG_TABLE_NAME = 'dodd_training_agency_members' THEN
    IF NEW.member_role NOT IN ('owner','member','viewer') THEN RAISE EXCEPTION 'invalid member_role'; END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_v_dta_agencies BEFORE INSERT OR UPDATE ON public.dodd_training_agencies
  FOR EACH ROW EXECUTE FUNCTION public.validate_dodd_training_lengths();
CREATE TRIGGER trg_v_dta_actions BEFORE INSERT OR UPDATE ON public.dodd_training_action_items
  FOR EACH ROW EXECUTE FUNCTION public.validate_dodd_training_lengths();
CREATE TRIGGER trg_v_dta_docs BEFORE INSERT OR UPDATE ON public.dodd_training_documents
  FOR EACH ROW EXECUTE FUNCTION public.validate_dodd_training_lengths();
CREATE TRIGGER trg_v_dta_notes BEFORE INSERT OR UPDATE ON public.dodd_training_notes
  FOR EACH ROW EXECUTE FUNCTION public.validate_dodd_training_lengths();
CREATE TRIGGER trg_v_dta_members BEFORE INSERT OR UPDATE ON public.dodd_training_agency_members
  FOR EACH ROW EXECUTE FUNCTION public.validate_dodd_training_lengths();

CREATE TRIGGER trg_dta_agencies_updated BEFORE UPDATE ON public.dodd_training_agencies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_dta_actions_updated BEFORE UPDATE ON public.dodd_training_action_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS
ALTER TABLE public.dodd_training_agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dodd_training_agency_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dodd_training_action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dodd_training_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dodd_training_notes ENABLE ROW LEVEL SECURITY;

-- agencies
CREATE POLICY "members or admins view agencies" ON public.dodd_training_agencies FOR SELECT
  USING (public.has_role(auth.uid(),'admin') OR public.is_dodd_agency_member(auth.uid(), id));
CREATE POLICY "admins manage agencies" ON public.dodd_training_agencies FOR ALL
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

-- members
CREATE POLICY "members view own membership rows" ON public.dodd_training_agency_members FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage members" ON public.dodd_training_agency_members FOR ALL
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

-- action items
CREATE POLICY "members view action items" ON public.dodd_training_action_items FOR SELECT
  USING (public.has_role(auth.uid(),'admin') OR public.is_dodd_agency_member(auth.uid(), agency_id));
CREATE POLICY "members update action items" ON public.dodd_training_action_items FOR UPDATE
  USING (public.has_role(auth.uid(),'admin') OR public.is_dodd_agency_member(auth.uid(), agency_id))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.is_dodd_agency_member(auth.uid(), agency_id));
CREATE POLICY "admins insert action items" ON public.dodd_training_action_items FOR INSERT
  WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete action items" ON public.dodd_training_action_items FOR DELETE
  USING (public.has_role(auth.uid(),'admin'));

-- documents
CREATE POLICY "members view docs" ON public.dodd_training_documents FOR SELECT
  USING (public.has_role(auth.uid(),'admin') OR public.is_dodd_agency_member(auth.uid(), agency_id));
CREATE POLICY "members upload docs" ON public.dodd_training_documents FOR INSERT
  WITH CHECK ((public.has_role(auth.uid(),'admin') OR public.is_dodd_agency_member(auth.uid(), agency_id)) AND uploaded_by = auth.uid());
CREATE POLICY "admins delete docs" ON public.dodd_training_documents FOR DELETE
  USING (public.has_role(auth.uid(),'admin'));

-- notes (admin_only hidden from members)
CREATE POLICY "members view agency notes" ON public.dodd_training_notes FOR SELECT
  USING (
    public.has_role(auth.uid(),'admin')
    OR (visibility = 'agency' AND public.is_dodd_agency_member(auth.uid(), agency_id))
  );
CREATE POLICY "admins manage notes" ON public.dodd_training_notes FOR ALL
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('dodd-training-docs','dodd-training-docs', false)
  ON CONFLICT (id) DO NOTHING;

CREATE POLICY "members view dodd training files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'dodd-training-docs'
    AND (
      public.has_role(auth.uid(),'admin')
      OR public.is_dodd_agency_member(auth.uid(), ((storage.foldername(name))[1])::uuid)
    )
  );

CREATE POLICY "members upload dodd training files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'dodd-training-docs'
    AND (
      public.has_role(auth.uid(),'admin')
      OR public.is_dodd_agency_member(auth.uid(), ((storage.foldername(name))[1])::uuid)
    )
  );

CREATE POLICY "admins delete dodd training files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'dodd-training-docs' AND public.has_role(auth.uid(),'admin'));
