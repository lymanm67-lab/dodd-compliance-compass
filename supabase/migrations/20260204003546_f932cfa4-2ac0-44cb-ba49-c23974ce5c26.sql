-- Create table for Focus OS Group Coaching waitlist signups
CREATE TABLE public.group_coaching_signups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  provider_type TEXT,
  current_phase TEXT,
  source_page TEXT DEFAULT 'paperwork-playbook',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.group_coaching_signups ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (public signup form)
CREATE POLICY "Anyone can signup for group coaching"
ON public.group_coaching_signups
FOR INSERT
WITH CHECK (true);

-- Only admins can view signups (handled via backend)
CREATE POLICY "Authenticated users can view own signup"
ON public.group_coaching_signups
FOR SELECT
USING (email = current_setting('request.jwt.claims', true)::json->>'email');

-- Add updated_at trigger
CREATE TRIGGER update_group_coaching_signups_updated_at
BEFORE UPDATE ON public.group_coaching_signups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();