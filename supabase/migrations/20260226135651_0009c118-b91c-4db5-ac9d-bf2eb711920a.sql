
-- Fix 1: audit_logs - block direct inserts (only SECURITY DEFINER trigger should insert)
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;
CREATE POLICY "System can insert audit logs" ON public.audit_logs
  FOR INSERT
  WITH CHECK (false);

-- Fix 2: leads - already scoped to service_role, add explicit validation
DROP POLICY IF EXISTS "Service role can insert leads" ON public.leads;
CREATE POLICY "Service role can insert leads" ON public.leads
  FOR INSERT TO service_role
  WITH CHECK (
    email IS NOT NULL AND length(email) <= 320
  );

-- Fix 3: role_selections - add basic validation instead of wide open
DROP POLICY IF EXISTS "Anyone can insert role selections" ON public.role_selections;
CREATE POLICY "Anyone can insert role selections" ON public.role_selections
  FOR INSERT
  WITH CHECK (
    role IS NOT NULL AND length(role) <= 100
  );
