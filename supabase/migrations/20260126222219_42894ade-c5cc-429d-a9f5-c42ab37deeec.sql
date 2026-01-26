-- Create A/B test experiments table
CREATE TABLE public.ab_experiments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  experiment_name TEXT NOT NULL,
  variant TEXT NOT NULL,
  user_id UUID,
  anonymous_id TEXT,
  converted BOOLEAN DEFAULT false,
  conversion_type TEXT,
  converted_at TIMESTAMP WITH TIME ZONE,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX idx_ab_experiments_experiment_name ON public.ab_experiments(experiment_name);
CREATE INDEX idx_ab_experiments_anonymous_id ON public.ab_experiments(anonymous_id);
CREATE INDEX idx_ab_experiments_user_id ON public.ab_experiments(user_id);

-- Enable RLS
ALTER TABLE public.ab_experiments ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts for tracking (before signup)
CREATE POLICY "Allow anonymous experiment tracking" 
ON public.ab_experiments 
FOR INSERT 
WITH CHECK (true);

-- Allow reads for analytics (admin only via service role)
CREATE POLICY "Allow reading own experiments" 
ON public.ab_experiments 
FOR SELECT 
USING (
  user_id = auth.uid() OR 
  anonymous_id = current_setting('request.headers', true)::json->>'x-anonymous-id'
);

-- Allow updates for conversion tracking
CREATE POLICY "Allow updating experiments for conversion" 
ON public.ab_experiments 
FOR UPDATE 
USING (
  user_id = auth.uid() OR 
  anonymous_id IS NOT NULL
);

-- Trigger for updated_at
CREATE TRIGGER update_ab_experiments_updated_at
BEFORE UPDATE ON public.ab_experiments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();