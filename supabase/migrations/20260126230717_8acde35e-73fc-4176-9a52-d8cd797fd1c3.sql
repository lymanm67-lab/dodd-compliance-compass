-- Create email_link_clicks table for tracking email link engagement
CREATE TABLE public.email_link_clicks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  link_id TEXT NOT NULL,
  link_url TEXT NOT NULL,
  campaign TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  clicked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT
);

-- Create index for faster lookups
CREATE INDEX idx_email_link_clicks_email ON public.email_link_clicks(email);
CREATE INDEX idx_email_link_clicks_campaign ON public.email_link_clicks(campaign);
CREATE INDEX idx_email_link_clicks_clicked_at ON public.email_link_clicks(clicked_at);

-- Enable RLS
ALTER TABLE public.email_link_clicks ENABLE ROW LEVEL SECURITY;

-- Allow inserts from edge functions (no auth required for tracking)
CREATE POLICY "Allow anonymous inserts for link tracking"
ON public.email_link_clicks
FOR INSERT
WITH CHECK (true);

-- Only admins can view click data
CREATE POLICY "Admins can view all link clicks"
ON public.email_link_clicks
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Create email_preferences table for subscription management
CREATE TABLE public.email_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  marketing_emails BOOLEAN DEFAULT true,
  product_updates BOOLEAN DEFAULT true,
  compliance_alerts BOOLEAN DEFAULT true,
  weekly_digest BOOLEAN DEFAULT true,
  unsubscribed_all BOOLEAN DEFAULT false,
  unsubscribe_token TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_email_preferences_email ON public.email_preferences(email);
CREATE INDEX idx_email_preferences_user_id ON public.email_preferences(user_id);
CREATE INDEX idx_email_preferences_unsubscribe_token ON public.email_preferences(unsubscribe_token);

-- Enable RLS
ALTER TABLE public.email_preferences ENABLE ROW LEVEL SECURITY;

-- Users can view their own preferences
CREATE POLICY "Users can view own email preferences"
ON public.email_preferences
FOR SELECT
USING (
  email = auth.email() OR user_id = auth.uid()
);

-- Users can update their own preferences
CREATE POLICY "Users can update own email preferences"
ON public.email_preferences
FOR UPDATE
USING (
  email = auth.email() OR user_id = auth.uid()
);

-- Allow inserts for new subscribers
CREATE POLICY "Allow insert for email preferences"
ON public.email_preferences
FOR INSERT
WITH CHECK (true);

-- Allow anonymous updates via unsubscribe token
CREATE POLICY "Allow anonymous update via unsubscribe token"
ON public.email_preferences
FOR UPDATE
USING (unsubscribe_token IS NOT NULL);

-- Trigger for updated_at
CREATE TRIGGER update_email_preferences_updated_at
BEFORE UPDATE ON public.email_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add schedule for email automation (daily at 10:00 UTC)
SELECT cron.schedule(
  'process-email-followups',
  '0 10 * * *',
  $$SELECT net.http_post(
    url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'SUPABASE_URL') || '/functions/v1/email-followup-automation',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'SUPABASE_SERVICE_ROLE_KEY')
    ),
    body := '{}'::jsonb
  )$$
);