
-- Trust Centers (one per agency/user)
CREATE TABLE public.trust_centers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  agency_name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#0f1b3d',
  is_published BOOLEAN NOT NULL DEFAULT false,
  contact_email TEXT,
  contact_phone TEXT,
  website_url TEXT,
  show_hipaa BOOLEAN NOT NULL DEFAULT true,
  show_soc2 BOOLEAN NOT NULL DEFAULT true,
  show_baa BOOLEAN NOT NULL DEFAULT true,
  show_mui_stats BOOLEAN NOT NULL DEFAULT false,
  show_certifications BOOLEAN NOT NULL DEFAULT true,
  custom_intro TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_trust_centers_user ON public.trust_centers(user_id);
CREATE INDEX idx_trust_centers_slug ON public.trust_centers(slug) WHERE is_published = true;

CREATE OR REPLACE FUNCTION public.validate_trust_centers()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.slug) > 80 OR NEW.slug !~ '^[a-z0-9][a-z0-9-]{1,79}$' THEN
    RAISE EXCEPTION 'slug must be lowercase alphanumeric/dashes, 2-80 chars';
  END IF;
  IF length(NEW.agency_name) > 200 THEN RAISE EXCEPTION 'agency_name max 200'; END IF;
  IF NEW.tagline IS NOT NULL AND length(NEW.tagline) > 300 THEN RAISE EXCEPTION 'tagline max 300'; END IF;
  IF NEW.custom_intro IS NOT NULL AND length(NEW.custom_intro) > 5000 THEN RAISE EXCEPTION 'custom_intro max 5000'; END IF;
  IF NEW.contact_email IS NOT NULL AND length(NEW.contact_email) > 320 THEN RAISE EXCEPTION 'contact_email max 320'; END IF;
  IF NEW.primary_color IS NOT NULL AND NEW.primary_color !~ '^#[0-9a-fA-F]{6}$' THEN RAISE EXCEPTION 'primary_color must be hex'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_trust_centers BEFORE INSERT OR UPDATE ON public.trust_centers
FOR EACH ROW EXECUTE FUNCTION public.validate_trust_centers();

CREATE TRIGGER trg_trust_centers_updated BEFORE UPDATE ON public.trust_centers
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.trust_centers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their trust center" ON public.trust_centers
FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Published trust centers are publicly viewable" ON public.trust_centers
FOR SELECT TO anon, authenticated USING (is_published = true);

-- Sections (custom content blocks)
CREATE TABLE public.trust_center_sections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trust_center_id UUID NOT NULL REFERENCES public.trust_centers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  section_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  icon TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  is_gated BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tcs_center ON public.trust_center_sections(trust_center_id, sort_order);

CREATE OR REPLACE FUNCTION public.validate_trust_center_sections()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.title) > 200 THEN RAISE EXCEPTION 'title max 200'; END IF;
  IF NEW.body IS NOT NULL AND length(NEW.body) > 10000 THEN RAISE EXCEPTION 'body max 10000'; END IF;
  IF length(NEW.section_type) > 50 THEN RAISE EXCEPTION 'section_type max 50'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_tcs BEFORE INSERT OR UPDATE ON public.trust_center_sections
FOR EACH ROW EXECUTE FUNCTION public.validate_trust_center_sections();

CREATE TRIGGER trg_tcs_updated BEFORE UPDATE ON public.trust_center_sections
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.trust_center_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage sections" ON public.trust_center_sections
FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can view sections of published centers" ON public.trust_center_sections
FOR SELECT TO anon, authenticated USING (
  is_visible = true AND EXISTS (
    SELECT 1 FROM public.trust_centers tc WHERE tc.id = trust_center_id AND tc.is_published = true
  )
);

-- Document requests (gated access)
CREATE TABLE public.trust_center_doc_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  trust_center_id UUID NOT NULL REFERENCES public.trust_centers(id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL,
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_company TEXT,
  document_requested TEXT NOT NULL,
  purpose TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tcdr_owner ON public.trust_center_doc_requests(owner_user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.validate_tc_doc_requests()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.requester_name) > 200 THEN RAISE EXCEPTION 'requester_name max 200'; END IF;
  IF length(NEW.requester_email) > 320 THEN RAISE EXCEPTION 'requester_email max 320'; END IF;
  IF NEW.requester_company IS NOT NULL AND length(NEW.requester_company) > 200 THEN RAISE EXCEPTION 'requester_company max 200'; END IF;
  IF length(NEW.document_requested) > 200 THEN RAISE EXCEPTION 'document_requested max 200'; END IF;
  IF NEW.purpose IS NOT NULL AND length(NEW.purpose) > 2000 THEN RAISE EXCEPTION 'purpose max 2000'; END IF;
  IF NEW.status NOT IN ('pending','approved','denied') THEN RAISE EXCEPTION 'invalid status'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_tcdr BEFORE INSERT OR UPDATE ON public.trust_center_doc_requests
FOR EACH ROW EXECUTE FUNCTION public.validate_tc_doc_requests();

ALTER TABLE public.trust_center_doc_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners view their doc requests" ON public.trust_center_doc_requests
FOR SELECT TO authenticated USING (auth.uid() = owner_user_id);

CREATE POLICY "Owners update status" ON public.trust_center_doc_requests
FOR UPDATE TO authenticated USING (auth.uid() = owner_user_id);

CREATE POLICY "Anyone can submit a doc request" ON public.trust_center_doc_requests
FOR INSERT TO anon, authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.trust_centers tc WHERE tc.id = trust_center_id AND tc.is_published = true AND tc.user_id = owner_user_id)
);
