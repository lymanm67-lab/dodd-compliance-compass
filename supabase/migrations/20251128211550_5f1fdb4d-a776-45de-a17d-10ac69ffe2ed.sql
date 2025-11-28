-- Add DELETE policy for review_settings table
CREATE POLICY "Users can delete their own review settings" 
ON public.review_settings 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to cleanup expired team invitations
CREATE OR REPLACE FUNCTION public.cleanup_expired_invitations()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.team_invitations
  WHERE expires_at < now();
END;
$$;