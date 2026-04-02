
-- Create coaching-handouts storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('coaching-handouts', 'coaching-handouts', false);

-- Admin full access
CREATE POLICY "Admins manage coaching handouts"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'coaching-handouts' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'coaching-handouts' AND public.has_role(auth.uid(), 'admin'));

-- Enrolled users can read handouts
CREATE POLICY "Enrolled users can read coaching handouts"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'coaching-handouts'
  AND EXISTS (
    SELECT 1 FROM public.coaching_enrollments
    WHERE client_user_id = auth.uid()
    AND status IN ('active', 'completed')
  )
);
