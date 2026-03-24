
-- Outreach leads table
CREATE TABLE public.outreach_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  phone TEXT,
  first_name TEXT,
  last_name TEXT,
  company TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  status TEXT NOT NULL DEFAULT 'new',
  score INTEGER DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  custom_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Outreach sequences table
CREATE TABLE public.outreach_sequences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Outreach sequence steps
CREATE TABLE public.outreach_steps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sequence_id UUID NOT NULL REFERENCES public.outreach_sequences(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL DEFAULT 1,
  channel TEXT NOT NULL DEFAULT 'email',
  delay_days INTEGER NOT NULL DEFAULT 0,
  subject TEXT,
  body TEXT,
  template_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Outreach enrollments (lead assigned to a sequence)
CREATE TABLE public.outreach_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES public.outreach_leads(id) ON DELETE CASCADE,
  sequence_id UUID NOT NULL REFERENCES public.outreach_sequences(id) ON DELETE CASCADE,
  current_step INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_step_at TIMESTAMPTZ,
  next_step_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(lead_id, sequence_id)
);

-- Outreach activity log
CREATE TABLE public.outreach_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES public.outreach_enrollments(id) ON DELETE SET NULL,
  lead_id UUID NOT NULL REFERENCES public.outreach_leads(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  action TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent',
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.outreach_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_activities ENABLE ROW LEVEL SECURITY;

-- RLS policies for outreach_leads
CREATE POLICY "Users manage own outreach leads" ON public.outreach_leads FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- RLS policies for outreach_sequences
CREATE POLICY "Users manage own outreach sequences" ON public.outreach_sequences FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- RLS policies for outreach_steps (via sequence ownership)
CREATE POLICY "Users manage own sequence steps" ON public.outreach_steps FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM public.outreach_sequences WHERE id = outreach_steps.sequence_id AND user_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.outreach_sequences WHERE id = outreach_steps.sequence_id AND user_id = auth.uid())
);

-- RLS policies for outreach_enrollments
CREATE POLICY "Users manage own enrollments" ON public.outreach_enrollments FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- RLS policies for outreach_activities
CREATE POLICY "Users manage own outreach activities" ON public.outreach_activities FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Indexes
CREATE INDEX idx_outreach_leads_user ON public.outreach_leads(user_id, created_at);
CREATE INDEX idx_outreach_enrollments_next ON public.outreach_enrollments(status, next_step_at);
CREATE INDEX idx_outreach_activities_lead ON public.outreach_activities(lead_id, created_at);

-- Updated_at triggers
CREATE TRIGGER set_outreach_leads_updated BEFORE UPDATE ON public.outreach_leads FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_outreach_sequences_updated BEFORE UPDATE ON public.outreach_sequences FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_outreach_enrollments_updated BEFORE UPDATE ON public.outreach_enrollments FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
