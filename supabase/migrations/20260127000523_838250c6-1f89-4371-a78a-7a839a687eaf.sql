-- Create lead activity log for timeline tracking
CREATE TABLE public.lead_activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  activity_type VARCHAR(50) NOT NULL, -- 'email_open', 'email_click', 'page_visit', 'signup', 'snapshot_start'
  activity_details JSONB DEFAULT '{}',
  campaign VARCHAR(255),
  page_url TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  occurred_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for efficient timeline queries
CREATE INDEX idx_lead_activity_email ON public.lead_activity_log(email);
CREATE INDEX idx_lead_activity_occurred ON public.lead_activity_log(occurred_at DESC);

-- Create domain warmup tracker table
CREATE TABLE public.domain_warmup_schedule (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  domain VARCHAR(255) NOT NULL,
  warmup_day INTEGER NOT NULL DEFAULT 1,
  target_volume INTEGER NOT NULL,
  actual_volume INTEGER DEFAULT 0,
  delivery_rate NUMERIC(5,2) DEFAULT 100,
  bounce_rate NUMERIC(5,2) DEFAULT 0,
  spam_rate NUMERIC(5,2) DEFAULT 0,
  reputation_score INTEGER DEFAULT 100,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'in_progress', 'completed', 'paused'
  scheduled_date DATE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_domain_warmup_domain ON public.domain_warmup_schedule(domain);
CREATE INDEX idx_domain_warmup_date ON public.domain_warmup_schedule(scheduled_date);

-- Add predictive scoring columns to lead_behavior_segments
ALTER TABLE public.lead_behavior_segments 
ADD COLUMN IF NOT EXISTS predictive_score NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS conversion_probability NUMERIC(5,4) DEFAULT 0,
ADD COLUMN IF NOT EXISTS days_since_first_activity INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS engagement_velocity NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS predicted_convert_date DATE;

-- Enable RLS on new tables
ALTER TABLE public.lead_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domain_warmup_schedule ENABLE ROW LEVEL SECURITY;

-- Public read for admin access (these are admin-only tables accessed via service role)
CREATE POLICY "Allow public read for lead_activity_log" ON public.lead_activity_log FOR SELECT USING (true);
CREATE POLICY "Allow public insert for lead_activity_log" ON public.lead_activity_log FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read for domain_warmup_schedule" ON public.domain_warmup_schedule FOR SELECT USING (true);
CREATE POLICY "Allow public insert for domain_warmup_schedule" ON public.domain_warmup_schedule FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update for domain_warmup_schedule" ON public.domain_warmup_schedule FOR UPDATE USING (true);
CREATE POLICY "Allow public delete for domain_warmup_schedule" ON public.domain_warmup_schedule FOR DELETE USING (true);