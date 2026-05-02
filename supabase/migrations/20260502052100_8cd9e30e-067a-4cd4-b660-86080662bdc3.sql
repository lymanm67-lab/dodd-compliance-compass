-- User-level feature preferences (overrides team defaults)
CREATE TABLE public.user_feature_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  feature_key TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, feature_key)
);

CREATE INDEX idx_user_feature_prefs_user ON public.user_feature_preferences(user_id);

ALTER TABLE public.user_feature_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own feature prefs"
  ON public.user_feature_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own feature prefs"
  ON public.user_feature_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own feature prefs"
  ON public.user_feature_preferences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own feature prefs"
  ON public.user_feature_preferences FOR DELETE
  USING (auth.uid() = user_id);

-- Length validation
CREATE OR REPLACE FUNCTION public.validate_feature_pref_lengths()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF length(NEW.feature_key) > 100 THEN
    RAISE EXCEPTION 'feature_key exceeds 100 chars';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_user_feature_prefs_lengths
  BEFORE INSERT OR UPDATE ON public.user_feature_preferences
  FOR EACH ROW EXECUTE FUNCTION public.validate_feature_pref_lengths();

CREATE TRIGGER user_feature_prefs_updated_at
  BEFORE UPDATE ON public.user_feature_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Team-level feature defaults (admin sets, members override individually)
CREATE TABLE public.team_feature_defaults (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL,
  feature_key TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  set_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id, feature_key)
);

CREATE INDEX idx_team_feature_defaults_team ON public.team_feature_defaults(team_id);

ALTER TABLE public.team_feature_defaults ENABLE ROW LEVEL SECURITY;

-- Members of a team can view their team's defaults
CREATE POLICY "Team members view team defaults"
  ON public.team_feature_defaults FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_id = team_feature_defaults.team_id
        AND tm.user_id = auth.uid()
    )
  );

-- Only team owners or admins can write
CREATE POLICY "Team admins insert team defaults"
  ON public.team_feature_defaults FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_id = team_feature_defaults.team_id
        AND tm.user_id = auth.uid()
        AND tm.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Team admins update team defaults"
  ON public.team_feature_defaults FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_id = team_feature_defaults.team_id
        AND tm.user_id = auth.uid()
        AND tm.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Team admins delete team defaults"
  ON public.team_feature_defaults FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_id = team_feature_defaults.team_id
        AND tm.user_id = auth.uid()
        AND tm.role IN ('owner', 'admin')
    )
  );

CREATE TRIGGER validate_team_feature_defaults_lengths
  BEFORE INSERT OR UPDATE ON public.team_feature_defaults
  FOR EACH ROW EXECUTE FUNCTION public.validate_feature_pref_lengths();

CREATE TRIGGER team_feature_defaults_updated_at
  BEFORE UPDATE ON public.team_feature_defaults
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();