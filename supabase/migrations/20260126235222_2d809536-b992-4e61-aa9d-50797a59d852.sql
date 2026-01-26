-- Create email deliverability metrics table
CREATE TABLE public.email_deliverability_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  emails_sent INTEGER DEFAULT 0,
  emails_delivered INTEGER DEFAULT 0,
  emails_bounced INTEGER DEFAULT 0,
  soft_bounces INTEGER DEFAULT 0,
  hard_bounces INTEGER DEFAULT 0,
  spam_complaints INTEGER DEFAULT 0,
  unsubscribes INTEGER DEFAULT 0,
  delivery_rate NUMERIC(5,2) DEFAULT 0,
  bounce_rate NUMERIC(5,2) DEFAULT 0,
  spam_rate NUMERIC(5,2) DEFAULT 0,
  sender_score INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(date)
);

-- Create email bounce log for detailed tracking
CREATE TABLE public.email_bounce_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  bounce_type VARCHAR(50) NOT NULL, -- 'hard', 'soft', 'spam_complaint'
  reason TEXT,
  campaign VARCHAR(255),
  occurred_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lead score email triggers table
CREATE TABLE public.lead_score_triggers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  min_score INTEGER NOT NULL,
  max_score INTEGER,
  email_template TEXT NOT NULL,
  subject VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  delay_hours INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email reminder queue for unopened emails
CREATE TABLE public.email_reminder_queue (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  original_email_id UUID,
  recipient_email VARCHAR(255) NOT NULL,
  campaign VARCHAR(255),
  original_sent_at TIMESTAMP WITH TIME ZONE NOT NULL,
  reminder_scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  reminder_sent_at TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'cancelled', 'opened'
  attempt_number INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_deliverability_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_bounce_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_score_triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_reminder_queue ENABLE ROW LEVEL SECURITY;

-- Admin-only policies
CREATE POLICY "Admins can manage deliverability metrics"
ON public.email_deliverability_metrics
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage bounce logs"
ON public.email_bounce_log
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage lead score triggers"
ON public.lead_score_triggers
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage reminder queue"
ON public.email_reminder_queue
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Insert default lead score triggers
INSERT INTO public.lead_score_triggers (name, min_score, max_score, subject, email_template) VALUES
('Hot Lead Welcome', 80, NULL, '🔥 You''re Ready to Transform Your Compliance!', '<p>Hi {{first_name}},</p><p>Your engagement shows you''re serious about compliance. Let''s schedule a quick call to discuss your specific needs.</p>'),
('Warm Lead Nurture', 50, 79, 'See How We Help Agencies Like Yours', '<p>Hi {{first_name}},</p><p>We noticed you''ve been exploring our compliance tools. Here are 3 ways we can help your agency...</p>'),
('Engaged Lead Education', 25, 49, 'Free Compliance Tips Just for You', '<p>Hi {{first_name}},</p><p>As someone interested in staying compliant, here are this week''s top insights...</p>'),
('Cold Lead Re-engagement', 0, 24, 'We Miss You! Here''s What''s New', '<p>Hi {{first_name}},</p><p>It''s been a while! Here''s what''s changed in Ohio DD compliance...</p>');

-- Create trigger for updated_at
CREATE TRIGGER update_email_deliverability_metrics_updated_at
BEFORE UPDATE ON public.email_deliverability_metrics
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lead_score_triggers_updated_at
BEFORE UPDATE ON public.lead_score_triggers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();