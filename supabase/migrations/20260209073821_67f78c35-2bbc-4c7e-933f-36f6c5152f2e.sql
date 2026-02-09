-- Add communication platform fields to business_cards
ALTER TABLE public.business_cards
ADD COLUMN IF NOT EXISTS zoom_link TEXT,
ADD COLUMN IF NOT EXISTS teams_link TEXT,
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;