-- Fix remaining RLS errors

-- 1. LEADS: The table needs a default deny for SELECT (only admins should see)
-- Keep public INSERT for lead capture but add stronger validation
DROP POLICY IF EXISTS "Only admins can view leads" ON public.leads;
DROP POLICY IF EXISTS "Public can submit leads with required fields" ON public.leads;

-- Only admins can view leads
CREATE POLICY "Admins only can view leads"
ON public.leads
FOR SELECT
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- Public can still submit leads but with required fields
CREATE POLICY "Public lead submission"
ON public.leads
FOR INSERT
WITH CHECK (
  email IS NOT NULL 
  AND first_name IS NOT NULL 
  AND last_name IS NOT NULL
  AND agency_name IS NOT NULL
  AND length(email) > 5
  AND email LIKE '%@%.%'
);

-- 2. TEAM_MEMBERS: Make the SELECT policy stricter - only own record OR team owner
DROP POLICY IF EXISTS "Authenticated users can view own membership" ON public.team_members;
DROP POLICY IF EXISTS "Team owners can view their team members" ON public.team_members;

-- Users can ONLY see their own team membership record
CREATE POLICY "Users view only own team membership"
ON public.team_members
FOR SELECT
USING (
  auth.uid() IS NOT NULL 
  AND (
    user_id = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM teams
      WHERE teams.id = team_members.team_id
      AND teams.owner_id = auth.uid()
    )
  )
);