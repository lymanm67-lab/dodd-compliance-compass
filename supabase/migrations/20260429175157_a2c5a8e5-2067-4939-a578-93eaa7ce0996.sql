-- Table to store latest health status per URL
CREATE TABLE public.link_health_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL UNIQUE,
  label TEXT,
  category TEXT,
  last_status_code INTEGER,
  is_ok BOOLEAN NOT NULL DEFAULT true,
  last_error TEXT,
  last_checked_at TIMESTAMP WITH TIME ZONE,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_link_health_is_ok ON public.link_health_status(is_ok);
CREATE INDEX idx_link_health_url ON public.link_health_status(url);

ALTER TABLE public.link_health_status ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read (so the app can show fallback badges)
CREATE POLICY "Authenticated users can read link health"
ON public.link_health_status
FOR SELECT
TO authenticated
USING (true);

-- Public/anon can also read (links may render on public marketing pages)
CREATE POLICY "Anon can read link health"
ON public.link_health_status
FOR SELECT
TO anon
USING (true);

-- No INSERT/UPDATE/DELETE policies = only service role can write

CREATE TRIGGER set_link_health_updated_at
BEFORE UPDATE ON public.link_health_status
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable extensions for cron + http
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;