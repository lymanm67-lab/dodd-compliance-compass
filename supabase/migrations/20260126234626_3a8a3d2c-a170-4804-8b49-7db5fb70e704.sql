-- Add lead scoring columns to lead_behavior_segments
ALTER TABLE public.lead_behavior_segments
ADD COLUMN IF NOT EXISTS lead_score integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS page_visits integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_page_visited text,
ADD COLUMN IF NOT EXISTS last_activity_at timestamptz;

-- Create scheduled campaigns table
CREATE TABLE public.scheduled_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  subject text NOT NULL,
  subject_variant text,
  template_html text NOT NULL,
  segment_filter text[] DEFAULT '{}',
  scheduled_for timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  sent_count integer DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.scheduled_campaigns ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
CREATE POLICY "Admins can manage scheduled campaigns"
ON public.scheduled_campaigns
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create ab_test_results table for tracking winner selection
CREATE TABLE public.ab_test_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  experiment_name text NOT NULL,
  variant_a_opens integer DEFAULT 0,
  variant_b_opens integer DEFAULT 0,
  variant_a_clicks integer DEFAULT 0,
  variant_b_clicks integer DEFAULT 0,
  variant_a_conversions integer DEFAULT 0,
  variant_b_conversions integer DEFAULT 0,
  winner text,
  confidence_level numeric,
  auto_selected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ab_test_results ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can manage ab test results"
ON public.ab_test_results
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_scheduled_campaigns_updated_at
BEFORE UPDATE ON public.scheduled_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ab_test_results_updated_at
BEFORE UPDATE ON public.ab_test_results
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();