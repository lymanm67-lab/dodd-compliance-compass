ALTER TABLE public.zions_hpc_logs
  ADD COLUMN IF NOT EXISTS place_of_service TEXT,
  ADD COLUMN IF NOT EXISTS isp_span TEXT,
  ADD COLUMN IF NOT EXISTS individual_medicaid_number TEXT,
  ADD COLUMN IF NOT EXISTS direct_care_needs TEXT[];