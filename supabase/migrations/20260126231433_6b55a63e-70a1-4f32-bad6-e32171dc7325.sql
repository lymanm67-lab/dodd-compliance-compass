-- Create email_opens table for tracking email opens
CREATE TABLE public.email_opens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  campaign TEXT NOT NULL,
  template TEXT,
  subject_variant TEXT,
  opened_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT
);

-- Create indexes for faster lookups
CREATE INDEX idx_email_opens_email ON public.email_opens(email);
CREATE INDEX idx_email_opens_campaign ON public.email_opens(campaign);
CREATE INDEX idx_email_opens_opened_at ON public.email_opens(opened_at);
CREATE INDEX idx_email_opens_subject_variant ON public.email_opens(subject_variant);

-- Enable RLS
ALTER TABLE public.email_opens ENABLE ROW LEVEL SECURITY;

-- Allow inserts from edge functions (no auth required for tracking pixel)
CREATE POLICY "Allow anonymous inserts for open tracking"
ON public.email_opens
FOR INSERT
WITH CHECK (true);

-- Only admins can view open data
CREATE POLICY "Admins can view all email opens"
ON public.email_opens
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Add subject_variant column to email_link_clicks for A/B tracking
ALTER TABLE public.email_link_clicks 
ADD COLUMN IF NOT EXISTS subject_variant TEXT;