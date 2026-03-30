
-- Add zoom_meeting_url to coaching_session_notes for storing per-session Zoom links
ALTER TABLE public.coaching_session_notes ADD COLUMN IF NOT EXISTS zoom_meeting_url text;

-- Add page_share_code to coaching_session_notes for live walkthrough
ALTER TABLE public.coaching_session_notes ADD COLUMN IF NOT EXISTS page_share_code text;
