
-- 1) affiliate_profiles: hide stripe_connect_account_id from client reads
REVOKE SELECT (stripe_connect_account_id) ON public.affiliate_profiles FROM anon, authenticated;

-- 2) audit_logs: allow service_role to insert (triggers run as definer; this also documents app intent)
DROP POLICY IF EXISTS "Service role can insert audit logs" ON public.audit_logs;
CREATE POLICY "Service role can insert audit logs"
  ON public.audit_logs FOR INSERT
  TO service_role
  WITH CHECK (true);

-- 3) dsp_compensation_surveys: require authentication for INSERT (prevents anon flooding)
DROP POLICY IF EXISTS "Validated anonymous survey submissions" ON public.dsp_compensation_surveys;
CREATE POLICY "Authenticated validated survey submissions"
  ON public.dsp_compensation_surveys FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND hourly_wage_avg > 0
    AND hourly_wage_min > 0
    AND hourly_wage_max > 0
    AND hourly_wage_min <= hourly_wage_avg
    AND hourly_wage_avg <= hourly_wage_max
    AND length(county::text) > 0
    AND length(region::text) > 0
  );

-- 4) group_coaching_signups: use auth.email() instead of fragile JWT claim parsing
DROP POLICY IF EXISTS "Authenticated users can view own signup" ON public.group_coaching_signups;
CREATE POLICY "Authenticated users can view own signup"
  ON public.group_coaching_signups FOR SELECT
  TO authenticated
  USING (email = auth.email());

-- 5) payroll_connections: remove client-side INSERT/UPDATE of OAuth tokens
-- (OAuth callback edge function writes via service role and bypasses RLS).
-- DELETE remains so users can disconnect their own integration.
DROP POLICY IF EXISTS "Users can insert own payroll connections" ON public.payroll_connections;
DROP POLICY IF EXISTS "Users can update own payroll connections" ON public.payroll_connections;
