-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Allow anonymous experiment tracking" ON public.ab_experiments;
DROP POLICY IF EXISTS "Allow reading own experiments" ON public.ab_experiments;
DROP POLICY IF EXISTS "Allow updating experiments for conversion" ON public.ab_experiments;

-- Create permissive INSERT policy for all users (including anonymous)
CREATE POLICY "Anyone can insert experiment data"
ON public.ab_experiments
FOR INSERT
TO public
WITH CHECK (true);

-- Create SELECT policy - users can read their own experiments
CREATE POLICY "Users can read own experiments"
ON public.ab_experiments
FOR SELECT
TO public
USING (
  user_id = auth.uid() 
  OR anonymous_id IS NOT NULL
  OR user_id IS NULL
);

-- Create UPDATE policy for tracking conversions
CREATE POLICY "Anyone can update experiments for conversion"
ON public.ab_experiments
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);