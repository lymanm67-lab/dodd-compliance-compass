
-- Enterprise Trials
CREATE TABLE public.enterprise_trials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_name TEXT NOT NULL,
  primary_email TEXT NOT NULL,
  primary_user_id UUID NOT NULL,
  phone TEXT,
  county TEXT,
  trial_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  trial_end TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '15 days'),
  status TEXT NOT NULL DEFAULT 'trialing',
  converted_at TIMESTAMPTZ,
  converted_subscription_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX enterprise_trials_email_active_idx
  ON public.enterprise_trials (lower(primary_email))
  WHERE status = 'trialing';
CREATE UNIQUE INDEX enterprise_trials_agency_active_idx
  ON public.enterprise_trials (lower(agency_name))
  WHERE status = 'trialing';
CREATE INDEX enterprise_trials_status_idx ON public.enterprise_trials (status);
CREATE INDEX enterprise_trials_trial_end_idx ON public.enterprise_trials (trial_end);

-- Validation
CREATE OR REPLACE FUNCTION public.validate_enterprise_trials()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status NOT IN ('trialing','expired','converted','revoked') THEN
    RAISE EXCEPTION 'invalid status: %', NEW.status;
  END IF;
  IF length(NEW.agency_name) > 200 THEN RAISE EXCEPTION 'agency_name max 200'; END IF;
  IF length(NEW.primary_email) > 320 THEN RAISE EXCEPTION 'primary_email max 320'; END IF;
  IF NEW.trial_end <= NEW.trial_start THEN RAISE EXCEPTION 'trial_end must be after trial_start'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER validate_enterprise_trials_trg
  BEFORE INSERT OR UPDATE ON public.enterprise_trials
  FOR EACH ROW EXECUTE FUNCTION public.validate_enterprise_trials();

CREATE TRIGGER enterprise_trials_updated_at
  BEFORE UPDATE ON public.enterprise_trials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Members
CREATE TABLE public.enterprise_trial_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trial_id UUID NOT NULL REFERENCES public.enterprise_trials(id) ON DELETE CASCADE,
  user_id UUID,
  invited_email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  invited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  joined_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX trial_members_trial_email_idx
  ON public.enterprise_trial_members (trial_id, lower(invited_email));
CREATE UNIQUE INDEX trial_members_trial_user_idx
  ON public.enterprise_trial_members (trial_id, user_id) WHERE user_id IS NOT NULL;
CREATE INDEX trial_members_user_idx ON public.enterprise_trial_members (user_id);

CREATE OR REPLACE FUNCTION public.validate_enterprise_trial_members()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.role NOT IN ('owner','member') THEN RAISE EXCEPTION 'invalid role'; END IF;
  IF length(NEW.invited_email) > 320 THEN RAISE EXCEPTION 'invited_email max 320'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER validate_enterprise_trial_members_trg
  BEFORE INSERT OR UPDATE ON public.enterprise_trial_members
  FOR EACH ROW EXECUTE FUNCTION public.validate_enterprise_trial_members();

-- Security definer helpers (avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_user_trial(_user_id UUID)
RETURNS TABLE (
  trial_id UUID,
  status TEXT,
  trial_end TIMESTAMPTZ,
  role TEXT,
  agency_name TEXT,
  member_count BIGINT
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    t.id,
    t.status,
    t.trial_end,
    m.role,
    t.agency_name,
    (SELECT count(*) FROM public.enterprise_trial_members m2 WHERE m2.trial_id = t.id)
  FROM public.enterprise_trial_members m
  JOIN public.enterprise_trials t ON t.id = m.trial_id
  WHERE m.user_id = _user_id
    AND t.status IN ('trialing','expired')
  ORDER BY t.trial_end DESC
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_trial_member(_trial_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.enterprise_trial_members
    WHERE trial_id = _trial_id AND user_id = _user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_trial_owner(_trial_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.enterprise_trial_members
    WHERE trial_id = _trial_id AND user_id = _user_id AND role = 'owner'
  );
$$;

-- RLS
ALTER TABLE public.enterprise_trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_trial_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members view their trial"
  ON public.enterprise_trials FOR SELECT TO authenticated
  USING (public.is_trial_member(id, auth.uid()));

CREATE POLICY "Owner updates trial"
  ON public.enterprise_trials FOR UPDATE TO authenticated
  USING (public.is_trial_owner(id, auth.uid()));

CREATE POLICY "Members view roster"
  ON public.enterprise_trial_members FOR SELECT TO authenticated
  USING (public.is_trial_member(trial_id, auth.uid()));

CREATE POLICY "Owner inserts members"
  ON public.enterprise_trial_members FOR INSERT TO authenticated
  WITH CHECK (public.is_trial_owner(trial_id, auth.uid()));

CREATE POLICY "Owner removes members"
  ON public.enterprise_trial_members FOR DELETE TO authenticated
  USING (public.is_trial_owner(trial_id, auth.uid()) AND role <> 'owner');
