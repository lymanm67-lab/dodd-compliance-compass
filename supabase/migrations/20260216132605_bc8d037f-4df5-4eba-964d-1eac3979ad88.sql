
-- Add parent_request_id for versioning chain
ALTER TABLE public.video_requests ADD COLUMN IF NOT EXISTS parent_request_id UUID REFERENCES public.video_requests(id);

-- Create index for version chain lookups
CREATE INDEX IF NOT EXISTS idx_video_requests_parent ON public.video_requests(parent_request_id);
