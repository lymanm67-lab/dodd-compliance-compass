
-- Live page share broadcast sessions
CREATE TABLE public.page_share_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  share_code TEXT NOT NULL UNIQUE,
  presenter_user_id UUID NOT NULL,
  current_path TEXT NOT NULL DEFAULT '/',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.page_share_sessions ENABLE ROW LEVEL SECURITY;

-- Presenter can manage their own sessions
CREATE POLICY "Presenters can manage own sessions"
  ON public.page_share_sessions
  FOR ALL
  USING (auth.uid() = presenter_user_id)
  WITH CHECK (auth.uid() = presenter_user_id);

-- Anyone can read active sessions by share code (audience joins)
CREATE POLICY "Anyone can read active sessions"
  ON public.page_share_sessions
  FOR SELECT
  USING (is_active = true);

-- Enable realtime for live sync
ALTER PUBLICATION supabase_realtime ADD TABLE public.page_share_sessions;

-- Auto-update updated_at
CREATE TRIGGER update_page_share_sessions_updated_at
  BEFORE UPDATE ON public.page_share_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
