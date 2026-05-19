
CREATE OR REPLACE FUNCTION public.is_team_member(_team_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.team_members
    WHERE team_id = _team_id AND user_id = _user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_team_owner(_team_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teams
    WHERE id = _team_id AND owner_id = _user_id
  );
$$;

-- Rebuild teams SELECT policy without subquerying team_members directly (uses SECURITY DEFINER)
DROP POLICY IF EXISTS "Users can view teams they own or are members of" ON public.teams;
CREATE POLICY "Users can view teams they own or are members of"
ON public.teams
FOR SELECT
USING (
  owner_id = auth.uid()
  OR public.is_team_member(id, auth.uid())
);

-- Rebuild team_members policies to use is_team_owner helper
DROP POLICY IF EXISTS "Team owners can remove members" ON public.team_members;
CREATE POLICY "Team owners can remove members"
ON public.team_members
FOR DELETE
USING (public.is_team_owner(team_id, auth.uid()));

DROP POLICY IF EXISTS "Team owners can update members" ON public.team_members;
CREATE POLICY "Team owners can update members"
ON public.team_members
FOR UPDATE
USING (public.is_team_owner(team_id, auth.uid()));

DROP POLICY IF EXISTS "Team owners can view all member details" ON public.team_members;
CREATE POLICY "Team owners can view all member details"
ON public.team_members
FOR SELECT
USING (public.is_team_owner(team_id, auth.uid()));

DROP POLICY IF EXISTS "Users view only own team membership" ON public.team_members;
CREATE POLICY "Users view only own team membership"
ON public.team_members
FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND (user_id = auth.uid() OR public.is_team_owner(team_id, auth.uid()))
);
