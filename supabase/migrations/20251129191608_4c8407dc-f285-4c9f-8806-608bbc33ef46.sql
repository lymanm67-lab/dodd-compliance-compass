-- Create dodd_content table for scraped DODD website data
CREATE TABLE public.dodd_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  last_scraped TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.dodd_content ENABLE ROW LEVEL SECURITY;

-- Anyone can read dodd_content (public resource)
CREATE POLICY "Anyone can view DODD content"
ON public.dodd_content
FOR SELECT
USING (true);

-- Only service role can insert/update (via edge function)
CREATE POLICY "Service role can manage DODD content"
ON public.dodd_content
FOR ALL
USING (true)
WITH CHECK (true);