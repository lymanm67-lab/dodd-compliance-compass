-- Create table for storing customer payroll provider connections
CREATE TABLE public.payroll_connections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('quickbooks', 'gusto', 'adp', 'paychex')),
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMP WITH TIME ZONE,
  company_id TEXT,
  company_name TEXT,
  connected_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_sync_at TIMESTAMP WITH TIME ZONE,
  sync_enabled BOOLEAN DEFAULT true,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, provider)
);

-- Enable RLS
ALTER TABLE public.payroll_connections ENABLE ROW LEVEL SECURITY;

-- Users can only see their own connections
CREATE POLICY "Users can view own payroll connections"
ON public.payroll_connections FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payroll connections"
ON public.payroll_connections FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payroll connections"
ON public.payroll_connections FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own payroll connections"
ON public.payroll_connections FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_payroll_connections_updated_at
BEFORE UPDATE ON public.payroll_connections
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();