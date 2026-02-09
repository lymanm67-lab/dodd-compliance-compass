-- Allow admins to view all signups
CREATE POLICY "Admins can view all signups"
ON public.group_coaching_signups
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.consulting_clients
    WHERE consulting_clients.user_id = auth.uid()
    AND consulting_clients.is_active = true
  )
);

-- Allow admins to update signups
CREATE POLICY "Admins can update signups"
ON public.group_coaching_signups
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.consulting_clients
    WHERE consulting_clients.user_id = auth.uid()
    AND consulting_clients.is_active = true
  )
);

-- Allow admins to delete signups
CREATE POLICY "Admins can delete signups"
ON public.group_coaching_signups
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.consulting_clients
    WHERE consulting_clients.user_id = auth.uid()
    AND consulting_clients.is_active = true
  )
);