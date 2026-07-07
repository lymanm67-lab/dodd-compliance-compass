
-- email-assets: explicit public SELECT policy
CREATE POLICY "email-assets public read" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id = 'email-assets');

-- client-docs: authenticated admin read (bucket now private)
CREATE POLICY "client-docs admin read" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'client-docs' AND public.has_role(auth.uid(), 'admin'));

-- aspiring_providers: explicit anon insert with validation
CREATE POLICY "Anyone can submit aspiring provider lead"
ON public.aspiring_providers
FOR INSERT
TO anon, authenticated
WITH CHECK (
  email IS NOT NULL
  AND length(email) BETWEEN 3 AND 320
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND (full_name IS NULL OR length(full_name) <= 200)
  AND (county IS NULL OR length(county) <= 100)
);

-- youtube_tokens: explicit lockdown — service_role only (no client access)
REVOKE ALL ON public.youtube_tokens FROM anon, authenticated;
GRANT ALL ON public.youtube_tokens TO service_role;

CREATE POLICY "youtube_tokens no client access"
ON public.youtube_tokens
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);
