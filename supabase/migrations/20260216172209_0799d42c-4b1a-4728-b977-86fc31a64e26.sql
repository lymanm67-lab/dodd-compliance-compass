
-- Block direct anonymous inserts on blog_subscribers and webinar_registrations
-- Only service_role (edge functions) can insert now

DROP POLICY IF EXISTS "Anyone can subscribe" ON public.blog_subscribers;

CREATE POLICY "Only service role can insert subscribers"
ON public.blog_subscribers
FOR INSERT
WITH CHECK (false);

DROP POLICY IF EXISTS "Validated webinar registrations" ON public.webinar_registrations;

CREATE POLICY "Only service role can insert webinar registrations"
ON public.webinar_registrations
FOR INSERT
WITH CHECK (false);
