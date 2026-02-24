
-- Table for storing role selections
CREATE TABLE public.role_selections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'staff')),
  email TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  referrer TEXT,
  page_url TEXT,
  device_type TEXT,
  webhook_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.role_selections ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public form)
CREATE POLICY "Anyone can insert role selections"
  ON public.role_selections FOR INSERT
  WITH CHECK (true);

-- Only admins can view
CREATE POLICY "Admins can view role selections"
  ON public.role_selections FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Table for admin-configurable settings
CREATE TABLE public.role_page_config (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  config_key TEXT NOT NULL UNIQUE,
  config_value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.role_page_config ENABLE ROW LEVEL SECURITY;

-- Anyone can read config (needed for thank-you pages)
CREATE POLICY "Anyone can read role page config"
  ON public.role_page_config FOR SELECT
  USING (true);

-- Only admins can update config
CREATE POLICY "Admins can update role page config"
  ON public.role_page_config FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert role page config"
  ON public.role_page_config FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed default config values
INSERT INTO public.role_page_config (config_key, config_value) VALUES
  ('webhook_url', ''),
  ('owner_primary_cta_url', '#'),
  ('owner_secondary_cta_url', '#'),
  ('admin_primary_cta_url', '#'),
  ('staff_primary_cta_url', '#'),
  ('default_share_message', 'Check out FocusOS for DODD compliance resources:'),
  ('headline', 'Quick question so I send you the right DODD resources'),
  ('subheadline', 'Pick the option that best fits your role. This takes 5 seconds and helps me send you the right tools, invites, and updates.'),
  ('owner_button_title', 'I own or run a DODD agency'),
  ('owner_button_desc', 'Get the Audit Ready Clinic invite and the Fix It This Week checklist.'),
  ('admin_button_title', 'I am an admin or manager'),
  ('admin_button_desc', 'Get workflows, tracking tools, and implementation tips that keep you ready year round.'),
  ('staff_button_title', 'I am staff (DSP, QIDP, trainer, etc.)'),
  ('staff_button_desc', 'Get practical training resources, documentation tips, and what to send your leadership team.');

-- Add updated_at trigger
CREATE TRIGGER update_role_page_config_updated_at
  BEFORE UPDATE ON public.role_page_config
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
