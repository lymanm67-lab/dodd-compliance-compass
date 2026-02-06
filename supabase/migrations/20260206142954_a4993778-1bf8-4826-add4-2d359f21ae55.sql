-- Fix A/B experiments: replace overly permissive INSERT/UPDATE policies
-- Drop existing permissive policies
DROP POLICY IF EXISTS "Anyone can insert experiment data" ON public.ab_experiments;
DROP POLICY IF EXISTS "Anyone can update experiments for conversion" ON public.ab_experiments;

-- Create restricted INSERT policy: authenticated users must match user_id, or anonymous must have valid anonymous_id
CREATE POLICY "Users can insert own experiments"
ON public.ab_experiments FOR INSERT
WITH CHECK (
  (auth.uid() IS NOT NULL AND user_id = auth.uid())
  OR (auth.uid() IS NULL AND user_id IS NULL AND anonymous_id IS NOT NULL AND length(anonymous_id) > 10)
);

-- Create restricted UPDATE policy: users can only update their own records
CREATE POLICY "Users can update own experiments"
ON public.ab_experiments FOR UPDATE
USING (
  (auth.uid() IS NOT NULL AND user_id = auth.uid())
  OR (auth.uid() IS NULL AND user_id IS NULL AND anonymous_id IS NOT NULL AND length(anonymous_id) > 10)
)
WITH CHECK (
  (auth.uid() IS NOT NULL AND user_id = auth.uid())
  OR (auth.uid() IS NULL AND user_id IS NULL AND anonymous_id IS NOT NULL AND length(anonymous_id) > 10)
);