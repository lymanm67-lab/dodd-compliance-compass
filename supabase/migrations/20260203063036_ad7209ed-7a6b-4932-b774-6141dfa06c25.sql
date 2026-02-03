-- Create table for expansion reminder settings
CREATE TABLE public.expansion_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  state_code TEXT NOT NULL,
  state_name TEXT NOT NULL,
  launch_date TEXT,
  reminder_days INTEGER[] DEFAULT '{30, 14, 7}',
  email_enabled BOOLEAN DEFAULT true,
  last_reminder_sent TIMESTAMP WITH TIME ZONE,
  next_reminder_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(state_code)
);

-- Enable RLS
ALTER TABLE public.expansion_reminders ENABLE ROW LEVEL SECURITY;

-- Allow admins to manage reminders (public read for edge function)
CREATE POLICY "Anyone can view expansion reminders"
ON public.expansion_reminders
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage expansion reminders"
ON public.expansion_reminders
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_expansion_reminders_updated_at
BEFORE UPDATE ON public.expansion_reminders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();