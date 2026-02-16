
-- Make video-assets bucket private
UPDATE storage.buckets SET public = false WHERE id = 'video-assets';

-- Drop the overly permissive public read policy
DROP POLICY IF EXISTS "Public can view video assets" ON storage.objects;

-- Add authenticated user read policy (user can read their own files)
CREATE POLICY "Users can view own video assets"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'video-assets' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins can view all video assets
CREATE POLICY "Admins can view all video assets"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'video-assets' AND
  public.has_role(auth.uid(), 'admin')
);
