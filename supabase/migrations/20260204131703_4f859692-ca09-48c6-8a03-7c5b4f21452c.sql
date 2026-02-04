-- ============================================
-- Security Fix: Database-backed Rate Limiting
-- ============================================
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier TEXT NOT NULL, -- IP address or user_id
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(identifier, endpoint, window_start)
);

-- Index for fast lookups
CREATE INDEX idx_rate_limits_lookup ON public.rate_limits(identifier, endpoint, window_start);

-- Auto-cleanup old records (older than 1 hour)
CREATE INDEX idx_rate_limits_cleanup ON public.rate_limits(window_start);

-- Enable RLS
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Only service role can access (edge functions)
CREATE POLICY "Service role only"
  ON public.rate_limits
  FOR ALL
  USING (false)
  WITH CHECK (false);

-- ============================================
-- Security Fix: Signed Email Tracking Tokens
-- ============================================
CREATE TABLE IF NOT EXISTS public.email_tracking_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  campaign TEXT,
  link_url TEXT,
  token_type TEXT NOT NULL CHECK (token_type IN ('open', 'click')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '30 days'),
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index for token lookups
CREATE INDEX idx_email_tracking_tokens_token ON public.email_tracking_tokens(token);
CREATE INDEX idx_email_tracking_tokens_expires ON public.email_tracking_tokens(expires_at);

-- Enable RLS
ALTER TABLE public.email_tracking_tokens ENABLE ROW LEVEL SECURITY;

-- Only service role can access
CREATE POLICY "Service role only for tracking tokens"
  ON public.email_tracking_tokens
  FOR ALL
  USING (false)
  WITH CHECK (false);

-- ============================================
-- Multi-Profile Architecture: Agency Profiles
-- ============================================
CREATE TABLE IF NOT EXISTS public.agency_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  profile_name TEXT NOT NULL,
  provider_type TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  setup_completed BOOLEAN DEFAULT false,
  setup_data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Indexes
CREATE INDEX idx_agency_profiles_user ON public.agency_profiles(user_id);
CREATE INDEX idx_agency_profiles_primary ON public.agency_profiles(user_id, is_primary);

-- Enable RLS
ALTER TABLE public.agency_profiles ENABLE ROW LEVEL SECURITY;

-- Users can manage their own profiles
CREATE POLICY "Users can view their own agency profiles"
  ON public.agency_profiles
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own agency profiles"
  ON public.agency_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own agency profiles"
  ON public.agency_profiles
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own agency profiles"
  ON public.agency_profiles
  FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_agency_profiles_updated_at
  BEFORE UPDATE ON public.agency_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- Cleanup: Remove duplicate policies on leads
-- ============================================
DROP POLICY IF EXISTS "Admin read access to leads" ON public.leads;
DROP POLICY IF EXISTS "Admin update access to leads" ON public.leads;
DROP POLICY IF EXISTS "Admin delete access to leads" ON public.leads;
DROP POLICY IF EXISTS "Public can submit leads" ON public.leads;