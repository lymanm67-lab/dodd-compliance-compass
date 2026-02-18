
-- Add missing DODD OTS fields to ots_individuals
ALTER TABLE public.ots_individuals
  ADD COLUMN IF NOT EXISTS living_arrangement text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS benefits_received text[] DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS retirement_aging_out boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS guardian_name text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS guardian_phone text DEFAULT NULL;

-- Add missing DODD OTS fields to ots_reports
ALTER TABLE public.ots_reports
  ADD COLUMN IF NOT EXISTS isp_employment_goal text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS isp_aligned boolean DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS benefits_at_time text[] DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS living_arrangement_at_time text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS job_end_date date DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS separation_reason text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS integrated_setting boolean DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS above_minimum_wage boolean DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS benefits_from_employer boolean DEFAULT NULL;
