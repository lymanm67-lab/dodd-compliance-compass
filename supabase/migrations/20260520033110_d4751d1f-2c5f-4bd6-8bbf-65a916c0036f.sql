ALTER TABLE public.enterprise_trials
  ADD COLUMN IF NOT EXISTS tier text NOT NULL DEFAULT 'enterprise';

CREATE OR REPLACE FUNCTION public.validate_enterprise_trials()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status NOT IN ('trialing','expired','converted','revoked') THEN
    RAISE EXCEPTION 'invalid status: %', NEW.status;
  END IF;
  IF NEW.tier NOT IN ('enterprise','agency','professional') THEN
    RAISE EXCEPTION 'invalid tier: %', NEW.tier;
  END IF;
  IF length(NEW.agency_name) > 200 THEN RAISE EXCEPTION 'agency_name max 200'; END IF;
  IF length(NEW.primary_email) > 320 THEN RAISE EXCEPTION 'primary_email max 320'; END IF;
  IF NEW.trial_end <= NEW.trial_start THEN RAISE EXCEPTION 'trial_end must be after trial_start'; END IF;
  RETURN NEW;
END; $function$;

DROP FUNCTION IF EXISTS public.get_user_trial(uuid);

CREATE OR REPLACE FUNCTION public.get_user_trial(_user_id uuid)
 RETURNS TABLE(trial_id uuid, status text, trial_end timestamp with time zone, role text, agency_name text, member_count bigint, tier text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    t.id,
    t.status,
    t.trial_end,
    m.role,
    t.agency_name,
    (SELECT count(*) FROM public.enterprise_trial_members m2 WHERE m2.trial_id = t.id),
    t.tier
  FROM public.enterprise_trial_members m
  JOIN public.enterprise_trials t ON t.id = m.trial_id
  WHERE m.user_id = _user_id
    AND t.status IN ('trialing','expired')
  ORDER BY t.trial_end DESC
  LIMIT 1;
$function$;