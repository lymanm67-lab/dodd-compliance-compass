DROP POLICY IF EXISTS "Client auto-links enrollment" ON public.coaching_enrollments;
CREATE POLICY "Client auto-links enrollment" ON public.coaching_enrollments
FOR UPDATE TO authenticated
USING (lower(client_email) = lower(auth.email()))
WITH CHECK (lower(client_email) = lower(auth.email()));

DROP POLICY IF EXISTS "Users can view their own snapshot results" ON public.snapshot_results;
CREATE POLICY "Users can view their own snapshot results" ON public.snapshot_results
FOR SELECT TO authenticated
USING (auth.uid() = user_id OR lower(email) = lower(auth.email()));

DROP POLICY IF EXISTS "Invited users can view their own invitations" ON public.team_invitations;
CREATE POLICY "Invited users can view their own invitations" ON public.team_invitations
FOR SELECT TO authenticated
USING (
  invited_by = auth.uid()
  OR lower(email) = lower(auth.email())
  OR EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_invitations.team_id AND teams.owner_id = auth.uid())
);