
-- OTS (Outcome Tracking System) Individual Records
-- Tracks PPCE status, employment, community engagement, and day services per individual
CREATE TABLE public.ots_individuals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_name TEXT NOT NULL,
  medicaid_id TEXT,
  county_board TEXT,
  date_of_birth TEXT,
  ehr_individual_id UUID REFERENCES public.ehr_individuals(id),
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ots_individuals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own OTS individuals" ON public.ots_individuals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own OTS individuals" ON public.ots_individuals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own OTS individuals" ON public.ots_individuals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own OTS individuals" ON public.ots_individuals FOR DELETE USING (auth.uid() = user_id);

-- OTS Reporting Periods (quarterly snapshots)
CREATE TABLE public.ots_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  individual_id UUID NOT NULL REFERENCES public.ots_individuals(id) ON DELETE CASCADE,
  reporting_period TEXT NOT NULL, -- e.g. "2026-Q1"
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- PPCE (Path to Community Employment) - core OTS field
  ppce_status TEXT NOT NULL DEFAULT 'not_assessed',
  -- Values: 'career_exploration', 'job_search', 'job_development', 'employed_integrated', 
  --         'employed_sheltered', 'self_employed', 'not_in_employment_services', 'not_assessed'
  
  -- Employment details
  is_employed BOOLEAN DEFAULT false,
  job_type TEXT, -- 'individual_competitive', 'group_supported', 'sheltered', 'self_employment', 'enclave'
  employer_name TEXT,
  avg_hours_per_week NUMERIC(5,1),
  avg_wage_per_hour NUMERIC(8,2),
  job_start_date DATE,
  job_coach_support BOOLEAN DEFAULT false,
  
  -- Community Engagement
  community_participation TEXT DEFAULT 'none',
  -- Values: 'regularly', 'sometimes', 'rarely', 'none'
  community_activities TEXT[], -- array of activity types
  volunteer_hours NUMERIC(5,1) DEFAULT 0,
  
  -- Day Services
  day_service_type TEXT, -- 'adult_day', 'vocational_habilitation', 'community_based', 'none'
  day_service_provider TEXT,
  day_service_hours_per_week NUMERIC(5,1),
  
  -- Transportation
  transportation_type TEXT, -- 'independent', 'public_transit', 'agency_provided', 'family', 'other'
  transportation_barrier BOOLEAN DEFAULT false,
  
  -- Notes and status
  notes TEXT,
  submission_status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'ready', 'submitted'
  submitted_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ots_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own OTS reports" ON public.ots_reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own OTS reports" ON public.ots_reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own OTS reports" ON public.ots_reports FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own OTS reports" ON public.ots_reports FOR DELETE USING (auth.uid() = user_id);

-- Triggers for updated_at
CREATE TRIGGER update_ots_individuals_updated_at BEFORE UPDATE ON public.ots_individuals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_ots_reports_updated_at BEFORE UPDATE ON public.ots_reports FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
