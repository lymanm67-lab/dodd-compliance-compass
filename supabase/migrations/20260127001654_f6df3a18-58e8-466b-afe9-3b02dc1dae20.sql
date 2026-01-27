-- Create webinar registrations table
CREATE TABLE public.webinar_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  webinar_id TEXT NOT NULL,
  webinar_name TEXT NOT NULL,
  webinar_url TEXT NOT NULL,
  registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  attended BOOLEAN DEFAULT false,
  attended_at TIMESTAMP WITH TIME ZONE,
  watched_replay BOOLEAN DEFAULT false,
  replay_watched_at TIMESTAMP WITH TIME ZONE,
  source TEXT, -- ad-lander, email, dedicated-page
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  follow_up_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create webinar campaigns table for managing multiple webinars
CREATE TABLE public.webinar_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  webinar_id TEXT NOT NULL,
  registration_url TEXT NOT NULL,
  scheduled_date TIMESTAMP WITH TIME ZONE,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  registration_points INTEGER DEFAULT 20,
  attendance_points INTEGER DEFAULT 40,
  replay_points INTEGER DEFAULT 15,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add webinar-related columns to lead_behavior_segments
ALTER TABLE public.lead_behavior_segments
ADD COLUMN IF NOT EXISTS webinar_registrations INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS webinar_attendances INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_webinar_at TIMESTAMP WITH TIME ZONE;

-- Enable RLS
ALTER TABLE public.webinar_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webinar_campaigns ENABLE ROW LEVEL SECURITY;

-- Public insert for registrations (anonymous users can register)
CREATE POLICY "Anyone can register for webinars"
ON public.webinar_registrations
FOR INSERT
WITH CHECK (true);

-- Admin read for registrations
CREATE POLICY "Admins can view webinar registrations"
ON public.webinar_registrations
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Admin full access for campaigns
CREATE POLICY "Admins can manage webinar campaigns"
ON public.webinar_campaigns
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Public read for active campaigns (for display on landing pages)
CREATE POLICY "Anyone can view active webinar campaigns"
ON public.webinar_campaigns
FOR SELECT
USING (is_active = true);

-- Trigger for updated_at
CREATE TRIGGER update_webinar_campaigns_updated_at
BEFORE UPDATE ON public.webinar_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();