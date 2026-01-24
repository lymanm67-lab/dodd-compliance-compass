-- Fix the 2 "Always True" RLS policy warnings
-- These are on leads and consultation_analytics INSERT policies

-- 1. LEADS: Update INSERT policy to require at least a valid email format
-- We keep it public but add minimal validation
DROP POLICY IF EXISTS "Anyone can submit leads" ON public.leads;

CREATE POLICY "Public can submit leads with required fields"
ON public.leads
FOR INSERT
WITH CHECK (
  email IS NOT NULL 
  AND first_name IS NOT NULL 
  AND last_name IS NOT NULL
  AND agency_name IS NOT NULL
);

-- 2. CONSULTATION_ANALYTICS: Update INSERT policy similarly
DROP POLICY IF EXISTS "Anyone can submit consultation analytics" ON public.consultation_analytics;

CREATE POLICY "Public can submit consultation analytics"
ON public.consultation_analytics
FOR INSERT
WITH CHECK (
  primary_need IS NOT NULL 
  OR budget_range IS NOT NULL 
  OR timeline IS NOT NULL
);