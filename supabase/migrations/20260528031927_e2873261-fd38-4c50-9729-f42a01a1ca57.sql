
-- 1. Fix critical email_preferences anon update vulnerability.
-- All unsubscribe flow goes through the handle-email-unsubscribe edge function (service role).
DROP POLICY IF EXISTS "Allow anonymous update via unsubscribe token" ON public.email_preferences;

-- 2. Fix page_share_sessions leaking presenter_user_id to anyone.
-- Replace permissive public SELECT with a security-definer RPC that requires share_code
-- and only returns the columns the joiner needs (no presenter_user_id).
DROP POLICY IF EXISTS "Anyone can read active sessions" ON public.page_share_sessions;

CREATE OR REPLACE FUNCTION public.get_page_share_by_code(_share_code text)
RETURNS TABLE(id uuid, current_path text, is_active boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, current_path, is_active
  FROM public.page_share_sessions
  WHERE share_code = upper(trim(_share_code))
    AND is_active = true
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_page_share_by_code(text) TO anon, authenticated;
