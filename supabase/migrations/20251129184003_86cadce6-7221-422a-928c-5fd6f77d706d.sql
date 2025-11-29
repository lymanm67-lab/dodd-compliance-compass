-- Create a table for storing snapshot results
CREATE TABLE public.snapshot_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  results JSONB NOT NULL DEFAULT '{}'::jsonb,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  qualifying_answers JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.snapshot_results ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view their own results
CREATE POLICY "Users can view their own snapshot results"
ON public.snapshot_results
FOR SELECT
USING (auth.uid() = user_id OR email = (SELECT email FROM auth.users WHERE id = auth.uid()));

-- Allow authenticated users to insert their own results
CREATE POLICY "Users can insert their own snapshot results"
ON public.snapshot_results
FOR INSERT
WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

-- Allow anonymous inserts (for users who complete snapshot before signing up)
CREATE POLICY "Allow anonymous snapshot submissions"
ON public.snapshot_results
FOR INSERT
WITH CHECK (true);

-- Create index for faster lookups
CREATE INDEX idx_snapshot_results_user_id ON public.snapshot_results(user_id);
CREATE INDEX idx_snapshot_results_email ON public.snapshot_results(email);