-- Create function for updating timestamps if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create youth outcomes table
CREATE TABLE public.youth_outcomes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  referral_id UUID REFERENCES public.youth_referrals(id) ON DELETE CASCADE,
  youth_name TEXT NOT NULL,
  placement_date DATE,
  program TEXT NOT NULL,
  county TEXT NOT NULL,
  
  -- Housing stability metrics
  housing_status TEXT DEFAULT 'stable',
  housing_type TEXT,
  months_stable INTEGER DEFAULT 0,
  housing_notes TEXT,
  
  -- Employment metrics
  employment_status TEXT DEFAULT 'unemployed',
  employer_name TEXT,
  hourly_wage DECIMAL(10,2),
  hours_per_week INTEGER,
  employment_start_date DATE,
  employment_notes TEXT,
  
  -- Education metrics
  education_status TEXT DEFAULT 'not_enrolled',
  school_name TEXT,
  expected_completion DATE,
  education_notes TEXT,
  
  -- Life skills metrics
  has_bank_account BOOLEAN DEFAULT false,
  has_id_documents BOOLEAN DEFAULT false,
  has_health_insurance BOOLEAN DEFAULT false,
  has_primary_care BOOLEAN DEFAULT false,
  life_skills_notes TEXT,
  
  -- Support system
  has_mentor BOOLEAN DEFAULT false,
  mentor_contact TEXT,
  support_network_rating INTEGER,
  
  -- Overall assessment
  overall_progress TEXT DEFAULT 'on_track',
  case_notes TEXT,
  next_review_date DATE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.youth_outcomes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own youth outcomes"
  ON public.youth_outcomes
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own youth outcomes"
  ON public.youth_outcomes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own youth outcomes"
  ON public.youth_outcomes
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own youth outcomes"
  ON public.youth_outcomes
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_youth_outcomes_updated_at
  BEFORE UPDATE ON public.youth_outcomes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();