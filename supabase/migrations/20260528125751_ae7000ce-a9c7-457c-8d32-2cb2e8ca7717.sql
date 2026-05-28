
-- 1. Prevent duplicate voter submissions on the same poll
DELETE FROM public.live_poll_votes a
USING public.live_poll_votes b
WHERE a.ctid < b.ctid
  AND a.poll_id = b.poll_id
  AND a.voter_id = b.voter_id;

CREATE UNIQUE INDEX IF NOT EXISTS live_poll_votes_poll_voter_unique
  ON public.live_poll_votes (poll_id, voter_id);

-- 2. Document churn_predictions as service-role-only writes (block client writes)
CREATE POLICY "Block client inserts" ON public.churn_predictions
  FOR INSERT TO authenticated, anon WITH CHECK (false);
CREATE POLICY "Block client updates" ON public.churn_predictions
  FOR UPDATE TO authenticated, anon USING (false) WITH CHECK (false);
CREATE POLICY "Block client deletes" ON public.churn_predictions
  FOR DELETE TO authenticated, anon USING (false);

-- 3. Owners can update/delete their own provider health scores
CREATE POLICY "Users can update own health scores" ON public.provider_health_scores
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own health scores" ON public.provider_health_scores
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 4. Owners can manage their own video brand presets
CREATE POLICY "Users can insert own brand presets" ON public.video_brand_presets
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own brand presets" ON public.video_brand_presets
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own brand presets" ON public.video_brand_presets
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
