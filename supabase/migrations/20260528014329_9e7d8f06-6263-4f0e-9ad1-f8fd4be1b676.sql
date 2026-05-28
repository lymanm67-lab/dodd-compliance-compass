
-- HPC Service Delivery logs
CREATE TABLE public.zions_hpc_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_name TEXT NOT NULL,
  service_date DATE NOT NULL,
  shift_number SMALLINT NOT NULL DEFAULT 1,
  time_in TIME NOT NULL,
  time_out TIME NOT NULL,
  units NUMERIC(6,2),
  ratio TEXT,
  supports_notes TEXT,
  staff_initials TEXT,
  signature_data TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.zions_hpc_logs TO authenticated;
GRANT ALL ON public.zions_hpc_logs TO service_role;
ALTER TABLE public.zions_hpc_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "zhpc_select_own" ON public.zions_hpc_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "zhpc_insert_own" ON public.zions_hpc_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "zhpc_update_own" ON public.zions_hpc_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "zhpc_delete_own" ON public.zions_hpc_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX idx_zhpc_user_date ON public.zions_hpc_logs(user_id, service_date DESC);
CREATE TRIGGER zhpc_set_updated_at BEFORE UPDATE ON public.zions_hpc_logs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Transportation logs
CREATE TABLE public.zions_transport_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  trip_date DATE NOT NULL,
  plate TEXT,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  odometer_start NUMERIC(10,1),
  odometer_end NUMERIC(10,1),
  miles NUMERIC(10,1),
  passengers JSONB NOT NULL DEFAULT '[]'::jsonb,
  driver_initials TEXT,
  signature_data TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.zions_transport_logs TO authenticated;
GRANT ALL ON public.zions_transport_logs TO service_role;
ALTER TABLE public.zions_transport_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ztl_select_own" ON public.zions_transport_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "ztl_insert_own" ON public.zions_transport_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "ztl_update_own" ON public.zions_transport_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "ztl_delete_own" ON public.zions_transport_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX idx_ztl_user_date ON public.zions_transport_logs(user_id, trip_date DESC);
CREATE TRIGGER ztl_set_updated_at BEFORE UPDATE ON public.zions_transport_logs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- MAR records (one per individual per month)
CREATE TABLE public.zions_mar_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_name TEXT NOT NULL,
  dob DATE,
  gender TEXT,
  diagnosis TEXT,
  allergies TEXT,
  physician_name TEXT,
  physician_phone TEXT,
  diet TEXT,
  dietary_instructions TEXT,
  month SMALLINT NOT NULL,
  year SMALLINT NOT NULL,
  vitals JSONB NOT NULL DEFAULT '{}'::jsonb,
  prn_entries JSONB NOT NULL DEFAULT '[]'::jsonb,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.zions_mar_records TO authenticated;
GRANT ALL ON public.zions_mar_records TO service_role;
ALTER TABLE public.zions_mar_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "zmr_select_own" ON public.zions_mar_records FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "zmr_insert_own" ON public.zions_mar_records FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "zmr_update_own" ON public.zions_mar_records FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "zmr_delete_own" ON public.zions_mar_records FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX idx_zmr_user_period ON public.zions_mar_records(user_id, year DESC, month DESC);
CREATE TRIGGER zmr_set_updated_at BEFORE UPDATE ON public.zions_mar_records FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- MAR medication entries (rows under a MAR record)
CREATE TABLE public.zions_mar_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  record_id UUID NOT NULL REFERENCES public.zions_mar_records(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  medication TEXT NOT NULL,
  time_of_day TEXT,
  purpose TEXT,
  side_effects TEXT,
  daily_initials JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.zions_mar_entries TO authenticated;
GRANT ALL ON public.zions_mar_entries TO service_role;
ALTER TABLE public.zions_mar_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "zme_select_own" ON public.zions_mar_entries FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "zme_insert_own" ON public.zions_mar_entries FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "zme_update_own" ON public.zions_mar_entries FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "zme_delete_own" ON public.zions_mar_entries FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX idx_zme_record ON public.zions_mar_entries(record_id);
CREATE TRIGGER zme_set_updated_at BEFORE UPDATE ON public.zions_mar_entries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
