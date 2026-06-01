-- Fix: Public Bucket Allows Listing (SUPA_public_bucket_allows_listing)
-- Drop the broad SELECT policies on `email-assets` and `client-docs` storage buckets.
-- Both buckets remain `public = true`, so direct public CDN URLs
-- (/storage/v1/object/public/<bucket>/<path>) continue to work — they bypass RLS.
-- Removing these policies blocks the `list()` API endpoint that lets clients enumerate
-- every file in the bucket.

DROP POLICY IF EXISTS "email-assets read individual files" ON storage.objects;
DROP POLICY IF EXISTS "Public read client-docs" ON storage.objects;
