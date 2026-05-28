-- Allow staff on the same team to view each other's shift notes
-- so caregivers in a shared home can see the running record of care.
CREATE POLICY "Teammates view shift notes"
ON public.shift_notes
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.team_members tm_viewer
    JOIN public.team_members tm_author
      ON tm_viewer.team_id = tm_author.team_id
    WHERE tm_viewer.user_id = auth.uid()
      AND tm_viewer.status = 'active'
      AND tm_author.user_id = shift_notes.user_id
      AND tm_author.status = 'active'
  )
  OR EXISTS (
    SELECT 1
    FROM public.teams t
    WHERE t.owner_id = auth.uid()
      AND (
        shift_notes.user_id = t.owner_id
        OR EXISTS (
          SELECT 1 FROM public.team_members tm
          WHERE tm.team_id = t.id
            AND tm.user_id = shift_notes.user_id
            AND tm.status = 'active'
        )
      )
  )
);