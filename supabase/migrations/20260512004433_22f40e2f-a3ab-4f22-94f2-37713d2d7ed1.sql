-- Track one-time prepaid 12-month access purchases
CREATE TABLE public.prepaid_access (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  tier TEXT NOT NULL,
  stripe_session_id TEXT NOT NULL UNIQUE,
  stripe_customer_id TEXT,
  amount_paid INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  auto_convert_price_id TEXT,
  auto_converted_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_prepaid_access_user ON public.prepaid_access(user_id);
CREATE INDEX idx_prepaid_access_email ON public.prepaid_access(lower(email));
CREATE INDEX idx_prepaid_access_expires ON public.prepaid_access(expires_at) WHERE status = 'active';

ALTER TABLE public.prepaid_access ENABLE ROW LEVEL SECURITY;

-- Users can read their own prepaid access record
CREATE POLICY "Users can view their own prepaid access"
  ON public.prepaid_access FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role (edge functions) can insert/update — no client writes
CREATE POLICY "Service role only inserts"
  ON public.prepaid_access FOR INSERT
  WITH CHECK (false);

CREATE POLICY "Service role only updates"
  ON public.prepaid_access FOR UPDATE
  USING (false);

-- Validation trigger
CREATE OR REPLACE FUNCTION public.validate_prepaid_access()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.tier NOT IN ('agency', 'enterprise') THEN
    RAISE EXCEPTION 'Invalid tier: %', NEW.tier;
  END IF;
  IF NEW.status NOT IN ('active', 'expired', 'converted', 'refunded') THEN
    RAISE EXCEPTION 'Invalid status: %', NEW.status;
  END IF;
  IF length(NEW.email) > 320 THEN
    RAISE EXCEPTION 'Email exceeds 320 chars';
  END IF;
  IF NEW.amount_paid < 0 THEN
    RAISE EXCEPTION 'amount_paid must be non-negative';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_prepaid_access
  BEFORE INSERT OR UPDATE ON public.prepaid_access
  FOR EACH ROW EXECUTE FUNCTION public.validate_prepaid_access();

CREATE TRIGGER trg_prepaid_access_updated_at
  BEFORE UPDATE ON public.prepaid_access
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();