-- Fix 1: leads table - restrict SELECT to admins only (currently publicly readable)
DROP POLICY IF EXISTS "Admins can view all leads" ON public.leads;
CREATE POLICY "Admins can view all leads" 
ON public.leads 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- Fix 2: assessment_results table - restrict SELECT to admins only
DROP POLICY IF EXISTS "Admins can view all assessment results" ON public.assessment_results;
CREATE POLICY "Admins can view all assessment results" 
ON public.assessment_results 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- Fix 3: consultation_analytics table - restrict SELECT to admins only
DROP POLICY IF EXISTS "Admins can read analytics" ON public.consultation_analytics;
CREATE POLICY "Admins can read analytics" 
ON public.consultation_analytics 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- Fix 4: consultation_followups table - replace overly permissive service role policy
DROP POLICY IF EXISTS "Service role can manage followups" ON public.consultation_followups;

-- Only admins can view followups
CREATE POLICY "Admins can view followups" 
ON public.consultation_followups 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can insert followups
CREATE POLICY "Admins can insert followups" 
ON public.consultation_followups 
FOR INSERT 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Only admins can update followups
CREATE POLICY "Admins can update followups" 
ON public.consultation_followups 
FOR UPDATE 
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can delete followups
CREATE POLICY "Admins can delete followups" 
ON public.consultation_followups 
FOR DELETE 
USING (public.has_role(auth.uid(), 'admin'));

-- Fix 5: audit_logs - restrict INSERT to prevent pollution (use SECURITY DEFINER function instead)
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

-- Create a policy that only allows inserts from triggers (no direct user inserts)
-- The audit_trigger_func is SECURITY DEFINER so it can insert
CREATE POLICY "Only triggers can insert audit logs" 
ON public.audit_logs 
FOR INSERT 
WITH CHECK (false);  -- No direct inserts allowed, triggers bypass RLS with SECURITY DEFINER