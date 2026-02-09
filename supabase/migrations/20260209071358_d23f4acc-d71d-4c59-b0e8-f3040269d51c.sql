-- Fix 1: Make audit_logs append-only (no UPDATE or DELETE, even for admins)
-- This prevents malicious admins from covering their tracks

-- Explicitly deny UPDATE for everyone
CREATE POLICY "No one can update audit logs"
ON public.audit_logs
FOR UPDATE
USING (false);

-- Explicitly deny DELETE for everyone  
CREATE POLICY "No one can delete audit logs"
ON public.audit_logs
FOR DELETE
USING (false);

-- Allow INSERT only via triggers (the audit_trigger_func is SECURITY DEFINER)
-- Direct inserts should only come from the trigger function
CREATE POLICY "System can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (false);
-- Note: The audit_trigger_func uses SECURITY DEFINER which bypasses RLS,
-- so triggers will still work. This prevents any direct client-side inserts.