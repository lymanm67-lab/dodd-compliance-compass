
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.notify_webinar_registration_fn()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://wsnrbiavnlmjxadarsbd.supabase.co/functions/v1/notify-webinar-registration',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := jsonb_build_object('record', row_to_json(NEW))
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- never block the insert if the notify fails
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_webinar_registration ON public.pause_webinar_registrations;
CREATE TRIGGER trg_notify_webinar_registration
AFTER INSERT ON public.pause_webinar_registrations
FOR EACH ROW EXECUTE FUNCTION public.notify_webinar_registration_fn();
