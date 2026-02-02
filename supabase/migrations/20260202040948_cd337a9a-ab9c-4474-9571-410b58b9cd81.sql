-- Fix overly permissive RLS policies on marketing/analytics tables

-- 1. Drop existing permissive policies on lead_activity_log
DROP POLICY IF EXISTS "Allow public read for lead_activity_log" ON public.lead_activity_log;
DROP POLICY IF EXISTS "Allow public insert for lead_activity_log" ON public.lead_activity_log;

-- 2. Drop existing permissive policies on domain_warmup_schedule
DROP POLICY IF EXISTS "Allow public read for domain_warmup_schedule" ON public.domain_warmup_schedule;
DROP POLICY IF EXISTS "Allow public insert for domain_warmup_schedule" ON public.domain_warmup_schedule;
DROP POLICY IF EXISTS "Allow public update for domain_warmup_schedule" ON public.domain_warmup_schedule;
DROP POLICY IF EXISTS "Allow public delete for domain_warmup_schedule" ON public.domain_warmup_schedule;

-- 3. Drop existing permissive policies on leads table
DROP POLICY IF EXISTS "Anyone can submit a lead" ON public.leads;
DROP POLICY IF EXISTS "Admins can view all leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can update leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can delete leads" ON public.leads;

-- 4. Create admin-only policies for lead_activity_log
-- Service role bypasses RLS, so edge functions with service role can still insert
CREATE POLICY "Admins can read lead_activity_log"
ON public.lead_activity_log FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert lead_activity_log"
ON public.lead_activity_log FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Create admin-only policies for domain_warmup_schedule
CREATE POLICY "Admins can read domain_warmup_schedule"
ON public.domain_warmup_schedule FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert domain_warmup_schedule"
ON public.domain_warmup_schedule FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update domain_warmup_schedule"
ON public.domain_warmup_schedule FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete domain_warmup_schedule"
ON public.domain_warmup_schedule FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 6. Create proper policies for leads table
-- Allow anonymous lead submission via edge function (service role bypasses RLS)
-- Only admins can view/manage leads directly
CREATE POLICY "Admins can view all leads"
ON public.leads FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert leads"
ON public.leads FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update leads"
ON public.leads FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete leads"
ON public.leads FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));