-- EVV (Electronic Visit Verification) Tables
CREATE TABLE public.evv_clients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  medicaid_id TEXT,
  date_of_birth DATE,
  address TEXT,
  city TEXT,
  state TEXT DEFAULT 'OH',
  zip_code TEXT,
  phone TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  service_coordinator TEXT,
  notes TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.evv_caregivers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  employee_id TEXT,
  email TEXT,
  phone TEXT,
  hire_date DATE,
  certifications TEXT[],
  hourly_rate DECIMAL(10,2),
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.evv_visits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_id UUID REFERENCES public.evv_clients(id) ON DELETE CASCADE,
  caregiver_id UUID REFERENCES public.evv_caregivers(id) ON DELETE SET NULL,
  service_type TEXT NOT NULL,
  scheduled_start TIMESTAMP WITH TIME ZONE,
  scheduled_end TIMESTAMP WITH TIME ZONE,
  actual_clock_in TIMESTAMP WITH TIME ZONE,
  actual_clock_out TIMESTAMP WITH TIME ZONE,
  clock_in_latitude DECIMAL(10,8),
  clock_in_longitude DECIMAL(11,8),
  clock_out_latitude DECIMAL(10,8),
  clock_out_longitude DECIMAL(11,8),
  clock_in_method TEXT DEFAULT 'gps',
  clock_out_method TEXT DEFAULT 'gps',
  visit_notes TEXT,
  tasks_completed TEXT[],
  status TEXT DEFAULT 'scheduled',
  verification_status TEXT DEFAULT 'pending',
  billing_status TEXT DEFAULT 'unbilled',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Billing Tables
