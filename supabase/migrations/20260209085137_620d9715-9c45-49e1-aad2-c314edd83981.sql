
-- Drop the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Users can view public business cards" ON public.business_cards;

-- Recreate: only authenticated users can view public business cards
CREATE POLICY "Authenticated users can view public business cards"
  ON public.business_cards FOR SELECT
  TO authenticated
  USING (is_public = true);
