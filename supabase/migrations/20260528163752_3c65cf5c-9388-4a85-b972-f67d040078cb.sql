-- Shift notes table for documenting DSP work with individuals (EVV-ready)
CREATE TABLE public.shift_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_id uuid REFERENCES public.evv_clients(id) ON DELETE CASCADE,
  evv_visit_id uuid REFERENCES public.evv_visits(id) ON DELETE SET NULL,
  caregiver_name text,
  service_type text NOT NULL DEFAULT 'Personal Care',
  service_date date NOT NULL DEFAULT CURRENT_DATE,
  shift_start timestamptz,
  shift_end timestamptz,
  location text,
  narrative text NOT NULL,
  goals_worked text[] DEFAULT '{}',
  adls_completed text[] DEFAULT '{}',
  mood text,
  incident_flag boolean NOT NULL DEFAULT false,
  incident_details text,
  supervisor_review_status text NOT NULL DEFAULT 'pending',
  caregiver_signature text,
  signed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_shift_notes_user_date ON public.shift_notes(user_id, service_date DESC);
CREATE INDEX idx_shift_notes_client ON public.shift_notes(client_id);
CREATE INDEX idx_shift_notes_visit ON public.shift_notes(evv_visit_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.shift_notes TO authenticated;
GRANT ALL ON public.shift_notes TO service_role;

ALTER TABLE public.shift_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their own shift notes"
  ON public.shift_notes FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users create their own shift notes"
  ON public.shift_notes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update their own shift notes"
  ON public.shift_notes FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete their own shift notes"
  ON public.shift_notes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Validation trigger
CREATE OR REPLACE FUNCTION public.validate_shift_notes()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.service_type) > 100 THEN RAISE EXCEPTION 'service_type max 100'; END IF;
  IF length(NEW.narrative) > 10000 THEN RAISE EXCEPTION 'narrative max 10000'; END IF;
  IF NEW.narrative IS NULL OR length(trim(NEW.narrative)) = 0 THEN RAISE EXCEPTION 'narrative required'; END IF;
  IF NEW.caregiver_name IS NOT NULL AND length(NEW.caregiver_name) > 200 THEN RAISE EXCEPTION 'caregiver_name max 200'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 300 THEN RAISE EXCEPTION 'location max 300'; END IF;
  IF NEW.mood IS NOT NULL AND length(NEW.mood) > 50 THEN RAISE EXCEPTION 'mood max 50'; END IF;
  IF NEW.incident_details IS NOT NULL AND length(NEW.incident_details) > 5000 THEN RAISE EXCEPTION 'incident_details max 5000'; END IF;
  IF NEW.supervisor_review_status NOT IN ('pending','reviewed','flagged','approved') THEN RAISE EXCEPTION 'invalid supervisor_review_status'; END IF;
  IF NEW.shift_end IS NOT NULL AND NEW.shift_start IS NOT NULL AND NEW.shift_end < NEW.shift_start THEN RAISE EXCEPTION 'shift_end must be >= shift_start'; END IF;
  IF array_length(NEW.goals_worked, 1) > 30 THEN RAISE EXCEPTION 'too many goals'; END IF;
  IF array_length(NEW.adls_completed, 1) > 30 THEN RAISE EXCEPTION 'too many adls'; END IF;
  IF NEW.caregiver_signature IS NOT NULL AND length(NEW.caregiver_signature) > 200000 THEN RAISE EXCEPTION 'signature too large'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_shift_notes
  BEFORE INSERT OR UPDATE ON public.shift_notes
  FOR EACH ROW EXECUTE FUNCTION public.validate_shift_notes();

CREATE TRIGGER trg_shift_notes_updated_at
  BEFORE UPDATE ON public.shift_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();