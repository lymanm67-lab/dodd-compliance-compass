
-- Add engagement scoring columns to outreach_leads
ALTER TABLE public.outreach_leads 
  ADD COLUMN IF NOT EXISTS engagement_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS suitability_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS score_label TEXT DEFAULT 'cold',
  ADD COLUMN IF NOT EXISTS email_opens INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS email_clicks INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sms_replies INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS calls_answered INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_engaged_at TIMESTAMPTZ;
