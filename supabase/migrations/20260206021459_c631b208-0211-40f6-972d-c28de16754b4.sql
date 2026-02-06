
-- Email contacts with tags and scoring (ActiveCampaign-style)
CREATE TABLE public.email_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  company TEXT,
  tags TEXT[] DEFAULT '{}',
  score INTEGER DEFAULT 0,
  source TEXT DEFAULT 'manual',
  status TEXT DEFAULT 'active',
  subscribed BOOLEAN DEFAULT true,
  last_engaged_at TIMESTAMPTZ,
  custom_fields JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.email_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own contacts" ON public.email_contacts FOR ALL USING (auth.uid() = user_id);

CREATE UNIQUE INDEX idx_email_contacts_unique ON public.email_contacts (user_id, email);

CREATE TRIGGER update_email_contacts_updated_at BEFORE UPDATE ON public.email_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Email automations (workflow definitions)
CREATE TABLE public.email_automations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL DEFAULT 'manual',
  trigger_config JSONB DEFAULT '{}',
  steps JSONB DEFAULT '[]',
  status TEXT DEFAULT 'draft',
  total_entered INTEGER DEFAULT 0,
  total_completed INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.email_automations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own automations" ON public.email_automations FOR ALL USING (auth.uid() = user_id);

CREATE TRIGGER update_email_automations_updated_at BEFORE UPDATE ON public.email_automations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Contact activity log for timeline
CREATE TABLE public.email_contact_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id UUID NOT NULL REFERENCES public.email_contacts(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.email_contact_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view contact activities" ON public.email_contact_activities FOR ALL
  USING (EXISTS (SELECT 1 FROM public.email_contacts WHERE id = contact_id AND user_id = auth.uid()));

-- Email lists/segments
CREATE TABLE public.email_lists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT DEFAULT 'static',
  filter_config JSONB DEFAULT '{}',
  contact_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.email_lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own lists" ON public.email_lists FOR ALL USING (auth.uid() = user_id);

CREATE TRIGGER update_email_lists_updated_at BEFORE UPDATE ON public.email_lists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
