
-- schedule_shifts
CREATE TABLE public.schedule_shifts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  employee_profile_id UUID REFERENCES public.employee_profiles(id) ON DELETE SET NULL,
  shift_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  role TEXT NOT NULL DEFAULT 'DSP',
  location TEXT,
  client_name TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  match_score INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_schedule_shifts_user_date ON public.schedule_shifts(user_id, shift_date);
CREATE INDEX idx_schedule_shifts_employee ON public.schedule_shifts(employee_profile_id);

ALTER TABLE public.schedule_shifts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own shifts" ON public.schedule_shifts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own shifts" ON public.schedule_shifts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own shifts" ON public.schedule_shifts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own shifts" ON public.schedule_shifts FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_schedule_shifts()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.end_time <= NEW.start_time THEN RAISE EXCEPTION 'end_time must be after start_time'; END IF;
  IF length(NEW.role) > 50 THEN RAISE EXCEPTION 'role max 50'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'location max 200'; END IF;
  IF NEW.client_name IS NOT NULL AND length(NEW.client_name) > 200 THEN RAISE EXCEPTION 'client_name max 200'; END IF;
  IF NEW.status NOT IN ('scheduled','confirmed','in-progress','completed','cancelled','no-show') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.match_score IS NOT NULL AND (NEW.match_score < 0 OR NEW.match_score > 100) THEN RAISE EXCEPTION 'match_score 0-100'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_schedule_shifts BEFORE INSERT OR UPDATE ON public.schedule_shifts
  FOR EACH ROW EXECUTE FUNCTION public.validate_schedule_shifts();

CREATE TRIGGER trg_schedule_shifts_updated BEFORE UPDATE ON public.schedule_shifts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- schedule_shift_templates
CREATE TABLE public.schedule_shift_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'DSP',
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location TEXT,
  days_of_week INTEGER[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_schedule_templates_user ON public.schedule_shift_templates(user_id);

ALTER TABLE public.schedule_shift_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own templates" ON public.schedule_shift_templates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own templates" ON public.schedule_shift_templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own templates" ON public.schedule_shift_templates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own templates" ON public.schedule_shift_templates FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_schedule_shift_templates()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.name) > 100 THEN RAISE EXCEPTION 'name max 100'; END IF;
  IF length(NEW.role) > 50 THEN RAISE EXCEPTION 'role max 50'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'location max 200'; END IF;
  IF NEW.end_time <= NEW.start_time THEN RAISE EXCEPTION 'end_time must be after start_time'; END IF;
  IF array_length(NEW.days_of_week, 1) > 7 THEN RAISE EXCEPTION 'days_of_week max 7'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_schedule_templates BEFORE INSERT OR UPDATE ON public.schedule_shift_templates
  FOR EACH ROW EXECUTE FUNCTION public.validate_schedule_shift_templates();

CREATE TRIGGER trg_schedule_templates_updated BEFORE UPDATE ON public.schedule_shift_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
