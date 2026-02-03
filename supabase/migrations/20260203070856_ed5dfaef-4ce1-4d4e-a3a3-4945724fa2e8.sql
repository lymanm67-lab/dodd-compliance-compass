-- Fix security: Restrict SELECT access on leads table to admins only
-- Drop any existing permissive SELECT policies
DROP POLICY IF EXISTS "Admins can view all leads" ON public.leads;
DROP POLICY IF EXISTS "Anyone can view leads" ON public.leads;
DROP POLICY IF EXISTS "Public can view leads" ON public.leads;

-- Create admin-only SELECT policy for leads
CREATE POLICY "Only admins can view leads"
ON public.leads
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Fix security: Restrict SELECT access on faq_submissions to admins only
DROP POLICY IF EXISTS "Admins can view all submissions" ON public.faq_submissions;
DROP POLICY IF EXISTS "Anyone can view faq_submissions" ON public.faq_submissions;
DROP POLICY IF EXISTS "Public can view faq_submissions" ON public.faq_submissions;

-- Create admin-only SELECT policy for faq_submissions
CREATE POLICY "Only admins can view faq_submissions"
ON public.faq_submissions
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Fix security: Restrict SELECT access on webinar_registrations to admins only
DROP POLICY IF EXISTS "Admins can view all registrations" ON public.webinar_registrations;
DROP POLICY IF EXISTS "Anyone can view webinar_registrations" ON public.webinar_registrations;
DROP POLICY IF EXISTS "Public can view webinar_registrations" ON public.webinar_registrations;

-- Create admin-only SELECT policy for webinar_registrations
CREATE POLICY "Only admins can view webinar_registrations"
ON public.webinar_registrations
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));