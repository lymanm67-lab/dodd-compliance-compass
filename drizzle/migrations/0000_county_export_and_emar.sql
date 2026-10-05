CREATE TABLE public.county_board_export_formats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  county_board text NOT NULL CHECK (char_length(county_board) BETWEEN 1 AND 120),
  columns text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, county_board)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.county_board_export_formats TO authenticated;
GRANT ALL ON public.county_board_export_formats TO service_role;
ALTER TABLE public.county_board_export_formats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own formats" ON public.county_board_export_formats FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.county_board_exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  county_board text NOT NULL CHECK (char_length(county_board) BETWEEN 1 AND 120),
  period_start date NOT NULL,
  period_end date NOT NULL,
  row_count integer NOT NULL DEFAULT 0,
  issue_count integer NOT NULL DEFAULT 0,
  csv_content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.county_board_exports TO authenticated;
GRANT ALL ON public.county_board_exports TO service_role;
ALTER TABLE public.county_board_exports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own exports select" ON public.county_board_exports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own exports insert" ON public.county_board_exports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own exports delete" ON public.county_board_exports FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.emar_medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid REFERENCES public.evv_clients(id) ON DELETE CASCADE,
  client_name text NOT NULL CHECK (char_length(client_name) BETWEEN 1 AND 200),
  drug_name text NOT NULL CHECK (char_length(drug_name) BETWEEN 1 AND 200),
  dose text NOT NULL CHECK (char_length(dose) BETWEEN 1 AND 100),
  route text NOT NULL DEFAULT 'oral',
  frequency text,
  scheduled_times text[] NOT NULL DEFAULT '{}',
  is_prn boolean NOT NULL DEFAULT false,
  prn_reason text,
  prescriber text,
  start_date date NOT NULL DEFAULT current_date,
  end_date date,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emar_medications TO authenticated;
GRANT ALL ON public.emar_medications TO service_role;
ALTER TABLE public.emar_medications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own meds" ON public.emar_medications FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.emar_administrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  medication_id uuid NOT NULL REFERENCES public.emar_medications(id) ON DELETE CASCADE,
  admin_date date NOT NULL,
  scheduled_time text,
  status text NOT NULL CHECK (status IN ('given','refused','held','missed')),
  note text CHECK (note IS NULL OR char_length(note) <= 1000),
  prn_effect text,
  administered_by text NOT NULL CHECK (char_length(administered_by) BETWEEN 1 AND 200),
  med_cert_expiration date NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'given' OR (note IS NOT NULL AND char_length(note) > 0)),
  CHECK (med_cert_expiration >= admin_date)
);
CREATE INDEX emar_admin_med_date ON public.emar_administrations(medication_id, admin_date);
GRANT SELECT, INSERT, DELETE ON public.emar_administrations TO authenticated;
GRANT ALL ON public.emar_administrations TO service_role;
ALTER TABLE public.emar_administrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own admin select" ON public.emar_administrations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own admin insert" ON public.emar_administrations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own admin delete" ON public.emar_administrations FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.emar_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  administration_id uuid,
  user_id uuid,
  action text NOT NULL,
  snapshot jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.emar_audit_log TO authenticated;
GRANT ALL ON public.emar_audit_log TO service_role;
ALTER TABLE public.emar_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own audit read" ON public.emar_audit_log FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "no direct writes" ON public.emar_audit_log FOR INSERT TO authenticated WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.emar_audit_trigger() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.emar_audit_log(administration_id, user_id, action, snapshot)
  VALUES (COALESCE(NEW.id, OLD.id), COALESCE(NEW.user_id, OLD.user_id), TG_OP, to_jsonb(COALESCE(NEW, OLD)));
  RETURN COALESCE(NEW, OLD);
END $$;
CREATE TRIGGER emar_admin_audit AFTER INSERT OR DELETE ON public.emar_administrations
FOR EACH ROW EXECUTE FUNCTION public.emar_audit_trigger();