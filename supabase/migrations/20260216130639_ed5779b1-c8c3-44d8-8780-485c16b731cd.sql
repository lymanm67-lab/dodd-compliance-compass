
-- =============================================
-- AI VIDEO WORKER MODULE - DATABASE SCHEMA
-- =============================================

-- Enum types
CREATE TYPE public.video_app AS ENUM ('compliance_compass', 'sacred_greeks');
CREATE TYPE public.video_job_status AS ENUM ('draft', 'queued', 'generating_script', 'generating_video', 'processing', 'completed', 'failed', 'cancelled');
CREATE TYPE public.video_template AS ENUM (
  'micro_training', 'policy_update_brief', 'evidence_pack_walkthrough',
  'proof_objection_short', 'proof_mini_teaching', 'conversation_prep', 'weekly_devotional'
);
CREATE TYPE public.content_card_type AS ENUM ('objection_card', 'proof_lesson', 'scripture_reference');
CREATE TYPE public.content_card_status AS ENUM ('draft', 'approved', 'archived');

-- 1) Brand Presets (per app)
CREATE TABLE public.video_brand_presets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  app video_app NOT NULL,
  preset_name TEXT NOT NULL,
  logo_url TEXT,
  font_family TEXT,
  primary_color TEXT,
  secondary_color TEXT,
  intro_text TEXT,
  outro_text TEXT,
  default_cta TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id UUID NOT NULL
);

ALTER TABLE public.video_brand_presets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage brand presets" ON public.video_brand_presets
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view brand presets" ON public.video_brand_presets
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- 2) Sacred Greeks Content Cards
CREATE TABLE public.sg_content_cards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  card_type content_card_type NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  scripture_ref TEXT,
  source_citation TEXT,
  tags TEXT[] DEFAULT '{}',
  status content_card_status NOT NULL DEFAULT 'draft',
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id UUID NOT NULL
);

ALTER TABLE public.sg_content_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage content cards" ON public.sg_content_cards
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view approved cards" ON public.sg_content_cards
  FOR SELECT USING (auth.uid() IS NOT NULL AND status = 'approved');

-- 3) Video Requests (main table)
CREATE TABLE public.video_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  app video_app NOT NULL,
  template video_template NOT NULL,
  title TEXT NOT NULL,
  audience TEXT,
  tone TEXT DEFAULT 'professional',
  target_length_seconds INTEGER DEFAULT 60,
  cta TEXT,
  input_notes TEXT,
  script TEXT,
  scene_plan JSONB,
  is_script_ai_generated BOOLEAN DEFAULT false,
  brand_preset_id UUID REFERENCES public.video_brand_presets(id),
  content_card_ids UUID[] DEFAULT '{}',
  citations JSONB DEFAULT '[]',
  phi_check_passed BOOLEAN,
  phi_warnings TEXT[],
  source_grounding_passed BOOLEAN,
  source_grounding_warnings TEXT[],
  status video_job_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.video_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own video requests" ON public.video_requests
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins view all video requests" ON public.video_requests
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- 4) Video Jobs (tracks provider interaction)
CREATE TABLE public.video_jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES public.video_requests(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  provider TEXT NOT NULL DEFAULT 'runway',
  provider_task_id TEXT,
  provider_model TEXT DEFAULT 'gen4.5',
  provider_status TEXT,
  prompt_sent TEXT,
  status video_job_status NOT NULL DEFAULT 'queued',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  error_message TEXT,
  cost_cents INTEGER,
  duration_ms INTEGER,
  video_url TEXT,
  video_storage_path TEXT,
  thumbnail_url TEXT,
  captions_vtt TEXT,
  captions_srt TEXT,
  transcript TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id UUID NOT NULL
);

ALTER TABLE public.video_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own video jobs" ON public.video_jobs
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins view all video jobs" ON public.video_jobs
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- 5) Video Generation Audit Log
CREATE TABLE public.video_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  app video_app,
  request_id UUID REFERENCES public.video_requests(id),
  job_id UUID REFERENCES public.video_jobs(id),
  details JSONB DEFAULT '{}',
  phi_blocked BOOLEAN DEFAULT false,
  source_grounding_failed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.video_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own audit log" ON public.video_audit_log
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins view all audit logs" ON public.video_audit_log
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert own audit log" ON public.video_audit_log
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_video_requests_user ON public.video_requests(user_id);
CREATE INDEX idx_video_requests_app ON public.video_requests(app);
CREATE INDEX idx_video_requests_status ON public.video_requests(status);
CREATE INDEX idx_video_jobs_request ON public.video_jobs(request_id);
CREATE INDEX idx_video_jobs_status ON public.video_jobs(status);
CREATE INDEX idx_video_audit_log_user ON public.video_audit_log(user_id);
CREATE INDEX idx_sg_content_cards_type ON public.sg_content_cards(card_type);

-- Triggers for updated_at
CREATE TRIGGER update_video_brand_presets_updated_at
  BEFORE UPDATE ON public.video_brand_presets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_sg_content_cards_updated_at
  BEFORE UPDATE ON public.sg_content_cards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_video_requests_updated_at
  BEFORE UPDATE ON public.video_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_video_jobs_updated_at
  BEFORE UPDATE ON public.video_jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for video assets
INSERT INTO storage.buckets (id, name, public) VALUES ('video-assets', 'video-assets', true);

CREATE POLICY "Users can upload own videos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'video-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view own videos" ON storage.objects
  FOR SELECT USING (bucket_id = 'video-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can manage all videos" ON storage.objects
  FOR ALL USING (bucket_id = 'video-assets' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can view video assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'video-assets');
