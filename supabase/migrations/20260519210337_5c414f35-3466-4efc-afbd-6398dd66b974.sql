
-- =========================================================
-- Employee Self-Service: 6 tables with self-only RLS
-- =========================================================

-- ---------- employee_profiles ----------
CREATE TABLE public.employee_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  display_name text,
  employee_id text,
  job_title text,
  department text,
  hire_date date,
  phone text,
  address text,
  emergency_contact_name text,
  emergency_contact_phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.employee_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own profile select" ON public.employee_profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own profile insert" ON public.employee_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own profile update" ON public.employee_profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own profile delete" ON public.employee_profiles
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_employee_profiles()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.display_name IS NOT NULL AND length(NEW.display_name) > 200 THEN RAISE EXCEPTION 'display_name max 200'; END IF;
  IF NEW.employee_id IS NOT NULL AND length(NEW.employee_id) > 50 THEN RAISE EXCEPTION 'employee_id max 50'; END IF;
  IF NEW.job_title IS NOT NULL AND length(NEW.job_title) > 200 THEN RAISE EXCEPTION 'job_title max 200'; END IF;
  IF NEW.department IS NOT NULL AND length(NEW.department) > 200 THEN RAISE EXCEPTION 'department max 200'; END IF;
  IF NEW.phone IS NOT NULL AND length(NEW.phone) > 50 THEN RAISE EXCEPTION 'phone max 50'; END IF;
  IF NEW.address IS NOT NULL AND length(NEW.address) > 500 THEN RAISE EXCEPTION 'address max 500'; END IF;
  IF NEW.emergency_contact_name IS NOT NULL AND length(NEW.emergency_contact_name) > 200 THEN RAISE EXCEPTION 'emergency_contact_name max 200'; END IF;
  IF NEW.emergency_contact_phone IS NOT NULL AND length(NEW.emergency_contact_phone) > 50 THEN RAISE EXCEPTION 'emergency_contact_phone max 50'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_emp_profiles_validate BEFORE INSERT OR UPDATE ON public.employee_profiles
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_profiles();
CREATE TRIGGER trg_emp_profiles_updated BEFORE UPDATE ON public.employee_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ---------- employee_pay_stubs ----------
CREATE TABLE public.employee_pay_stubs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  paid_date date,
  gross_amount numeric(12,2) NOT NULL DEFAULT 0,
  net_amount numeric(12,2) NOT NULL DEFAULT 0,
  deductions jsonb NOT NULL DEFAULT '{}'::jsonb,
  pdf_url text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.employee_pay_stubs ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_emp_pay_stubs_user_period ON public.employee_pay_stubs(user_id, period_end DESC);

CREATE POLICY "own paystubs select" ON public.employee_pay_stubs
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own paystubs insert" ON public.employee_pay_stubs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own paystubs update" ON public.employee_pay_stubs
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own paystubs delete" ON public.employee_pay_stubs
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_employee_pay_stubs()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.period_end < NEW.period_start THEN RAISE EXCEPTION 'period_end must be >= period_start'; END IF;
  IF NEW.gross_amount < 0 OR NEW.net_amount < 0 THEN RAISE EXCEPTION 'amounts must be >= 0'; END IF;
  IF NEW.pdf_url IS NOT NULL AND length(NEW.pdf_url) > 2000 THEN RAISE EXCEPTION 'pdf_url max 2000'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  IF octet_length(NEW.deductions::text) > 10000 THEN RAISE EXCEPTION 'deductions exceeds 10KB'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_emp_paystubs_validate BEFORE INSERT OR UPDATE ON public.employee_pay_stubs
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_pay_stubs();
CREATE TRIGGER trg_emp_paystubs_updated BEFORE UPDATE ON public.employee_pay_stubs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ---------- employee_pto_balances ----------
CREATE TABLE public.employee_pto_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  pto_type text NOT NULL,
  available_hours numeric(8,2) NOT NULL DEFAULT 0,
  used_hours numeric(8,2) NOT NULL DEFAULT 0,
  total_hours numeric(8,2) NOT NULL DEFAULT 0,
  accrual_rate numeric(8,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, pto_type)
);
ALTER TABLE public.employee_pto_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own pto bal select" ON public.employee_pto_balances
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own pto bal insert" ON public.employee_pto_balances
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own pto bal update" ON public.employee_pto_balances
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own pto bal delete" ON public.employee_pto_balances
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_employee_pto_balances()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.pto_type NOT IN ('vacation','sick','personal','bereavement','jury_duty','other') THEN RAISE EXCEPTION 'invalid pto_type'; END IF;
  IF NEW.available_hours < 0 OR NEW.used_hours < 0 OR NEW.total_hours < 0 THEN RAISE EXCEPTION 'hours must be >= 0'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_emp_pto_bal_validate BEFORE INSERT OR UPDATE ON public.employee_pto_balances
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_pto_balances();
CREATE TRIGGER trg_emp_pto_bal_updated BEFORE UPDATE ON public.employee_pto_balances
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ---------- employee_pto_requests ----------
CREATE TABLE public.employee_pto_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  pto_type text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  hours numeric(6,2) NOT NULL DEFAULT 0,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  approver_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.employee_pto_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_emp_pto_req_user ON public.employee_pto_requests(user_id, start_date DESC);

