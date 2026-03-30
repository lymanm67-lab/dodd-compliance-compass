
-- Allow clients to update their own enrollment (for auto-linking client_user_id)
CREATE POLICY "Client auto-links enrollment" ON public.coaching_enrollments
  FOR UPDATE TO authenticated USING (client_email = (SELECT email FROM auth.users WHERE id = auth.uid()))
  WITH CHECK (client_email = (SELECT email FROM auth.users WHERE id = auth.uid()));
