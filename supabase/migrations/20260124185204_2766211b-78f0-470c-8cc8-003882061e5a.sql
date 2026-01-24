-- Fix RLS Security Issues for Maximum Security Score

-- 1. TEAM_MEMBERS: Create a view to hide sensitive email data from non-owners
-- First, drop the overly permissive policy for team members viewing each other
DROP POLICY IF EXISTS "Team members can view limited teammate info" ON public.team_members;

-- Create a more restrictive policy - members can only see their own record
CREATE POLICY "Team members can view own membership"
ON public.team_members
FOR SELECT
USING (user_id = auth.uid());

-- 2. TEAM_INVITATIONS: Add UPDATE policy for team owners
CREATE POLICY "Team owners can update invitations"
ON public.team_invitations
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM teams
  WHERE teams.id = team_invitations.team_id
  AND teams.owner_id = auth.uid()
));

-- 3. SNAPSHOT_RESULTS: Add admin read access for analytics
CREATE POLICY "Admins can view all snapshot results"
ON public.snapshot_results
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- 4. STAFF_MEMBERS: Ensure INSERT/UPDATE/DELETE also verify user_id strictly
-- (Already correct, but let's make them consistent with the pattern)
DROP POLICY IF EXISTS "Users can create their own staff" ON public.staff_members;
DROP POLICY IF EXISTS "Users can update their own staff" ON public.staff_members;
DROP POLICY IF EXISTS "Users can delete their own staff" ON public.staff_members;

CREATE POLICY "Users can create their own staff"
ON public.staff_members
FOR INSERT
WITH CHECK ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

CREATE POLICY "Users can update their own staff"
ON public.staff_members
FOR UPDATE
USING ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

CREATE POLICY "Users can delete their own staff"
ON public.staff_members
FOR DELETE
USING ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

-- 5. ACCOUNTABILITY_PARTNERS: Ensure all operations verify user_id strictly
DROP POLICY IF EXISTS "Users can create their own partners" ON public.accountability_partners;
DROP POLICY IF EXISTS "Users can update their own partners" ON public.accountability_partners;
DROP POLICY IF EXISTS "Users can delete their own partners" ON public.accountability_partners;

CREATE POLICY "Users can create their own partners"
ON public.accountability_partners
FOR INSERT
WITH CHECK ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

CREATE POLICY "Users can update their own partners"
ON public.accountability_partners
FOR UPDATE
USING ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

CREATE POLICY "Users can delete their own partners"
ON public.accountability_partners
FOR DELETE
USING ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

-- 6. LEADS: Add admin-only UPDATE and DELETE policies (keep INSERT public for lead capture)
CREATE POLICY "Admins can update leads"
ON public.leads
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete leads"
ON public.leads
FOR DELETE
USING (has_role(auth.uid(), 'admin'));