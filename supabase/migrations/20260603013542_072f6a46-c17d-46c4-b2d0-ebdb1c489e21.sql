-- 1. Add aspiring_provider to role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'aspiring_provider';

-- 2. Aspiring providers (leads) table
CREATE TABLE public.aspiring_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  county TEXT,
  service_line TEXT,
  signup_source TEXT DEFAULT 'landing_page',
  utm_source TEXT,
  utm_campaign TEXT,
  referrer_user_id UUID,
  converted_to_user_id UUID,
  drip_step INTEGER NOT NULL DEFAULT 0,
  last_drip_sent_at TIMESTAMPTZ,
  unsubscribed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT aspiring_providers_email_unique UNIQUE (email),
  CONSTRAINT aspiring_providers_email_check CHECK (char_length(email) BETWEEN 3 AND 255),
  CONSTRAINT aspiring_providers_name_check CHECK (char_length(full_name) BETWEEN 1 AND 120)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.aspiring_providers TO authenticated;
GRANT ALL ON public.aspiring_providers TO service_role;

ALTER TABLE public.aspiring_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all leads"
  ON public.aspiring_providers FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update leads"
  ON public.aspiring_providers FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete leads"
  ON public.aspiring_providers FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- No INSERT policy: writes happen via edge function with service role.

CREATE INDEX idx_aspiring_providers_email ON public.aspiring_providers (email);
CREATE INDEX idx_aspiring_providers_created ON public.aspiring_providers (created_at DESC);

-- 3. Aspiring provider progress table
CREATE TABLE public.aspiring_provider_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  phase TEXT NOT NULL,
  task_key TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT aspiring_progress_unique UNIQUE (user_id, phase, task_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.aspiring_provider_progress TO authenticated;
GRANT ALL ON public.aspiring_provider_progress TO service_role;

ALTER TABLE public.aspiring_provider_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own progress"
  ON public.aspiring_provider_progress FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users insert own progress"
  ON public.aspiring_provider_progress FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own progress"
  ON public.aspiring_provider_progress FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own progress"
  ON public.aspiring_provider_progress FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_aspiring_progress_user ON public.aspiring_provider_progress (user_id);

-- 4. Pause prep config (single row)
CREATE TABLE public.pause_prep_config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  pause_lift_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '180 days'),
  banner_enabled BOOLEAN NOT NULL DEFAULT true,
  banner_message TEXT DEFAULT 'DODD has paused new provider applications for 6 months. Know someone preparing to apply? Refer them to FocusOS Pause Prep.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pause_prep_config_single_row CHECK (id = 1)
);

GRANT SELECT ON public.pause_prep_config TO anon;
GRANT SELECT, UPDATE ON public.pause_prep_config TO authenticated;
GRANT ALL ON public.pause_prep_config TO service_role;

ALTER TABLE public.pause_prep_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read pause config"
  ON public.pause_prep_config FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can update pause config"
  ON public.pause_prep_config FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

INSERT INTO public.pause_prep_config (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 5. updated_at triggers
CREATE TRIGGER update_aspiring_providers_updated_at
  BEFORE UPDATE ON public.aspiring_providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_aspiring_progress_updated_at
  BEFORE UPDATE ON public.aspiring_provider_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pause_prep_config_updated_at
  BEFORE UPDATE ON public.pause_prep_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();