
-- 1. provider_capacity_listings: stop exposing contact info to anonymous visitors
DROP POLICY IF EXISTS "Users can view all active capacity listings" ON public.provider_capacity_listings;
CREATE POLICY "Authenticated users can view active capacity listings"
ON public.provider_capacity_listings
FOR SELECT
TO authenticated
USING (status = 'active' OR user_id = auth.uid());
REVOKE SELECT ON public.provider_capacity_listings FROM anon;

-- 2. service_interest_leads: require authentication to submit a lead
DROP POLICY IF EXISTS "Validated service interest leads" ON public.service_interest_leads;
CREATE POLICY "Authenticated users can create service interest leads"
ON public.service_interest_leads
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND provider_user_id IS NOT NULL
  AND contact_name IS NOT NULL
  AND length(contact_name) BETWEEN 2 AND 200
  AND (user_id IS NULL OR user_id = auth.uid())
);
REVOKE INSERT ON public.service_interest_leads FROM anon;

-- 3. payroll_connections: hide OAuth tokens from the client API.
-- Edge functions use the service role and keep full access.
REVOKE ALL ON public.payroll_connections FROM anon, authenticated;
GRANT SELECT (
  id, user_id, provider, company_id, company_name,
  connected_at, last_sync_at, sync_enabled, settings,
  created_at, updated_at
) ON public.payroll_connections TO authenticated;
GRANT INSERT (
  id, user_id, provider, company_id, company_name,
  connected_at, last_sync_at, sync_enabled, settings
) ON public.payroll_connections TO authenticated;
GRANT UPDATE (
  company_id, company_name, sync_enabled, settings, last_sync_at, updated_at
) ON public.payroll_connections TO authenticated;
GRANT DELETE ON public.payroll_connections TO authenticated;

-- 4. youtube_tokens: remove direct client access entirely.
-- All reads/writes already go through edge functions using the service role.
REVOKE ALL ON public.youtube_tokens FROM anon, authenticated;
DROP POLICY IF EXISTS "Users can view their own YouTube tokens" ON public.youtube_tokens;
DROP POLICY IF EXISTS "Users can insert their own YouTube tokens" ON public.youtube_tokens;
DROP POLICY IF EXISTS "Users can update their own YouTube tokens" ON public.youtube_tokens;
DROP POLICY IF EXISTS "Users can delete their own YouTube tokens" ON public.youtube_tokens;
