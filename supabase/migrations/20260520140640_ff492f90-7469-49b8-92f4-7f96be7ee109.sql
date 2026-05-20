
-- ============ employee_timesheet_entries ============
CREATE TABLE public.employee_timesheet_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL, -- agency owner
  employee_user_id UUID NOT NULL, -- the employee the hours belong to
  work_date DATE NOT NULL,
  hours NUMERIC(5,2) NOT NULL DEFAULT 0,
  entry_type TEXT NOT NULL DEFAULT 'manual',
  evv_visit_id UUID REFERENCES public.evv_visits(id) ON DELETE SET NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  hourly_rate_snapshot NUMERIC(8,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_timesheet_user_date ON public.employee_timesheet_entries(user_id, work_date DESC);
CREATE INDEX idx_timesheet_employee_date ON public.employee_timesheet_entries(employee_user_id, work_date DESC);
CREATE INDEX idx_timesheet_status ON public.employee_timesheet_entries(user_id, status);

ALTER TABLE public.employee_timesheet_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner manages timesheet entries" ON public.employee_timesheet_entries
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "employee views own timesheet entries" ON public.employee_timesheet_entries
  FOR SELECT USING (auth.uid() = employee_user_id);

CREATE OR REPLACE FUNCTION public.validate_timesheet_entries()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.entry_type NOT IN ('evv_visit','manual','pto') THEN RAISE EXCEPTION 'invalid entry_type'; END IF;
  IF NEW.status NOT IN ('draft','submitted','approved','rejected') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.hours < 0 OR NEW.hours > 24 THEN RAISE EXCEPTION 'hours must be 0-24'; END IF;
  IF NEW.description IS NOT NULL AND length(NEW.description) > 2000 THEN RAISE EXCEPTION 'description max 2000'; END IF;
  IF NEW.rejection_reason IS NOT NULL AND length(NEW.rejection_reason) > 2000 THEN RAISE EXCEPTION 'rejection_reason max 2000'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_timesheet_validate BEFORE INSERT OR UPDATE ON public.employee_timesheet_entries
  FOR EACH ROW EXECUTE FUNCTION public.validate_timesheet_entries();
CREATE TRIGGER trg_timesheet_updated BEFORE UPDATE ON public.employee_timesheet_entries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ payroll_runs ============
CREATE TABLE public.payroll_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  total_gross NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_net NUMERIC(12,2) NOT NULL DEFAULT 0,
  employee_count INTEGER NOT NULL DEFAULT 0,
  processed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payroll_runs_user_period ON public.payroll_runs(user_id, period_end DESC);

ALTER TABLE public.payroll_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner manages payroll runs" ON public.payroll_runs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_payroll_runs()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status NOT IN ('draft','processed','paid','voided') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.period_end < NEW.period_start THEN RAISE EXCEPTION 'period_end must be >= period_start'; END IF;
  IF NEW.total_gross < 0 OR NEW.total_net < 0 THEN RAISE EXCEPTION 'amounts must be >= 0'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_payroll_runs_validate BEFORE INSERT OR UPDATE ON public.payroll_runs
  FOR EACH ROW EXECUTE FUNCTION public.validate_payroll_runs();
CREATE TRIGGER trg_payroll_runs_updated BEFORE UPDATE ON public.payroll_runs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ payroll_run_items ============
CREATE TABLE public.payroll_run_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  run_id UUID NOT NULL REFERENCES public.payroll_runs(id) ON DELETE CASCADE,
  employee_user_id UUID NOT NULL,
  total_hours NUMERIC(8,2) NOT NULL DEFAULT 0,
  regular_hours NUMERIC(8,2) NOT NULL DEFAULT 0,
  overtime_hours NUMERIC(8,2) NOT NULL DEFAULT 0,
  hourly_rate NUMERIC(8,2) NOT NULL DEFAULT 0,
  gross NUMERIC(12,2) NOT NULL DEFAULT 0,
  deductions JSONB NOT NULL DEFAULT '{}',
  net NUMERIC(12,2) NOT NULL DEFAULT 0,
  pay_stub_id UUID REFERENCES public.employee_pay_stubs(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payroll_run_items_run ON public.payroll_run_items(run_id);
CREATE INDEX idx_payroll_run_items_employee ON public.payroll_run_items(employee_user_id);

ALTER TABLE public.payroll_run_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner manages payroll items" ON public.payroll_run_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "employee views own payroll items" ON public.payroll_run_items
  FOR SELECT USING (auth.uid() = employee_user_id);

-- ============ employee_profiles payroll fields ============
ALTER TABLE public.employee_profiles
  ADD COLUMN IF NOT EXISTS hourly_rate NUMERIC(8,2),
  ADD COLUMN IF NOT EXISTS overtime_eligible BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS pay_frequency TEXT NOT NULL DEFAULT 'biweekly';
