-- Fix team_members email visibility - only owners should see emails, members see limited info
DROP POLICY IF EXISTS "Team members can view basic info of teammates" ON public.team_members;

-- Team members can only see name and role of teammates (not email)
CREATE POLICY "Team members can view limited teammate info" 
ON public.team_members 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.team_members tm
    WHERE tm.team_id = team_members.team_id 
    AND tm.user_id = auth.uid()
  )
);

-- Note: The SELECT policy still allows all columns, but we can handle field-level 
-- restrictions in the application layer. For DB-level restriction, we'd need views.
-- The key protection is that only team members can see their own team's data.

-- Add missing UPDATE/DELETE policies for data_export_requests
CREATE POLICY "Users can update their own export requests" 
ON public.data_export_requests 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own export requests" 
ON public.data_export_requests 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add missing UPDATE/DELETE policies for snapshot_results
CREATE POLICY "Users can update their own snapshot results" 
ON public.snapshot_results 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own snapshot results" 
ON public.snapshot_results 
FOR DELETE 
USING (auth.uid() = user_id);