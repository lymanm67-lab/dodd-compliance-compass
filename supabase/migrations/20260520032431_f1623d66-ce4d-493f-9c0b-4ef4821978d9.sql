
-- Drop the FK column on shifts and use plain text + optional roster link
ALTER TABLE public.schedule_shifts DROP COLUMN IF EXISTS employee_profile_id;
ALTER TABLE public.schedule_shifts ADD COLUMN staff_name TEXT NOT NULL DEFAULT 'Open Shift';
ALTER TABLE public.schedule_shifts ADD COLUMN staff_id UUID;

-- New staff roster table
CREATE TABLE public.schedule_staff (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'DSP',
  email TEXT,
  phone TEXT,
  max_hours_per_week INTEGER NOT NULL DEFAULT 40,
  availability INTEGER[] NOT NULL DEFAULT '{1,2,3,4,5}',
  preferred_locations TEXT[] NOT NULL DEFAULT '{}',
  certifications TEXT[] NOT NULL DEFAULT '{}',
  rating NUMERIC(2,1) DEFAULT 4.5,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_schedule_staff_user ON public.schedule_staff(user_id);

ALTER TABLE public.schedule_staff ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own staff" ON public.schedule_staff FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own staff" ON public.schedule_staff FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own staff" ON public.schedule_staff FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own staff" ON public.schedule_staff FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_schedule_staff()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.name) > 200 THEN RAISE EXCEPTION 'name max 200'; END IF;
  IF length(NEW.role) > 50 THEN RAISE EXCEPTION 'role max 50'; END IF;
  IF NEW.email IS NOT NULL AND length(NEW.email) > 320 THEN RAISE EXCEPTION 'email max 320'; END IF;
  IF NEW.phone IS NOT NULL AND length(NEW.phone) > 50 THEN RAISE EXCEPTION 'phone max 50'; END IF;
  IF NEW.max_hours_per_week < 0 OR NEW.max_hours_per_week > 168 THEN RAISE EXCEPTION 'max_hours_per_week 0-168'; END IF;
  IF array_length(NEW.availability, 1) > 7 THEN RAISE EXCEPTION 'availability max 7'; END IF;
  IF NEW.rating IS NOT NULL AND (NEW.rating < 0 OR NEW.rating > 5) THEN RAISE EXCEPTION 'rating 0-5'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_schedule_staff BEFORE INSERT OR UPDATE ON public.schedule_staff
  FOR EACH ROW EXECUTE FUNCTION public.validate_schedule_staff();

CREATE TRIGGER trg_schedule_staff_updated BEFORE UPDATE ON public.schedule_staff
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