CREATE TABLE public.billing_claims (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_id UUID REFERENCES public.evv_clients(id) ON DELETE SET NULL,
  claim_number TEXT UNIQUE,
  service_date_start DATE NOT NULL,
  service_date_end DATE NOT NULL,
  service_code TEXT NOT NULL,
  service_description TEXT,
  units DECIMAL(10,2) NOT NULL,
  unit_rate DECIMAL(10,2) NOT NULL,
  billed_amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  adjustment_amount DECIMAL(10,2) DEFAULT 0,
  mco_name TEXT,
  payer_type TEXT DEFAULT 'medicaid',
  submission_date DATE,
  payment_date DATE,
  denial_reason TEXT,
  denial_code TEXT,
  status TEXT DEFAULT 'draft',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.billing_mco_contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  mco_name TEXT NOT NULL,
  contract_number TEXT,
  effective_date DATE,
  termination_date DATE,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  portal_url TEXT,
  provider_id TEXT,
  npi TEXT,
  rates JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.billing_remittances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  remittance_number TEXT,
  payer_name TEXT NOT NULL,
  payment_date DATE NOT NULL,
  payment_amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT,
  check_number TEXT,
  eft_trace_number TEXT,
  claims_paid INTEGER DEFAULT 0,
  claims_denied INTEGER DEFAULT 0,
  claims_adjusted INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- EHR/Documentation Tables
CREATE TABLE public.ehr_individuals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  evv_client_id UUID REFERENCES public.evv_clients(id) ON DELETE SET NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  preferred_name TEXT,
  date_of_birth DATE,
  gender TEXT,
  ssn_last_four TEXT,
  medicaid_id TEXT,
  medicare_id TEXT,
  diagnosis_codes TEXT[],
  allergies TEXT[],
  medications JSONB DEFAULT '[]',
  primary_physician TEXT,
  physician_phone TEXT,
  guardian_name TEXT,
  guardian_phone TEXT,
  guardian_relationship TEXT,
  communication_preferences TEXT,
  mobility_status TEXT,
  dietary_requirements TEXT,
  behavioral_considerations TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.ehr_care_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_id UUID REFERENCES public.ehr_individuals(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  effective_date DATE NOT NULL,
  review_date DATE,
  goals JSONB DEFAULT '[]',
  objectives JSONB DEFAULT '[]',
  interventions JSONB DEFAULT '[]',
  responsible_parties JSONB DEFAULT '[]',
  frequency TEXT,
  status TEXT DEFAULT 'active',
  approved_by TEXT,
  approved_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.ehr_progress_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_id UUID REFERENCES public.ehr_individuals(id) ON DELETE CASCADE,
  care_plan_id UUID REFERENCES public.ehr_care_plans(id) ON DELETE SET NULL,
  visit_id UUID REFERENCES public.evv_visits(id) ON DELETE SET NULL,
  note_date DATE NOT NULL,
  note_time TIME,
  note_type TEXT DEFAULT 'progress',
  author_name TEXT NOT NULL,
  author_credentials TEXT,
  subjective TEXT,
  objective TEXT,
  assessment TEXT,
  plan TEXT,
  goals_addressed TEXT[],
  interventions_used TEXT[],
  individual_response TEXT,
  next_steps TEXT,
  signature TEXT,
  signature_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.ehr_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_id UUID REFERENCES public.ehr_individuals(id) ON DELETE CASCADE,
  assessment_type TEXT NOT NULL,
  assessment_name TEXT NOT NULL,
  assessment_date DATE NOT NULL,
  assessor_name TEXT NOT NULL,
  assessor_credentials TEXT,
  scores JSONB DEFAULT '{}',
  findings TEXT,
  recommendations TEXT,
  next_assessment_date DATE,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.evv_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evv_caregivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evv_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_mco_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_remittances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ehr_individuals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ehr_care_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ehr_progress_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ehr_assessments ENABLE ROW LEVEL SECURITY;

-- EVV Clients Policies
CREATE POLICY "Users can view their own EVV clients" ON public.evv_clients FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own EVV clients" ON public.evv_clients FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own EVV clients" ON public.evv_clients FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own EVV clients" ON public.evv_clients FOR DELETE USING (auth.uid() = user_id);

-- EVV Caregivers Policies
CREATE POLICY "Users can view their own EVV caregivers" ON public.evv_caregivers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own EVV caregivers" ON public.evv_caregivers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own EVV caregivers" ON public.evv_caregivers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own EVV caregivers" ON public.evv_caregivers FOR DELETE USING (auth.uid() = user_id);

-- EVV Visits Policies
CREATE POLICY "Users can view their own EVV visits" ON public.evv_visits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own EVV visits" ON public.evv_visits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own EVV visits" ON public.evv_visits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own EVV visits" ON public.evv_visits FOR DELETE USING (auth.uid() = user_id);

-- Billing Claims Policies
CREATE POLICY "Users can view their own billing claims" ON public.billing_claims FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own billing claims" ON public.billing_claims FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own billing claims" ON public.billing_claims FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own billing claims" ON public.billing_claims FOR DELETE USING (auth.uid() = user_id);

-- Billing MCO Contracts Policies
CREATE POLICY "Users can view their own MCO contracts" ON public.billing_mco_contracts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own MCO contracts" ON public.billing_mco_contracts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own MCO contracts" ON public.billing_mco_contracts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own MCO contracts" ON public.billing_mco_contracts FOR DELETE USING (auth.uid() = user_id);

-- Billing Remittances Policies
CREATE POLICY "Users can view their own remittances" ON public.billing_remittances FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own remittances" ON public.billing_remittances FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own remittances" ON public.billing_remittances FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own remittances" ON public.billing_remittances FOR DELETE USING (auth.uid() = user_id);

-- EHR Individuals Policies
CREATE POLICY "Users can view their own EHR individuals" ON public.ehr_individuals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own EHR individuals" ON public.ehr_individuals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own EHR individuals" ON public.ehr_individuals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own EHR individuals" ON public.ehr_individuals FOR DELETE USING (auth.uid() = user_id);

-- EHR Care Plans Policies
CREATE POLICY "Users can view their own care plans" ON public.ehr_care_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own care plans" ON public.ehr_care_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own care plans" ON public.ehr_care_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own care plans" ON public.ehr_care_plans FOR DELETE USING (auth.uid() = user_id);

-- EHR Progress Notes Policies
CREATE POLICY "Users can view their own progress notes" ON public.ehr_progress_notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own progress notes" ON public.ehr_progress_notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own progress notes" ON public.ehr_progress_notes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own progress notes" ON public.ehr_progress_notes FOR DELETE USING (auth.uid() = user_id);

-- EHR Assessments Policies
CREATE POLICY "Users can view their own assessments" ON public.ehr_assessments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own assessments" ON public.ehr_assessments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own assessments" ON public.ehr_assessments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own assessments" ON public.ehr_assessments FOR DELETE USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_evv_visits_client ON public.evv_visits(client_id);
CREATE INDEX idx_evv_visits_caregiver ON public.evv_visits(caregiver_id);
CREATE INDEX idx_evv_visits_status ON public.evv_visits(status);
CREATE INDEX idx_billing_claims_status ON public.billing_claims(status);
CREATE INDEX idx_billing_claims_client ON public.billing_claims(client_id);
CREATE INDEX idx_ehr_care_plans_individual ON public.ehr_care_plans(individual_id);
CREATE INDEX idx_ehr_progress_notes_individual ON public.ehr_progress_notes(individual_id);
CREATE INDEX idx_ehr_assessments_individual ON public.ehr_assessments(individual_id);

-- Triggers for updated_at
CREATE TRIGGER update_evv_clients_updated_at BEFORE UPDATE ON public.evv_clients FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_evv_caregivers_updated_at BEFORE UPDATE ON public.evv_caregivers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_evv_visits_updated_at BEFORE UPDATE ON public.evv_visits FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_billing_claims_updated_at BEFORE UPDATE ON public.billing_claims FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_billing_mco_contracts_updated_at BEFORE UPDATE ON public.billing_mco_contracts FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_billing_remittances_updated_at BEFORE UPDATE ON public.billing_remittances FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_ehr_individuals_updated_at BEFORE UPDATE ON public.ehr_individuals FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_ehr_care_plans_updated_at BEFORE UPDATE ON public.ehr_care_plans FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER update_ehr_progress_notes_updated_at BEFORE UPDATE ON public.ehr_progress_notes FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();