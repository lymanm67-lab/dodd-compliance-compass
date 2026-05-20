
REVOKE EXECUTE ON FUNCTION public.get_user_trial(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_trial_member(uuid, uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_trial_owner(uuid, uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.get_user_trial(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_trial_member(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_trial_owner(uuid, uuid) TO authenticated, service_role;
