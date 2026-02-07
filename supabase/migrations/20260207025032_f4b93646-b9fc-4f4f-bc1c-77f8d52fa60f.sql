
-- Table to track founding members and their perks
CREATE TABLE public.founding_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  promo_code TEXT NOT NULL DEFAULT 'FOUNDING2026',
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  tier TEXT NOT NULL,
  perks JSONB NOT NULL DEFAULT '{"badge": true, "consulting_discount": 30, "mock_audit_discount": 30, "event_discount": 30}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.founding_members ENABLE ROW LEVEL SECURITY;

-- Users can read their own founding member status
CREATE POLICY "Users can view own founding member status"
  ON public.founding_members FOR SELECT
  USING (auth.uid() = user_id);

-- Service role inserts (via edge function)
CREATE POLICY "Service role can insert founding members"
  ON public.founding_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_founding_members_updated_at
  BEFORE UPDATE ON public.founding_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
