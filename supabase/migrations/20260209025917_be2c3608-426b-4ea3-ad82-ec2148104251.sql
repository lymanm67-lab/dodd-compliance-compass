
-- Table to store salary market data from AI scans and user submissions
CREATE TABLE public.salary_market_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_type TEXT NOT NULL,
  role_title TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT 'Ohio',
  county TEXT,
  
  -- Salary data
  hourly_low NUMERIC(8,2),
  hourly_median NUMERIC(8,2),
  hourly_high NUMERIC(8,2),
  annual_low NUMERIC(10,2),
  annual_median NUMERIC(10,2),
  annual_high NUMERIC(10,2),
  
  -- Source metadata
  source TEXT NOT NULL DEFAULT 'ai_scan', -- ai_scan, user_submission, bls, indeed, glassdoor
  source_details TEXT, -- raw source info or citation
  confidence_score NUMERIC(3,2), -- 0.00 to 1.00
  
  -- Role details
  experience_level TEXT, -- entry, mid, senior
  education_requirement TEXT,
  certifications TEXT[],
  skills TEXT[],
  
  -- Freshness
  data_date DATE DEFAULT CURRENT_DATE,
  scanned_at TIMESTAMPTZ DEFAULT now(),
  submitted_by UUID REFERENCES auth.users(id),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.salary_market_data ENABLE ROW LEVEL SECURITY;

-- Everyone can read salary data (it's benchmark data)
CREATE POLICY "Anyone can read salary data"
  ON public.salary_market_data FOR SELECT
  USING (true);

-- Authenticated users can submit their own data
CREATE POLICY "Users can submit salary data"
  ON public.salary_market_data FOR INSERT
  WITH CHECK (auth.uid() = submitted_by OR submitted_by IS NULL);

-- Only submitter can update their own submissions
CREATE POLICY "Users can update own submissions"
  ON public.salary_market_data FOR UPDATE
  USING (auth.uid() = submitted_by);

-- Create indexes
CREATE INDEX idx_salary_market_provider ON public.salary_market_data(provider_type);
CREATE INDEX idx_salary_market_role ON public.salary_market_data(role_title);
CREATE INDEX idx_salary_market_source ON public.salary_market_data(source);
CREATE INDEX idx_salary_market_date ON public.salary_market_data(data_date DESC);

-- Trigger for updated_at
CREATE TRIGGER update_salary_market_data_updated_at
  BEFORE UPDATE ON public.salary_market_data
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
