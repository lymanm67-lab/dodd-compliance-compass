-- Create table for behavioral segments
CREATE TABLE public.lead_behavior_segments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  segment TEXT NOT NULL,
  lead_source TEXT,
  first_open_at TIMESTAMP WITH TIME ZONE,
  first_click_at TIMESTAMP WITH TIME ZONE,
  converted_at TIMESTAMP WITH TIME ZONE,
  last_email_sent_at TIMESTAMP WITH TIME ZONE,
  emails_sent INTEGER DEFAULT 0,
  opens_count INTEGER DEFAULT 0,
  clicks_count INTEGER DEFAULT 0,
  behavioral_followup_step INTEGER DEFAULT 0,
  next_followup_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index on email for fast lookups
CREATE INDEX idx_lead_behavior_segments_email ON public.lead_behavior_segments(email);
CREATE INDEX idx_lead_behavior_segments_segment ON public.lead_behavior_segments(segment);
CREATE INDEX idx_lead_behavior_segments_status ON public.lead_behavior_segments(status);
CREATE INDEX idx_lead_behavior_segments_next_followup ON public.lead_behavior_segments(next_followup_at);

-- Enable RLS
ALTER TABLE public.lead_behavior_segments ENABLE ROW LEVEL SECURITY;

-- Admin-only access (uses service role in edge function)
CREATE POLICY "Allow service role full access"
ON public.lead_behavior_segments
FOR ALL
USING (true)
WITH CHECK (true);

-- Add trigger for updated_at
CREATE TRIGGER update_lead_behavior_segments_updated_at
BEFORE UPDATE ON public.lead_behavior_segments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add subject_variant column to email_link_clicks if not exists
ALTER TABLE public.email_link_clicks ADD COLUMN IF NOT EXISTS subject_variant TEXT;