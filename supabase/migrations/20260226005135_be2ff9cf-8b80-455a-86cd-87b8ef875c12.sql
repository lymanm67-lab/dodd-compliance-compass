
-- Table to track weekly marketing agent runs
CREATE TABLE public.marketing_agent_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running',
  blog_post_id UUID,
  email_campaign_id UUID,
  social_media_pack JSONB,
  blog_topic TEXT,
  email_subject TEXT,
  emails_sent INT DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.marketing_agent_runs ENABLE ROW LEVEL SECURITY;

-- Admin-only access
CREATE POLICY "Admins can view marketing agent runs"
  ON public.marketing_agent_runs
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage marketing agent runs"
  ON public.marketing_agent_runs
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));
