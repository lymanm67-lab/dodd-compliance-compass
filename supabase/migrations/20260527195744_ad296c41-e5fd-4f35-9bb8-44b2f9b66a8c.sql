-- Restrict realtime.messages (broadcast/presence) to user-scoped topics.
-- The app only uses postgres_changes subscriptions, which do not depend on realtime.messages policies.
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='realtime' AND tablename='messages' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON realtime.messages', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "Authenticated can read own-topic broadcasts"
ON realtime.messages FOR SELECT TO authenticated
USING (realtime.topic() LIKE '%' || auth.uid()::text || '%');

CREATE POLICY "Authenticated can publish own-topic broadcasts"
ON realtime.messages FOR INSERT TO authenticated
WITH CHECK (realtime.topic() LIKE '%' || auth.uid()::text || '%');