
-- 1 & 2: Storage bucket admin-only write policies (public read via CDN URLs unchanged)
DO $$ BEGIN
  CREATE POLICY "email-assets admin insert" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'email-assets' AND public.has_role(auth.uid(), 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "email-assets admin update" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'email-assets' AND public.has_role(auth.uid(), 'admin'))
    WITH CHECK (bucket_id = 'email-assets' AND public.has_role(auth.uid(), 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "email-assets admin delete" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'email-assets' AND public.has_role(auth.uid(), 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "client-docs admin insert" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'client-docs' AND public.has_role(auth.uid(), 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "client-docs admin update" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'client-docs' AND public.has_role(auth.uid(), 'admin'))
    WITH CHECK (bucket_id = 'client-docs' AND public.has_role(auth.uid(), 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "client-docs admin delete" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'client-docs' AND public.has_role(auth.uid(), 'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3: Remove expense_receipts from realtime publication
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'expense_receipts'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime DROP TABLE public.expense_receipts';
  END IF;
END $$;

-- 4: Hide portal_username column from client reads (writes still allowed)
REVOKE SELECT (portal_username) ON public.mco_credentialing FROM authenticated;
REVOKE SELECT (portal_username) ON public.mco_credentialing FROM anon;

-- 5: Lock down youtube_tokens — server (service_role) only
REVOKE ALL ON public.youtube_tokens FROM authenticated;
REVOKE ALL ON public.youtube_tokens FROM anon;
GRANT ALL ON public.youtube_tokens TO service_role;
