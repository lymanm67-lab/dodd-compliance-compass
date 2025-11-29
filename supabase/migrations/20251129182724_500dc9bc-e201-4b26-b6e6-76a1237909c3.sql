-- Create table to track follow-up email scheduling
CREATE TABLE public.consultation_followups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  primary_need TEXT,
  budget_range TEXT,
  timeline TEXT,
  sequence_step INTEGER NOT NULL DEFAULT 1,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.consultation_followups ENABLE ROW LEVEL SECURITY;

-- Allow service role to manage (for edge function)
CREATE POLICY "Service role can manage followups" 
ON public.consultation_followups 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create index for efficient querying of pending followups
CREATE INDEX idx_consultation_followups_pending ON public.consultation_followups (scheduled_for) WHERE status = 'pending';

-- Enable pg_cron and pg_net extensions for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;