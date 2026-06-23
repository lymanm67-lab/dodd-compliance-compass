UPDATE public.webinar_sessions s
SET scheduled_at = (date_trunc('day', s.scheduled_at AT TIME ZONE 'America/New_York') + interval '11 hours') AT TIME ZONE 'America/New_York'
WHERE s.series_id IN (SELECT id FROM public.webinar_series WHERE slug = 'funded-and-ready');