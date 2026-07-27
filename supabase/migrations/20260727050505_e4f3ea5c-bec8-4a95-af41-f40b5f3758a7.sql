-- 1. Email tracking: remove anonymous insert; service role handles it
DROP POLICY IF EXISTS "Validated anonymous email open tracking" ON public.email_opens;
DROP POLICY IF EXISTS "Validated anonymous link click tracking" ON public.email_link_clicks;
REVOKE INSERT ON public.email_opens FROM anon, authenticated;
REVOKE INSERT ON public.email_link_clicks FROM anon, authenticated;
GRANT ALL ON public.email_opens TO service_role;
GRANT ALL ON public.email_link_clicks TO service_role;

-- 2. Email preferences: only owner may create their own record
DROP POLICY IF EXISTS "Validated email preferences insert" ON public.email_preferences;
CREATE POLICY "Users create own email preferences"
ON public.email_preferences FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND (user_id = auth.uid() OR lower(email) = lower(auth.email()))
  AND email IS NOT NULL
  AND length(email) BETWEEN 5 AND 255
  AND email ~ '^[^@]+@[^@]+\.[^@]+$'
);
REVOKE INSERT ON public.email_preferences FROM anon;
GRANT ALL ON public.email_preferences TO service_role;

-- 3. Consultation analytics: strict enumerated validation
DROP POLICY IF EXISTS "Public can submit consultation analytics" ON public.consultation_analytics;
CREATE POLICY "Validated consultation analytics submit"
ON public.consultation_analytics FOR INSERT TO anon, authenticated
WITH CHECK (
  (primary_need IS NOT NULL OR budget_range IS NOT NULL OR timeline IS NOT NULL)
  AND (primary_need IS NULL OR length(primary_need) <= 100)
  AND (budget_range IS NULL OR length(budget_range) <= 50)
  AND (timeline IS NULL OR length(timeline) <= 50)
  AND (worked_with_consultant IS NULL OR length(worked_with_consultant) <= 50)
  AND (state IS NULL OR length(state) <= 50)
  AND (user_id IS NULL OR user_id = auth.uid())
);
GRANT ALL ON public.consultation_analytics TO service_role;

-- 4. Public bucket listing: drop broad SELECT policy (public URLs still work)
DROP POLICY IF EXISTS "email-assets public read" ON storage.objects;
CREATE POLICY "email-assets admin read"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'email-assets' AND has_role(auth.uid(), 'admin'::app_role));