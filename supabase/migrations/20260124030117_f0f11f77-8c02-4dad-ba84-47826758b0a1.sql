-- Create table for DODD training events scraped from their website
CREATE TABLE public.dodd_training_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE,
  event_time TEXT,
  location TEXT,
  event_type TEXT NOT NULL DEFAULT 'training',
  registration_url TEXT,
  source_url TEXT NOT NULL,
  is_empathy_training BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(title, event_date, source_url)
);

-- Enable RLS
ALTER TABLE public.dodd_training_events ENABLE ROW LEVEL SECURITY;

-- Allow public read access since this is public DODD data
CREATE POLICY "DODD training events are publicly readable"
  ON public.dodd_training_events
  FOR SELECT
  USING (true);

-- Only service role can insert/update (from edge function)
CREATE POLICY "Service role can manage training events"
  ON public.dodd_training_events
  FOR ALL
  USING (auth.role() = 'service_role');

-- Create trigger for updated_at
CREATE TRIGGER update_dodd_training_events_updated_at
  BEFORE UPDATE ON public.dodd_training_events
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create user reminder subscriptions table
CREATE TABLE public.training_event_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  training_event_id UUID NOT NULL REFERENCES public.dodd_training_events(id) ON DELETE CASCADE,
  reminder_sent BOOLEAN DEFAULT false,
  reminder_days_before INTEGER DEFAULT 7,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, training_event_id)
);

-- Enable RLS
ALTER TABLE public.training_event_reminders ENABLE ROW LEVEL SECURITY;

-- Users can manage their own reminders
CREATE POLICY "Users can view their own training reminders"
  ON public.training_event_reminders
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own training reminders"
  ON public.training_event_reminders
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own training reminders"
  ON public.training_event_reminders
  FOR DELETE
  USING (auth.uid() = user_id);