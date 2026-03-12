
-- Credit report imports
CREATE TABLE public.credit_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bureau TEXT NOT NULL CHECK (bureau IN ('equifax', 'experian', 'transunion')),
  file_name TEXT NOT NULL,
  file_path TEXT,
  upload_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  parsed_data JSONB DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.credit_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own credit reports" ON public.credit_reports FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_credit_reports_user ON public.credit_reports(user_id, created_at DESC);

-- Credit accounts parsed from reports
CREATE TABLE public.credit_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_id UUID REFERENCES public.credit_reports(id) ON DELETE CASCADE,
  account_name TEXT NOT NULL,
  account_number TEXT,
  balance NUMERIC DEFAULT 0,
  payment_history JSONB DEFAULT '[]',
  account_status TEXT,
  date_opened TEXT,
  date_first_delinquency TEXT,
  account_type TEXT,
  monthly_payment NUMERIC DEFAULT 0,
  remarks_codes TEXT[] DEFAULT '{}',
  bureau TEXT,
  metro2_flags JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.credit_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own credit accounts" ON public.credit_accounts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_credit_accounts_user ON public.credit_accounts(user_id, created_at DESC);

-- Disputes
CREATE TABLE public.credit_disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID REFERENCES public.credit_accounts(id) ON DELETE SET NULL,
  bureau TEXT NOT NULL,
  dispute_reason TEXT NOT NULL,
  metro2_violation TEXT,
  explanation TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  submitted_date TIMESTAMPTZ,
  response_due_date TIMESTAMPTZ,
  response_received TIMESTAMPTZ,
  outcome TEXT,
  letter_content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.credit_disputes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own disputes" ON public.credit_disputes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_credit_disputes_user ON public.credit_disputes(user_id, created_at DESC);

-- Agency financial data
CREATE TABLE public.agency_financials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cash_reserves NUMERIC DEFAULT 0,
  biweekly_payroll NUMERIC DEFAULT 0,
  monthly_operating_expenses NUMERIC DEFAULT 0,
  monthly_revenue NUMERIC DEFAULT 0,
  operating_reserve_target NUMERIC DEFAULT 0,
  claims_submitted NUMERIC DEFAULT 0,
  claims_pending NUMERIC DEFAULT 0,
  claims_approved NUMERIC DEFAULT 0,
  claims_denied NUMERIC DEFAULT 0,
  avg_reimbursement_days INTEGER DEFAULT 45,
  client_census INTEGER DEFAULT 0,
  compliance_score NUMERIC DEFAULT 0,
  funding_readiness_score NUMERIC DEFAULT 0,
  survival_index NUMERIC DEFAULT 0,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.agency_financials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own agency financials" ON public.agency_financials FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_agency_financials_user ON public.agency_financials(user_id, snapshot_date DESC);

-- Business credit builder progress
CREATE TABLE public.business_credit_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  step_id TEXT NOT NULL,
  step_category TEXT NOT NULL,
  completed BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, step_id)
);
ALTER TABLE public.business_credit_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own biz credit progress" ON public.business_credit_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Funding readiness scores history
CREATE TABLE public.funding_readiness_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score NUMERIC NOT NULL DEFAULT 0,
  score_breakdown JSONB DEFAULT '{}',
  recommendations JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.funding_readiness_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own funding scores" ON public.funding_readiness_scores FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Financial document vault
CREATE TABLE public.financial_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER,
  encrypted BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.financial_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own financial docs" ON public.financial_documents FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_financial_documents_user ON public.financial_documents(user_id, created_at DESC);
