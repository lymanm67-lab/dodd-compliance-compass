
-- Add video_url and provider_job_id columns to video_requests
ALTER TABLE public.video_requests 
  ADD COLUMN IF NOT EXISTS video_url text,
  ADD COLUMN IF NOT EXISTS provider_job_id text;
