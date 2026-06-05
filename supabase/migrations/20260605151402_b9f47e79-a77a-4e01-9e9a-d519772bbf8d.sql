
-- 1) Lock down payroll_connections SELECT and expose a safe view
DROP POLICY IF EXISTS "Users can view own payroll connections" ON public.payroll_connections;

CREATE POLICY "No direct select on payroll_connections"
  ON public.payroll_connections FOR SELECT
  USING (false);

CREATE OR REPLACE VIEW public.payroll_connections_safe
WITH (security_invoker = on) AS
SELECT
  id, user_id, provider, company_id, company_name,
  connected_at, last_sync_at, sync_enabled, settings,
  created_at, updated_at,
  (access_token IS NOT NULL) AS has_access_token,
  (token_expires_at IS NOT NULL AND token_expires_at > now()) AS token_valid
FROM public.payroll_connections
WHERE auth.uid() = user_id;

GRANT SELECT ON public.payroll_connections_safe TO authenticated;

-- 2) Replace permissive admin policies on group_coaching_signups with real admin check
DROP POLICY IF EXISTS "Admins can view all signups" ON public.group_coaching_signups;
DROP POLICY IF EXISTS "Admins can update signups" ON public.group_coaching_signups;
DROP POLICY IF EXISTS "Admins can delete signups" ON public.group_coaching_signups;

CREATE POLICY "Admins can view all signups"
  ON public.group_coaching_signups FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update signups"
  ON public.group_coaching_signups FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete signups"
  ON public.group_coaching_signups FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'::app_role));
