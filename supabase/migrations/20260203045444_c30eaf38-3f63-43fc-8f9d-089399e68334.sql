-- Fix 1: Harden leads table RLS policies
-- Drop ALL existing policies on leads first
DROP POLICY IF EXISTS "Allow public insert for leads" ON public.leads;
DROP POLICY IF EXISTS "Allow public read for leads" ON public.leads;
DROP POLICY IF EXISTS "Public can insert leads" ON public.leads;
DROP POLICY IF EXISTS "Public can submit leads" ON public.leads;
DROP POLICY IF EXISTS "Anyone can submit leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can view all leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can update leads" ON public.leads;
DROP POLICY IF EXISTS "Admins can delete leads" ON public.leads;

-- Create secure policies for leads table
CREATE POLICY "Public can submit leads"
  ON public.leads
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all leads"
  ON public.leads
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update leads"
  ON public.leads
  FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete leads"
  ON public.leads
  FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Fix 2: Harden lead_behavior_segments table RLS policies
DROP POLICY IF EXISTS "Allow service role full access" ON public.lead_behavior_segments;
DROP POLICY IF EXISTS "Allow public read for lead_behavior_segments" ON public.lead_behavior_segments;
DROP POLICY IF EXISTS "Allow public insert for lead_behavior_segments" ON public.lead_behavior_segments;
DROP POLICY IF EXISTS "Admins can manage lead_behavior_segments" ON public.lead_behavior_segments;

-- Create admin-only policy
CREATE POLICY "Admins can manage lead_behavior_segments"
  ON public.lead_behavior_segments
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));