CREATE POLICY "own pto req select" ON public.employee_pto_requests
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own pto req insert" ON public.employee_pto_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own pto req update" ON public.employee_pto_requests
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own pto req delete" ON public.employee_pto_requests
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_employee_pto_requests()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.pto_type NOT IN ('vacation','sick','personal','bereavement','jury_duty','other') THEN RAISE EXCEPTION 'invalid pto_type'; END IF;
  IF NEW.status NOT IN ('pending','approved','denied','cancelled') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.end_date < NEW.start_date THEN RAISE EXCEPTION 'end_date must be >= start_date'; END IF;
  IF NEW.hours < 0 OR NEW.hours > 1000 THEN RAISE EXCEPTION 'hours out of range'; END IF;
  IF NEW.reason IS NOT NULL AND length(NEW.reason) > 2000 THEN RAISE EXCEPTION 'reason max 2000'; END IF;
  IF NEW.approver_note IS NOT NULL AND length(NEW.approver_note) > 2000 THEN RAISE EXCEPTION 'approver_note max 2000'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_emp_pto_req_validate BEFORE INSERT OR UPDATE ON public.employee_pto_requests
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_pto_requests();
CREATE TRIGGER trg_emp_pto_req_updated BEFORE UPDATE ON public.employee_pto_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ---------- employee_benefits ----------
CREATE TABLE public.employee_benefits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  plan_type text NOT NULL,
  plan_name text NOT NULL,
  provider text,
  monthly_cost numeric(10,2) NOT NULL DEFAULT 0,
  coverage_start date,
  coverage_end date,
  status text NOT NULL DEFAULT 'active',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.employee_benefits ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_emp_benefits_user ON public.employee_benefits(user_id);

CREATE POLICY "own benefits select" ON public.employee_benefits
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own benefits insert" ON public.employee_benefits
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own benefits update" ON public.employee_benefits
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own benefits delete" ON public.employee_benefits
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_employee_benefits()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.plan_type NOT IN ('health','dental','vision','retirement_401k','life','disability','hsa','fsa','other') THEN RAISE EXCEPTION 'invalid plan_type'; END IF;
  IF NEW.status NOT IN ('active','pending','ended','waived') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF length(NEW.plan_name) > 200 THEN RAISE EXCEPTION 'plan_name max 200'; END IF;
  IF NEW.provider IS NOT NULL AND length(NEW.provider) > 200 THEN RAISE EXCEPTION 'provider max 200'; END IF;
  IF NEW.monthly_cost < 0 THEN RAISE EXCEPTION 'monthly_cost must be >= 0'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_emp_benefits_validate BEFORE INSERT OR UPDATE ON public.employee_benefits
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_benefits();
CREATE TRIGGER trg_emp_benefits_updated BEFORE UPDATE ON public.employee_benefits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ---------- employee_time_clock ----------
CREATE TABLE public.employee_time_clock (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  clock_in_at timestamptz NOT NULL,
  clock_out_at timestamptz,
  break_minutes integer NOT NULL DEFAULT 0,
  notes text,
  location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.employee_time_clock ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_emp_time_clock_user ON public.employee_time_clock(user_id, clock_in_at DESC);
CREATE UNIQUE INDEX idx_emp_time_clock_open ON public.employee_time_clock(user_id) WHERE clock_out_at IS NULL;

CREATE POLICY "own time clock select" ON public.employee_time_clock
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own time clock insert" ON public.employee_time_clock
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own time clock update" ON public.employee_time_clock
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own time clock delete" ON public.employee_time_clock
  FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_employee_time_clock()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.clock_out_at IS NOT NULL AND NEW.clock_out_at < NEW.clock_in_at THEN RAISE EXCEPTION 'clock_out_at must be >= clock_in_at'; END IF;
  IF NEW.break_minutes < 0 OR NEW.break_minutes > 1440 THEN RAISE EXCEPTION 'break_minutes out of range'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'location max 200'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_emp_time_clock_validate BEFORE INSERT OR UPDATE ON public.employee_time_clock
  FOR EACH ROW EXECUTE FUNCTION public.validate_employee_time_clock();
CREATE TRIGGER trg_emp_time_clock_updated BEFORE UPDATE ON public.employee_time_clock
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
