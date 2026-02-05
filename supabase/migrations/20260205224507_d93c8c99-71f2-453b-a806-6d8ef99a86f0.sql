
-- Table to store user acknowledgment of HIPAA/security compliance terms
CREATE TABLE public.hipaa_acknowledgments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT,
  version TEXT NOT NULL DEFAULT '1.0',
  full_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hipaa_acknowledgments ENABLE ROW LEVEL SECURITY;

-- Users can only read their own acknowledgments
CREATE POLICY "Users can view own acknowledgments"
  ON public.hipaa_acknowledgments
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own acknowledgment
CREATE POLICY "Users can insert own acknowledgment"
  ON public.hipaa_acknowledgments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Index for quick lookup
CREATE INDEX idx_hipaa_acknowledgments_user_id ON public.hipaa_acknowledgments(user_id);
