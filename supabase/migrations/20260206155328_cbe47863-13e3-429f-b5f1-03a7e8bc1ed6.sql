
-- Create table for custom slide metadata
CREATE TABLE public.custom_slides (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  title TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.custom_slides ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own custom slides"
  ON public.custom_slides FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own custom slides"
  ON public.custom_slides FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own custom slides"
  ON public.custom_slides FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own custom slides"
  ON public.custom_slides FOR DELETE
  USING (auth.uid() = user_id);

-- Timestamp trigger
CREATE TRIGGER update_custom_slides_updated_at
  BEFORE UPDATE ON public.custom_slides
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for custom slides
INSERT INTO storage.buckets (id, name, public) VALUES ('custom-slides', 'custom-slides', true);

-- Storage policies
CREATE POLICY "Users can view their own slides"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'custom-slides' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own slides"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'custom-slides' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own slides"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'custom-slides' AND auth.uid()::text = (storage.foldername(name))[1]);
