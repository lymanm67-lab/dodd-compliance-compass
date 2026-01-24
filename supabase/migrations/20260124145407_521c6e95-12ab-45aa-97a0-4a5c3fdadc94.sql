-- Create training videos table for YouTube video library
CREATE TABLE public.training_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  youtube_url TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  duration_minutes INTEGER,
  thumbnail_url TEXT,
  is_featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.training_videos ENABLE ROW LEVEL SECURITY;

-- Create policy - videos are viewable by authenticated users (pro tier check in app)
CREATE POLICY "Training videos are viewable by authenticated users"
ON public.training_videos
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Only admins can manage videos (insert/update/delete)
CREATE POLICY "Admins can manage training videos"
ON public.training_videos
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_training_videos_updated_at
BEFORE UPDATE ON public.training_videos
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();