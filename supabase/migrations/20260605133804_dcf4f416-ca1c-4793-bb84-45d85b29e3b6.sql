ALTER TABLE public.pause_webinar_registrations
  ADD COLUMN IF NOT EXISTS attendance_reason text;

CREATE INDEX IF NOT EXISTS pause_webinar_registrations_attendance_reason_idx
  ON public.pause_webinar_registrations (attendance_reason);