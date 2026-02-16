
-- Fix the security definer view issue by dropping it and using security invoker
DROP VIEW IF EXISTS public.group_coaching_sessions_public;

-- Recreate the view with SECURITY INVOKER (default for views, but explicit)
CREATE VIEW public.group_coaching_sessions_public
WITH (security_invoker = true)
AS
SELECT 
  id, cohort_name, week_number, session_title, session_date, 
  start_time, end_time, status, notes, created_by, created_at, updated_at,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_meeting_id ELSE NULL END AS zoom_meeting_id,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_join_url ELSE NULL END AS zoom_join_url,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_start_url ELSE NULL END AS zoom_start_url,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_password ELSE NULL END AS zoom_password
FROM public.group_coaching_sessions
WHERE status = 'scheduled';
