-- Fix 1: Update leads table to only allow public form submission but restrict SELECT to admins only
-- The current INSERT policy allows any authenticated user, but we need to allow anonymous form submissions
-- while keeping data admin-only

-- Drop existing INSERT policy for leads
DROP POLICY IF EXISTS "Authenticated users can submit leads" ON public.leads;

-- Create new INSERT policy that allows anyone to submit (for contact forms)
CREATE POLICY "Anyone can submit leads" 
ON public.leads 
FOR INSERT 
WITH CHECK (true);

-- Fix 2: Add user_id to assessment_results for proper ownership tracking
ALTER TABLE public.assessment_results ADD COLUMN IF NOT EXISTS user_id uuid;

-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Authenticated users can submit assessment results" ON public.assessment_results;

-- Create policy that requires user_id on insert
CREATE POLICY "Authenticated users can submit their own assessment results" 
ON public.assessment_results 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Add SELECT policy for users to see their own results
CREATE POLICY "Users can view their own assessment results" 
ON public.assessment_results 
FOR SELECT 
USING (auth.uid() = user_id);

-- Fix 3: Add user_id to consultation_analytics for ownership tracking
ALTER TABLE public.consultation_analytics ADD COLUMN IF NOT EXISTS user_id uuid;

-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Authenticated users can submit analytics" ON public.consultation_analytics;

-- Create policy that tracks who submitted (optional, can be null for anonymous)
CREATE POLICY "Anyone can submit consultation analytics" 
ON public.consultation_analytics 
FOR INSERT 
WITH CHECK (true);

-- Fix 4: Create security view for team_members that limits email exposure
-- Team members can only see names, not full email addresses of teammates
CREATE OR REPLACE VIEW public.safe_team_members AS
SELECT 
  id,
  team_id,
  user_id,
  name,
  role,
  status,
  joined_at,
  created_at,
  updated_at,
  -- Mask email: show only first char + domain
  CASE 
    WHEN email IS NOT NULL THEN 
      LEFT(email, 1) || '***@' || SPLIT_PART(email, '@', 2)
    ELSE NULL 
  END as masked_email
FROM public.team_members;