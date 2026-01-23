-- Add explicit authentication check to sensitive tables for defense in depth
-- These tables already have user_id checks, but adding explicit auth check prevents any edge cases

-- For staff_members: Drop and recreate SELECT policy with explicit auth check
DROP POLICY IF EXISTS "Users can view their own staff" ON public.staff_members;
CREATE POLICY "Users can view their own staff" 
ON public.staff_members 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- For accountability_partners: Drop and recreate SELECT policy with explicit auth check  
DROP POLICY IF EXISTS "Users can view their own partners" ON public.accountability_partners;
CREATE POLICY "Users can view their own partners" 
ON public.accountability_partners 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- For iwill_commitments: Drop and recreate SELECT policy with explicit auth check
DROP POLICY IF EXISTS "Users can view their own commitments" ON public.iwill_commitments;
CREATE POLICY "Users can view their own commitments" 
ON public.iwill_commitments 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);