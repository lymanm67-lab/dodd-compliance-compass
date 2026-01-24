-- Fix ASSESSMENT_RESULTS: Drop existing policies first with correct names
DROP POLICY IF EXISTS "Users can view their own assessment results" ON public.assessment_results;
DROP POLICY IF EXISTS "Admins can view all assessment results" ON public.assessment_results;
DROP POLICY IF EXISTS "Users can view own results" ON public.assessment_results;

CREATE POLICY "Authenticated users can view own assessment results"
ON public.assessment_results
FOR SELECT
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

CREATE POLICY "Admins can view all assessment results"
ON public.assessment_results
FOR SELECT
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));