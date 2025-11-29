-- Create table for consultation analytics
CREATE TABLE public.consultation_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  primary_need TEXT,
  budget_range TEXT,
  timeline TEXT,
  worked_with_consultant TEXT,
  state TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.consultation_analytics ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts for tracking (no user auth required)
CREATE POLICY "Allow anonymous inserts" 
ON public.consultation_analytics 
FOR INSERT 
WITH CHECK (true);

-- Only admins can read analytics
CREATE POLICY "Admins can read analytics" 
ON public.consultation_analytics 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));