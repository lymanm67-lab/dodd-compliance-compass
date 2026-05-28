
CREATE TABLE public.shift_note_acknowledgments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_note_id UUID NOT NULL REFERENCES public.shift_notes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  initials TEXT NOT NULL,
  acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (shift_note_id, user_id)
);

CREATE INDEX idx_shift_note_ack_note ON public.shift_note_acknowledgments(shift_note_id);
CREATE INDEX idx_shift_note_ack_user ON public.shift_note_acknowledgments(user_id);

GRANT SELECT, INSERT, DELETE ON public.shift_note_acknowledgments TO authenticated;
GRANT ALL ON public.shift_note_acknowledgments TO service_role;

ALTER TABLE public.shift_note_acknowledgments ENABLE ROW LEVEL SECURITY;

-- Validation trigger: initials length + non-empty
CREATE OR REPLACE FUNCTION public.validate_shift_note_acknowledgments()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.initials IS NULL OR length(trim(NEW.initials)) = 0 THEN
    RAISE EXCEPTION 'initials required';
  END IF;
  IF length(NEW.initials) > 10 THEN
    RAISE EXCEPTION 'initials max 10';
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_shift_note_acknowledgments
BEFORE INSERT OR UPDATE ON public.shift_note_acknowledgments
FOR EACH ROW EXECUTE FUNCTION public.validate_shift_note_acknowledgments();

-- Helper: can the current user see this shift note?
CREATE OR REPLACE FUNCTION public.can_view_shift_note(_shift_note_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.shift_notes sn
    WHERE sn.id = _shift_note_id
      AND (
        sn.user_id = _user_id
        OR EXISTS (
          SELECT 1 FROM public.teams t
          WHERE t.owner_id = _user_id
            AND (
              t.owner_id = sn.user_id
              OR EXISTS (
                SELECT 1 FROM public.team_members tm
                WHERE tm.team_id = t.id AND tm.user_id = sn.user_id AND tm.status = 'active'
              )
            )
        )
        OR EXISTS (
          SELECT 1 FROM public.team_members tm_viewer
          JOIN public.teams t2 ON t2.id = tm_viewer.team_id
          WHERE tm_viewer.user_id = _user_id
            AND tm_viewer.status = 'active'
            AND (
              t2.owner_id = sn.user_id
              OR EXISTS (
                SELECT 1 FROM public.team_members tm_author
                WHERE tm_author.team_id = t2.id
                  AND tm_author.user_id = sn.user_id
                  AND tm_author.status = 'active'
              )
            )
        )
      )
  );
$$;

CREATE POLICY "View acks for visible shift notes"
ON public.shift_note_acknowledgments
FOR SELECT TO authenticated
USING (public.can_view_shift_note(shift_note_id, auth.uid()));

CREATE POLICY "Insert own ack for visible shift notes"
ON public.shift_note_acknowledgments
FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND public.can_view_shift_note(shift_note_id, auth.uid())
);

CREATE POLICY "Delete own ack"
ON public.shift_note_acknowledgments
FOR DELETE TO authenticated
USING (user_id = auth.uid());
