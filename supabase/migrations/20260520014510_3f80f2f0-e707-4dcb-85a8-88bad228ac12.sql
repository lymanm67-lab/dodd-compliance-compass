
-- 1. Notifications table
CREATE TABLE public.agency_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link_url TEXT,
  source_table TEXT,
  source_id UUID,
  actor_user_id UUID,
  actor_name TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_agency_notifications_recipient_created
  ON public.agency_notifications (recipient_user_id, created_at DESC);
CREATE INDEX idx_agency_notifications_unread
  ON public.agency_notifications (recipient_user_id) WHERE is_read = false;

ALTER TABLE public.agency_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Recipients can read their notifications"
  ON public.agency_notifications FOR SELECT
  TO authenticated
  USING (recipient_user_id = auth.uid());

CREATE POLICY "Recipients can update their notifications"
  ON public.agency_notifications FOR UPDATE
  TO authenticated
  USING (recipient_user_id = auth.uid())
  WITH CHECK (recipient_user_id = auth.uid());

CREATE POLICY "Recipients can delete their notifications"
  ON public.agency_notifications FOR DELETE
  TO authenticated
  USING (recipient_user_id = auth.uid());

-- No INSERT policy: only the SECURITY DEFINER trigger writes rows.

-- Length validation
CREATE OR REPLACE FUNCTION public.validate_agency_notifications()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF length(NEW.event_type) > 50 THEN RAISE EXCEPTION 'event_type max 50'; END IF;
  IF length(NEW.title) > 200 THEN RAISE EXCEPTION 'title max 200'; END IF;
  IF NEW.body IS NOT NULL AND length(NEW.body) > 2000 THEN RAISE EXCEPTION 'body max 2000'; END IF;
  IF NEW.link_url IS NOT NULL AND length(NEW.link_url) > 1000 THEN RAISE EXCEPTION 'link_url max 1000'; END IF;
  IF NEW.actor_name IS NOT NULL AND length(NEW.actor_name) > 200 THEN RAISE EXCEPTION 'actor_name max 200'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_agency_notifications_trg
  BEFORE INSERT OR UPDATE ON public.agency_notifications
  FOR EACH ROW EXECUTE FUNCTION public.validate_agency_notifications();

-- 2. Fan-out trigger for form submissions
CREATE OR REPLACE FUNCTION public.notify_team_on_form_submission()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team_id UUID;
  v_actor_name TEXT;
  v_title TEXT;
  v_body TEXT;
BEGIN
  -- Find the submitter's team (owned team takes precedence, then membership)
  SELECT id INTO v_team_id FROM public.teams WHERE owner_id = NEW.user_id LIMIT 1;
  IF v_team_id IS NULL THEN
    SELECT team_id INTO v_team_id FROM public.team_members
      WHERE user_id = NEW.user_id AND status = 'active' LIMIT 1;
  END IF;

  IF v_team_id IS NULL THEN
    RETURN NEW; -- solo user, nobody else to notify
  END IF;

  v_actor_name := COALESCE(NEW.submitted_by_name, 'A team member');
  v_title := v_actor_name || ' submitted ' || NEW.form_title;
  v_body := 'Category: ' || NEW.category ||
            COALESCE(' • Individual: ' || NEW.individual_served, '');

  -- Notify team owner (unless they submitted it)
  INSERT INTO public.agency_notifications
    (recipient_user_id, team_id, event_type, title, body, link_url,
     source_table, source_id, actor_user_id, actor_name)
  SELECT t.owner_id, v_team_id, 'form_submission', v_title, v_body,
         '/employees', 'form_submissions', NEW.id, NEW.user_id, v_actor_name
  FROM public.teams t
  WHERE t.id = v_team_id AND t.owner_id <> NEW.user_id;

  -- Notify all active members (except submitter & owner already notified)
  INSERT INTO public.agency_notifications
    (recipient_user_id, team_id, event_type, title, body, link_url,
     source_table, source_id, actor_user_id, actor_name)
  SELECT tm.user_id, v_team_id, 'form_submission', v_title, v_body,
         '/employees', 'form_submissions', NEW.id, NEW.user_id, v_actor_name
  FROM public.team_members tm
  JOIN public.teams t ON t.id = tm.team_id
  WHERE tm.team_id = v_team_id
    AND tm.status = 'active'
    AND tm.user_id <> NEW.user_id
    AND tm.user_id <> t.owner_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER notify_team_on_form_submission_trg
  AFTER INSERT ON public.form_submissions
  FOR EACH ROW EXECUTE FUNCTION public.notify_team_on_form_submission();

-- 3. Enable realtime
ALTER TABLE public.agency_notifications REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.agency_notifications;
