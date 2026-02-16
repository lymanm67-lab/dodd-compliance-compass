CREATE TABLE public.blog_subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT DEFAULT 'blog-signup',
  subscribed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL
);

ALTER TABLE public.blog_subscribers ENABLE ROW LEVEL SECURITY;

-- Allow anyone to subscribe (public form)
CREATE POLICY "Anyone can subscribe" ON public.blog_subscribers
  FOR INSERT WITH CHECK (true);

-- Only service role can read subscribers
CREATE POLICY "Service role reads subscribers" ON public.blog_subscribers
  FOR SELECT USING (false);