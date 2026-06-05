
ALTER TABLE public.pause_webinar_registrations
  ADD COLUMN IF NOT EXISTS appointment_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS appointment_topic TEXT,
  ADD COLUMN IF NOT EXISTS appointment_notes TEXT,
  ADD COLUMN IF NOT EXISTS appointment_status TEXT DEFAULT 'none';

CREATE OR REPLACE FUNCTION public.validate_pause_webinar_registration()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF length(NEW.first_name) > 100 THEN RAISE EXCEPTION 'first_name max 100'; END IF;
  IF length(NEW.last_name) > 100 THEN RAISE EXCEPTION 'last_name max 100'; END IF;
  IF length(NEW.email) > 320 THEN RAISE EXCEPTION 'email max 320'; END IF;
  IF NEW.phone IS NOT NULL AND length(NEW.phone) > 50 THEN RAISE EXCEPTION 'phone max 50'; END IF;
  IF length(NEW.provider_type) > 100 THEN RAISE EXCEPTION 'provider_type max 100'; END IF;
  IF length(NEW.current_status) > 100 THEN RAISE EXCEPTION 'current_status max 100'; END IF;
  IF NEW.county IS NOT NULL AND length(NEW.county) > 100 THEN RAISE EXCEPTION 'county max 100'; END IF;
  IF NEW.biggest_concern IS NOT NULL AND length(NEW.biggest_concern) > 200 THEN RAISE EXCEPTION 'biggest_concern max 200'; END IF;
  IF NEW.admin_notes IS NOT NULL AND length(NEW.admin_notes) > 10000 THEN RAISE EXCEPTION 'admin_notes max 10000'; END IF;
  IF NEW.lead_stage NOT IN (
    'registered','attended','checklist_done','call_requested',
    'consult_booked','proposal_sent','converted','not_ready'
  ) THEN RAISE EXCEPTION 'invalid lead_stage: %', NEW.lead_stage; END IF;
  IF NEW.appointment_topic IS NOT NULL AND length(NEW.appointment_topic) > 200 THEN RAISE EXCEPTION 'appointment_topic max 200'; END IF;
  IF NEW.appointment_notes IS NOT NULL AND length(NEW.appointment_notes) > 5000 THEN RAISE EXCEPTION 'appointment_notes max 5000'; END IF;
  IF NEW.appointment_status IS NOT NULL AND NEW.appointment_status NOT IN ('none','requested','confirmed','completed','cancelled','no_show') THEN
    RAISE EXCEPTION 'invalid appointment_status: %', NEW.appointment_status;
  END IF;
  RETURN NEW;
END;
$$;
