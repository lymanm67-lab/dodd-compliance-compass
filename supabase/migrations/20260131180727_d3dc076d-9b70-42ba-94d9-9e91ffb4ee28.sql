-- Create table for storing operations readiness assessment results
CREATE TABLE public.operations_assessment_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  score INTEGER NOT NULL,
  grade VARCHAR(2) NOT NULL,
  grade_label VARCHAR(50) NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.operations_assessment_results ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own assessment results"
  ON public.operations_assessment_results
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own assessment results"
  ON public.operations_assessment_results
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own assessment results"
  ON public.operations_assessment_results
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Create unique constraint so each user has one result (can be updated)
CREATE UNIQUE INDEX idx_operations_assessment_user ON public.operations_assessment_results(user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_operations_assessment_updated_at
  BEFORE UPDATE ON public.operations_assessment_results
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();