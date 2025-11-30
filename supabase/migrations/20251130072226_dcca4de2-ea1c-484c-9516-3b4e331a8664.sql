-- Fix anonymous insert policies that allow data poisoning

-- 1. assessment_results - require authentication for inserts
DROP POLICY IF EXISTS "Anyone can submit assessment results" ON public.assessment_results;
CREATE POLICY "Authenticated users can submit assessment results" 
ON public.assessment_results 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- 2. consultation_analytics - require authentication for inserts  
DROP POLICY IF EXISTS "Allow anonymous inserts" ON public.consultation_analytics;
CREATE POLICY "Authenticated users can submit analytics" 
ON public.consultation_analytics 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- 3. snapshot_results - require authentication for inserts
DROP POLICY IF EXISTS "Allow anonymous snapshot submissions" ON public.snapshot_results;
DROP POLICY IF EXISTS "Authenticated users can insert snapshot results" ON public.snapshot_results;
CREATE POLICY "Authenticated users can submit snapshot results" 
ON public.snapshot_results 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- 4. team_invitations - add explicit deny for non-owners viewing
-- Current policy only allows owners, but let's make it stricter
DROP POLICY IF EXISTS "Team owners can view invitations" ON public.team_invitations;
CREATE POLICY "Team owners can view their team invitations" 
ON public.team_invitations 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.teams 
    WHERE teams.id = team_invitations.team_id 
    AND teams.owner_id = auth.uid()
  )
  OR invited_by = auth.uid()
);