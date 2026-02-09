
-- Community directory opt-in listings
CREATE TABLE public.community_directory_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  display_name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  region TEXT NOT NULL DEFAULT 'Central Ohio',
  provider_type TEXT NOT NULL DEFAULT 'Agency',
  phone TEXT,
  email TEXT,
  zoom_link TEXT,
  teams_link TEXT,
  whatsapp_number TEXT,
  is_listed BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.community_directory_listings ENABLE ROW LEVEL SECURITY;

-- Anyone can view listed profiles
CREATE POLICY "Public can view listed profiles"
  ON public.community_directory_listings FOR SELECT
  USING (is_listed = true);

-- Users manage their own listing
CREATE POLICY "Users can insert own listing"
  ON public.community_directory_listings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own listing"
  ON public.community_directory_listings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own listing"
  ON public.community_directory_listings FOR DELETE
  USING (auth.uid() = user_id);

-- Timestamp trigger
CREATE TRIGGER update_community_directory_listings_updated_at
  BEFORE UPDATE ON public.community_directory_listings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
