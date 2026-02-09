-- Fix 1: Restrict community_directory_listings to authenticated users only
DROP POLICY IF EXISTS "Public can view listed profiles" ON public.community_directory_listings;

CREATE POLICY "Authenticated users can view listed profiles"
ON public.community_directory_listings
FOR SELECT
TO authenticated
USING (is_listed = true);

-- Fix 2: Restrict lead insertions to go through edge function only (service role)
-- Remove the overly permissive public insert policy
DROP POLICY IF EXISTS "Public lead capture with validation" ON public.leads;

-- Only allow inserts via service role (edge function)
CREATE POLICY "Service role can insert leads"
ON public.leads
FOR INSERT
TO service_role
WITH CHECK (true);