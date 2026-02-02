-- Clean up conflicting RLS policies on leads table
-- Keep SELECT admin-only but allow public INSERT for lead capture forms (with validation)
-- Edge functions use service role for inserts, but public forms need public INSERT

-- First, drop ALL existing policies on leads table to start fresh
DROP POLICY IF EXISTS "Public lead submission" ON public.leads;
DROP POLICY IF EXISTS "Admins can view leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can insert leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can update leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can delete leads" ON public.leads;

-- Re-create clean policies:
-- 1. SELECT: Admin only (protect lead contact info)
CREATE POLICY "Admin read access to leads"
ON public.leads FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2. INSERT: Public with strict validation (needed for contact forms)
-- Edge functions can bypass RLS with service role, but this allows direct form submissions
CREATE POLICY "Public lead capture with validation"
ON public.leads FOR INSERT
WITH CHECK (
  email IS NOT NULL 
  AND first_name IS NOT NULL 
  AND last_name IS NOT NULL 
  AND agency_name IS NOT NULL 
  AND length(trim(email)) > 5 
  AND email LIKE '%@%.%'
  AND length(first_name) <= 100
  AND length(last_name) <= 100
  AND length(agency_name) <= 200
);

-- 3. UPDATE: Admin only
CREATE POLICY "Admin update access to leads"
ON public.leads FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. DELETE: Admin only
CREATE POLICY "Admin delete access to leads"
ON public.leads FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Review staff_members table - ensure proper team boundary protection
-- Check if team sharing exposes staff data inappropriately
-- The existing RLS on staff_members uses user_id which is correct
-- Adding explicit policy comment for documentation
COMMENT ON TABLE public.staff_members IS 'Employee records - RLS restricts access to record owner only via user_id. Team sharing does not expose staff data across users.';