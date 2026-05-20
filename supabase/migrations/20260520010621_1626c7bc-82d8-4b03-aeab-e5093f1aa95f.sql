CREATE TABLE public.agency_notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope text NOT NULL CHECK (scope IN ('team','user')),
  team_id uuid REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id uuid,
  owner_email text,
  designee_email text,
  cc_self boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ans_scope_keys CHECK (
    (scope = 'team' AND team_id IS NOT NULL AND user_id IS NULL) OR
    (scope = 'user' AND user_id IS NOT NULL AND team_id IS NULL)
  )
);

CREATE UNIQUE INDEX ans_team_unique ON public.agency_notification_settings(team_id) WHERE scope = 'team';
CREATE UNIQUE INDEX ans_user_unique ON public.agency_notification_settings(user_id) WHERE scope = 'user';

ALTER TABLE public.agency_notification_settings ENABLE ROW LEVEL SECURITY;

-- User scope: owner of the row manages it
CREATE POLICY "Users manage own notification settings"
  ON public.agency_notification_settings
  FOR ALL
  USING (scope = 'user' AND user_id = auth.uid())
  WITH CHECK (scope = 'user' AND user_id = auth.uid());

-- Team scope: members read
CREATE POLICY "Team members read team notification settings"
  ON public.agency_notification_settings
  FOR SELECT
  USING (scope = 'team' AND public.is_team_member(team_id, auth.uid()));

-- Team scope: only owners write
CREATE POLICY "Team owners insert team notification settings"
  ON public.agency_notification_settings
  FOR INSERT
  WITH CHECK (scope = 'team' AND public.is_team_owner(team_id, auth.uid()));

CREATE POLICY "Team owners update team notification settings"
  ON public.agency_notification_settings
  FOR UPDATE
  USING (scope = 'team' AND public.is_team_owner(team_id, auth.uid()))
  WITH CHECK (scope = 'team' AND public.is_team_owner(team_id, auth.uid()));

CREATE POLICY "Team owners delete team notification settings"
  ON public.agency_notification_settings
  FOR DELETE
  USING (scope = 'team' AND public.is_team_owner(team_id, auth.uid()));

-- Validation trigger for email length
CREATE OR REPLACE FUNCTION public.validate_agency_notification_settings()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.owner_email IS NOT NULL AND length(NEW.owner_email) > 320 THEN
    RAISE EXCEPTION 'owner_email max 320 chars';
  END IF;
  IF NEW.designee_email IS NOT NULL AND length(NEW.designee_email) > 320 THEN
    RAISE EXCEPTION 'designee_email max 320 chars';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_agency_notification_settings_trg
  BEFORE INSERT OR UPDATE ON public.agency_notification_settings
  FOR EACH ROW EXECUTE FUNCTION public.validate_agency_notification_settings();

CREATE TRIGGER set_agency_notification_settings_updated_at
  BEFORE UPDATE ON public.agency_notification_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();