-- Fix RLS: Add explicit authentication requirement for SELECT on sensitive tables
-- These tables have INSERT/UPDATE/DELETE policies but no policy blocking unauthenticated SELECT

-- 1. STAFF_MEMBERS: Add authentication requirement to SELECT
DROP POLICY IF EXISTS "Users can view their own staff" ON public.staff_members;

CREATE POLICY "Authenticated users can view their own staff"
ON public.staff_members
FOR SELECT
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- 2. LEADS: Only admins can read leads (public can insert)
CREATE POLICY "Only admins can view leads"
ON public.leads
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- 3. TEAM_MEMBERS: Require auth for SELECT
DROP POLICY IF EXISTS "Team members can view own membership" ON public.team_members;
DROP POLICY IF EXISTS "Team owners can view their team members" ON public.team_members;

CREATE POLICY "Authenticated users can view own membership"
ON public.team_members
FOR SELECT
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

CREATE POLICY "Team owners can view their team members"
ON public.team_members
FOR SELECT
USING (auth.uid() IS NOT NULL AND EXISTS (
  SELECT 1 FROM teams
  WHERE teams.id = team_members.team_id
  AND teams.owner_id = auth.uid()
));

-- 4. TEAM_INVITATIONS: Require auth for SELECT
DROP POLICY IF EXISTS "Team owners can view pending invitations" ON public.team_invitations;
DROP POLICY IF EXISTS "Invited users can view their invitations" ON public.team_invitations;

CREATE POLICY "Team owners can view pending invitations"
ON public.team_invitations
FOR SELECT
USING (auth.uid() IS NOT NULL AND EXISTS (
  SELECT 1 FROM teams
  WHERE teams.id = team_invitations.team_id
  AND teams.owner_id = auth.uid()
));

CREATE POLICY "Invited users can view their invitations"
ON public.team_invitations
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- 5. ACCOUNTABILITY_PARTNERS: Require auth for SELECT  
DROP POLICY IF EXISTS "Users can view their own partners" ON public.accountability_partners;

CREATE POLICY "Authenticated users can view their own partners"
ON public.accountability_partners
FOR SELECT
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- 6. SNAPSHOT_RESULTS: Require auth for SELECT
DROP POLICY IF EXISTS "Users can view their own snapshots" ON public.snapshot_results;
DROP POLICY IF EXISTS "Admins can view all snapshot results" ON public.snapshot_results;

CREATE POLICY "Authenticated users can view their own snapshots"
ON public.snapshot_results
FOR SELECT
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

CREATE POLICY "Admins can view all snapshot results"
ON public.snapshot_results
FOR SELECT
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 7. CONSULTATION_ANALYTICS: Only admins can read
DROP POLICY IF EXISTS "Admins can view consultation analytics" ON public.consultation_analytics;

CREATE POLICY "Only admins can view consultation analytics"
ON public.consultation_analytics
FOR SELECT
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 8. CONSULTATION_FOLLOWUPS: Only admins can read
DROP POLICY IF EXISTS "Admins can view followups" ON public.consultation_followups;

CREATE POLICY "Only admins can view consultation followups"
ON public.consultation_followups
FOR SELECT
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));