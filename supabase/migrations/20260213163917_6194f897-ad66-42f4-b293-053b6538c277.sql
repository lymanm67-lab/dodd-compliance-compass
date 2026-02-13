-- Fix: Restrict community_directory_listings SELECT to authenticated users only
DROP POLICY IF EXISTS "Authenticated users can view listed profiles" ON public.community_directory_listings;

CREATE POLICY "Authenticated users can view listed profiles"
ON public.community_directory_listings
FOR SELECT
TO authenticated
USING (is_listed = true);