
-- 1. coaching_sessions
DROP POLICY IF EXISTS "View sessions" ON public.coaching_sessions;
CREATE POLICY "View sessions" ON public.coaching_sessions
FOR SELECT USING (
  EXISTS (SELECT 1 FROM coaching_programs p WHERE p.id = coaching_sessions.program_id AND p.coach_id = auth.uid())
  OR EXISTS (SELECT 1 FROM coaching_enrollments e WHERE e.program_id = coaching_sessions.program_id AND e.client_user_id = auth.uid())
);

-- 2. team_invitations
DROP POLICY IF EXISTS "Invited users can view their invitations" ON public.team_invitations;
CREATE POLICY "Invited users can view their own invitations" ON public.team_invitations
FOR SELECT USING (
  invited_by = auth.uid()
  OR lower(email) = lower((SELECT u.email FROM auth.users u WHERE u.id = auth.uid()))
  OR EXISTS (SELECT 1 FROM teams WHERE teams.id = team_invitations.team_id AND teams.owner_id = auth.uid())
);

-- 3. ab_experiments
DROP POLICY IF EXISTS "Users can read own experiments" ON public.ab_experiments;
CREATE POLICY "Users can read own experiments" ON public.ab_experiments
FOR SELECT USING (
  (auth.uid() IS NOT NULL AND user_id = auth.uid())
  OR (auth.uid() IS NULL AND user_id IS NULL AND anonymous_id IS NOT NULL)
);

-- 4. video_brand_presets
DROP POLICY IF EXISTS "Users can view brand presets" ON public.video_brand_presets;
CREATE POLICY "Users can view own brand presets" ON public.video_brand_presets
FOR SELECT USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));

-- 5. realtime.messages
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='realtime' AND c.relname='messages') THEN
    EXECUTE 'ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY';
    EXECUTE 'DROP POLICY IF EXISTS "Authenticated can read realtime" ON realtime.messages';
    EXECUTE 'DROP POLICY IF EXISTS "Authenticated can write realtime" ON realtime.messages';
    EXECUTE 'CREATE POLICY "Authenticated can read realtime" ON realtime.messages FOR SELECT TO authenticated USING (true)';
    EXECUTE 'CREATE POLICY "Authenticated can write realtime" ON realtime.messages FOR INSERT TO authenticated WITH CHECK (true)';
  END IF;
END $$;

-- 6. email-assets storage
DROP POLICY IF EXISTS "Public email-assets read" ON storage.objects;
DROP POLICY IF EXISTS "email-assets public read" ON storage.objects;
CREATE POLICY "email-assets read individual files" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id = 'email-assets' AND name IS NOT NULL AND name <> '');

-- 7. lock down internal helpers
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_expired_invitations() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_insert_rate_limit(text, text, integer) FROM anon, authenticated;
