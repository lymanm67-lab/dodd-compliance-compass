-- Fix 1: leads table - require authentication for INSERT
DROP POLICY IF EXISTS "Anyone can submit leads" ON public.leads;
CREATE POLICY "Authenticated users can submit leads" 
ON public.leads 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Fix 2: audit_logs - allow service role/triggers to insert (SECURITY DEFINER bypasses RLS)
-- The audit_trigger_func is already SECURITY DEFINER, so it bypasses RLS
-- We just need to ensure the policy doesn't completely block it
DROP POLICY IF EXISTS "Only triggers can insert audit logs" ON public.audit_logs;