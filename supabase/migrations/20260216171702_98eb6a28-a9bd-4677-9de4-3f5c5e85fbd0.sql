
-- Fix 1: Restrict Zoom credentials from non-admin users
-- Drop the overly permissive SELECT policy
DROP POLICY IF EXISTS "Users can view scheduled sessions" ON public.group_coaching_sessions;

-- Create a view that excludes sensitive Zoom fields for non-admin users
CREATE OR REPLACE VIEW public.group_coaching_sessions_public AS
SELECT 
  id, cohort_name, week_number, session_title, session_date, 
  start_time, end_time, status, notes, created_by, created_at, updated_at,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_meeting_id ELSE NULL END AS zoom_meeting_id,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_join_url ELSE NULL END AS zoom_join_url,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_start_url ELSE NULL END AS zoom_start_url,
  CASE WHEN public.has_role(auth.uid(), 'admin') THEN zoom_password ELSE NULL END AS zoom_password
FROM public.group_coaching_sessions
WHERE status = 'scheduled';

-- Recreate SELECT policy restricted to admins only (for direct table access)
CREATE POLICY "Only admins can view coaching sessions directly"
ON public.group_coaching_sessions
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Fix 2: Add field length constraints using validation triggers
-- Add length constraints to leads table
CREATE OR REPLACE FUNCTION public.validate_leads_lengths()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.description IS NOT NULL AND length(NEW.description) > 5000 THEN
    RAISE EXCEPTION 'Description exceeds maximum length of 5000 characters';
  END IF;
  IF NEW.concern IS NOT NULL AND length(NEW.concern) > 2000 THEN
    RAISE EXCEPTION 'Concern exceeds maximum length of 2000 characters';
  END IF;
  IF NEW.first_name IS NOT NULL AND length(NEW.first_name) > 200 THEN
    RAISE EXCEPTION 'First name exceeds maximum length of 200 characters';
  END IF;
  IF NEW.last_name IS NOT NULL AND length(NEW.last_name) > 200 THEN
    RAISE EXCEPTION 'Last name exceeds maximum length of 200 characters';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_leads_lengths_trigger
BEFORE INSERT OR UPDATE ON public.leads
FOR EACH ROW EXECUTE FUNCTION public.validate_leads_lengths();

-- Add length constraints to notifications table
CREATE OR REPLACE FUNCTION public.validate_notifications_lengths()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.message IS NOT NULL AND length(NEW.message) > 5000 THEN
    RAISE EXCEPTION 'Message exceeds maximum length of 5000 characters';
  END IF;
  IF NEW.title IS NOT NULL AND length(NEW.title) > 200 THEN
    RAISE EXCEPTION 'Title exceeds maximum length of 200 characters';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_notifications_lengths_trigger
BEFORE INSERT OR UPDATE ON public.notifications
FOR EACH ROW EXECUTE FUNCTION public.validate_notifications_lengths();

-- Add length constraints to group_coaching_sessions
CREATE OR REPLACE FUNCTION public.validate_coaching_sessions_lengths()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 5000 THEN
    RAISE EXCEPTION 'Notes exceeds maximum length of 5000 characters';
  END IF;
  IF NEW.session_title IS NOT NULL AND length(NEW.session_title) > 200 THEN
    RAISE EXCEPTION 'Session title exceeds maximum length of 200 characters';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_coaching_sessions_lengths_trigger
BEFORE INSERT OR UPDATE ON public.group_coaching_sessions
FOR EACH ROW EXECUTE FUNCTION public.validate_coaching_sessions_lengths();

-- Add length constraints to consultation_followups
CREATE OR REPLACE FUNCTION public.validate_consultation_followups_lengths()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.name IS NOT NULL AND length(NEW.name) > 200 THEN
    RAISE EXCEPTION 'Name exceeds maximum length of 200 characters';
  END IF;
  IF NEW.email IS NOT NULL AND length(NEW.email) > 320 THEN
    RAISE EXCEPTION 'Email exceeds maximum length of 320 characters';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_consultation_followups_lengths_trigger
BEFORE INSERT OR UPDATE ON public.consultation_followups
FOR EACH ROW EXECUTE FUNCTION public.validate_consultation_followups_lengths();
