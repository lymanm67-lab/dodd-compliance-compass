
-- Table for tracking payroll corrections (edits, voids, adjustments to synced time entries)
CREATE TABLE public.payroll_corrections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  provider TEXT NOT NULL,
  original_entry_id TEXT, -- external ID from payroll provider
  employee_name TEXT NOT NULL,
  service_date DATE NOT NULL,
  original_hours NUMERIC(6,2) NOT NULL,
  corrected_hours NUMERIC(6,2),
  correction_type TEXT NOT NULL DEFAULT 'edit', -- 'edit', 'void', 'addition'
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'submitted', 'applied', 'rejected'
  submitted_at TIMESTAMPTZ,
  applied_at TIMESTAMPTZ,
  provider_response JSONB,
  service_code TEXT,
  client_name TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.payroll_corrections ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own corrections"
  ON public.payroll_corrections FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own corrections"
  ON public.payroll_corrections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own corrections"
  ON public.payroll_corrections FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own corrections"
  ON public.payroll_corrections FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_payroll_corrections_updated_at
  BEFORE UPDATE ON public.payroll_corrections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
