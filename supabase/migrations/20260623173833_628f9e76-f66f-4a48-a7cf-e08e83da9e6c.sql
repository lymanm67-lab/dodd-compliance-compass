CREATE TABLE IF NOT EXISTS public.webinar_reminder_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL,
  session_id uuid NOT NULL,
  window_kind text NOT NULL CHECK (window_kind IN ('24h','1h')),
  channel text NOT NULL CHECK (channel IN ('email','sms')),
  sent_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (registration_id, session_id, window_kind, channel)
);
GRANT ALL ON public.webinar_reminder_sends TO service_role;
ALTER TABLE public.webinar_reminder_sends ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service role manages reminder sends" ON public.webinar_reminder_sends FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_wrs_lookup ON public.webinar_reminder_sends (session_id, window_kind, channel);