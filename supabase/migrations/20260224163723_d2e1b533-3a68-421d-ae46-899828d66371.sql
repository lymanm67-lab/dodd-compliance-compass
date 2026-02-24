
-- Fix 1: community_directory_listings - require authentication to view
DROP POLICY "Authenticated users can view listed profiles" ON public.community_directory_listings;
CREATE POLICY "Authenticated users can view listed profiles"
  ON public.community_directory_listings
  FOR SELECT
  TO authenticated
  USING (is_listed = true);

-- Fix 2: audit_logs - allow the audit trigger (SECURITY DEFINER) to insert
DROP POLICY "System can insert audit logs" ON public.audit_logs;
CREATE POLICY "System can insert audit logs"
  ON public.audit_logs
  FOR INSERT
  WITH CHECK (true);
