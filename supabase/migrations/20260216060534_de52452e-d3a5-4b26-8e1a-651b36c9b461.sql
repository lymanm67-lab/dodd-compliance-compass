ALTER TABLE public.content_drafts ADD COLUMN scheduled_for timestamp with time zone DEFAULT NULL;
ALTER TABLE public.content_drafts ADD COLUMN internal_links jsonb DEFAULT NULL;