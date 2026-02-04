-- ODH Home Health Licensure Tracking
CREATE TABLE public.odh_licenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  license_type TEXT NOT NULL, -- 'HEA-0411' (Home Health Agency), 'HEA-0412' (Home Care), etc.
  license_number TEXT,
  business_name TEXT NOT NULL,
  license_status TEXT DEFAULT 'pending', -- pending, active, expired, suspended, revoked
  issue_date DATE,
  expiration_date DATE,
  renewal_due_date DATE,
  application_date DATE,
  last_inspection_date DATE,
  next_inspection_due DATE,
  odh_portal_url TEXT,
  document_path TEXT, -- storage bucket path
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- MCO Credentialing Status Tracker
CREATE TABLE public.mco_credentialing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  mco_name TEXT NOT NULL, -- Buckeye, CareSource, Molina, UHC, Aetna, AmeriHealth
  mco_provider_id TEXT,
  npi TEXT,
  application_status TEXT DEFAULT 'not_started', -- not_started, in_progress, pending_review, approved, denied, expired
  application_date DATE,
  approval_date DATE,
  expiration_date DATE,
  recredential_due_date DATE,
  contract_effective_date DATE,
  contract_termination_date DATE,
  caqh_id TEXT,
  caqh_attested_date DATE,
  portal_username TEXT,
  portal_url TEXT,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  required_documents JSONB DEFAULT '[]'::jsonb,
  submitted_documents JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ODJFS Compliance Events/Deadlines
CREATE TABLE public.odjfs_compliance_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL, -- reporting_deadline, renewal, audit, training, certification
  event_name TEXT NOT NULL,
  description TEXT,
  agency_source TEXT NOT NULL, -- ODJFS, ODH, ODM, DODD
  due_date DATE NOT NULL,
  completed_date DATE,
  status TEXT DEFAULT 'upcoming', -- upcoming, in_progress, completed, overdue, waived
  recurrence_pattern TEXT, -- annually, quarterly, monthly, one_time
  reminder_days INTEGER[] DEFAULT ARRAY[30, 14, 7, 1],
  last_reminder_sent TIMESTAMP WITH TIME ZONE,
  related_url TEXT,
  document_path TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- ODM Billing Claims Enhancement (add home health specific fields)
ALTER TABLE public.billing_claims 
  ADD COLUMN IF NOT EXISTS taxonomy_code TEXT,
  ADD COLUMN IF NOT EXISTS authorization_number TEXT,
  ADD COLUMN IF NOT EXISTS prior_auth_required BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS referring_provider_npi TEXT,
  ADD COLUMN IF NOT EXISTS place_of_service TEXT DEFAULT '12', -- 12 = Home
  ADD COLUMN IF NOT EXISTS diagnosis_codes TEXT[],
  ADD COLUMN IF NOT EXISTS edi_file_path TEXT,
  ADD COLUMN IF NOT EXISTS remittance_file_path TEXT,
  ADD COLUMN IF NOT EXISTS submitted_via TEXT; -- portal, clearinghouse, edi

-- Enable RLS
ALTER TABLE public.odh_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mco_credentialing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.odjfs_compliance_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ODH Licenses
CREATE POLICY "Users can view their own licenses" ON public.odh_licenses
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own licenses" ON public.odh_licenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own licenses" ON public.odh_licenses
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own licenses" ON public.odh_licenses
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for MCO Credentialing
CREATE POLICY "Users can view their own credentialing" ON public.mco_credentialing
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own credentialing" ON public.mco_credentialing
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own credentialing" ON public.mco_credentialing
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own credentialing" ON public.mco_credentialing
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for ODJFS Compliance Events
CREATE POLICY "Users can view their own compliance events" ON public.odjfs_compliance_events
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own compliance events" ON public.odjfs_compliance_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own compliance events" ON public.odjfs_compliance_events
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own compliance events" ON public.odjfs_compliance_events
  FOR DELETE USING (auth.uid() = user_id);

-- Updated at triggers
CREATE TRIGGER update_odh_licenses_updated_at
  BEFORE UPDATE ON public.odh_licenses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_mco_credentialing_updated_at
  BEFORE UPDATE ON public.mco_credentialing
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_odjfs_compliance_events_updated_at
  BEFORE UPDATE ON public.odjfs_compliance_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_odh_licenses_user_expiration ON public.odh_licenses(user_id, expiration_date);
CREATE INDEX idx_mco_credentialing_user_status ON public.mco_credentialing(user_id, application_status);
CREATE INDEX idx_odjfs_compliance_user_due ON public.odjfs_compliance_events(user_id, due_date, status);