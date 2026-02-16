
-- Store per-user YouTube OAuth tokens
CREATE TABLE public.youtube_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  channel_id TEXT,
  channel_title TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.youtube_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own YouTube tokens"
  ON public.youtube_tokens FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own YouTube tokens"
  ON public.youtube_tokens FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own YouTube tokens"
  ON public.youtube_tokens FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own YouTube tokens"
  ON public.youtube_tokens FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_youtube_tokens_updated_at
  BEFORE UPDATE ON public.youtube_tokens
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Track YouTube uploads
CREATE TABLE public.youtube_uploads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  video_request_id UUID,
  youtube_video_id TEXT,
  youtube_url TEXT,
  title TEXT NOT NULL,
  description TEXT,
  privacy_status TEXT NOT NULL DEFAULT 'private',
  tags TEXT[],
  status TEXT NOT NULL DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.youtube_uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own YouTube uploads"
  ON public.youtube_uploads FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own YouTube uploads"
  ON public.youtube_uploads FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own YouTube uploads"
  ON public.youtube_uploads FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER update_youtube_uploads_updated_at
  BEFORE UPDATE ON public.youtube_uploads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
