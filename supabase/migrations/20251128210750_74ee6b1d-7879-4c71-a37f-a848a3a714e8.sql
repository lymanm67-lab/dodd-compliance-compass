-- Drop the overly permissive policy
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;

-- Create a more restrictive policy - only authenticated users can create notifications for themselves
CREATE POLICY "Users can create their own notifications" 
ON public.notifications 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Allow service role to create notifications for any user (for backend jobs)
-- This is handled automatically by service role bypassing RLS