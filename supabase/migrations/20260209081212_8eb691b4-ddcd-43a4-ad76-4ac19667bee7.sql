
-- Affiliate profiles: stores referral code and Stripe Connect account
CREATE TABLE public.affiliate_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  referral_code TEXT NOT NULL UNIQUE,
  stripe_connect_account_id TEXT,
  stripe_onboarding_complete BOOLEAN DEFAULT false,
  commission_rate NUMERIC(5,4) DEFAULT 0.20, -- 20% default
  commission_duration_months INTEGER DEFAULT 12,
  min_payout_threshold NUMERIC(10,2) DEFAULT 50.00,
  total_earned NUMERIC(10,2) DEFAULT 0.00,
  total_paid NUMERIC(10,2) DEFAULT 0.00,
  total_referrals INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own affiliate profile"
  ON public.affiliate_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate profile"
  ON public.affiliate_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate profile"
  ON public.affiliate_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Referral tracking: links referred user to affiliate
CREATE TABLE public.referral_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  referred_user_id UUID,
  referred_email TEXT,
  referral_code TEXT NOT NULL,
  status TEXT DEFAULT 'clicked' CHECK (status IN ('clicked', 'signed_up', 'subscribed', 'churned')),
  signed_up_at TIMESTAMPTZ,
  subscribed_at TIMESTAMPTZ,
  subscription_product_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.referral_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Affiliates can view own referrals"
  ON public.referral_tracking FOR SELECT
  USING (affiliate_id IN (
    SELECT id FROM public.affiliate_profiles WHERE user_id = auth.uid()
  ));

-- Affiliate commissions: ledger of all commission events
CREATE TABLE public.affiliate_commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  referral_id UUID REFERENCES public.referral_tracking(id),
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT DEFAULT 'usd',
  commission_type TEXT DEFAULT 'recurring' CHECK (commission_type IN ('one_time', 'recurring')),
  stripe_payment_intent_id TEXT,
  stripe_transfer_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'cancelled')),
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Affiliates can view own commissions"
  ON public.affiliate_commissions FOR SELECT
  USING (affiliate_id IN (
    SELECT id FROM public.affiliate_profiles WHERE user_id = auth.uid()
  ));

-- Triggers for updated_at
CREATE TRIGGER update_affiliate_profiles_updated_at
  BEFORE UPDATE ON public.affiliate_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_referral_tracking_updated_at
  BEFORE UPDATE ON public.referral_tracking
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_commissions_updated_at
  BEFORE UPDATE ON public.affiliate_commissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Index for fast referral code lookups
CREATE INDEX idx_affiliate_referral_code ON public.affiliate_profiles(referral_code);
CREATE INDEX idx_referral_tracking_code ON public.referral_tracking(referral_code);
CREATE INDEX idx_referral_tracking_affiliate ON public.referral_tracking(affiliate_id);
CREATE INDEX idx_affiliate_commissions_affiliate ON public.affiliate_commissions(affiliate_id);
