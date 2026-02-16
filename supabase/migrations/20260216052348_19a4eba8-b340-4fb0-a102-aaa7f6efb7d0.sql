
-- Content drafts table for AI-generated content
CREATE TABLE public.content_drafts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('blog', 'press_release', 'social_media')),
  title TEXT NOT NULL,
  slug TEXT,
  content TEXT NOT NULL,
  excerpt TEXT,
  meta_description TEXT,
  meta_keywords TEXT,
  target_keyword TEXT,
  platform TEXT, -- for social: linkedin, twitter, facebook
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  ai_model TEXT,
  ai_prompt TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_drafts ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own content drafts"
  ON public.content_drafts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own content drafts"
  ON public.content_drafts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own content drafts"
  ON public.content_drafts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own content drafts"
  ON public.content_drafts FOR DELETE
  USING (auth.uid() = user_id);

-- Public read for published blog posts
CREATE POLICY "Anyone can view published blog posts"
  ON public.content_drafts FOR SELECT
  USING (status = 'published' AND content_type = 'blog');

-- Indexes
CREATE INDEX idx_content_drafts_user_id ON public.content_drafts(user_id);
CREATE INDEX idx_content_drafts_status ON public.content_drafts(status);
CREATE INDEX idx_content_drafts_slug ON public.content_drafts(slug);
CREATE INDEX idx_content_drafts_content_type ON public.content_drafts(content_type);

-- Updated_at trigger
CREATE TRIGGER update_content_drafts_updated_at
  BEFORE UPDATE ON public.content_drafts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
