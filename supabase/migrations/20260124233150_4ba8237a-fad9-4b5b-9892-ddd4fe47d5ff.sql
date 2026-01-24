-- Add description column to leads table for capturing what they need
ALTER TABLE public.leads 
ADD COLUMN IF NOT EXISTS description text;

-- Add a comment explaining the column purpose
COMMENT ON COLUMN public.leads.description IS 'Description of what the lead needs help with';

-- Update the insert policy to allow description field
DROP POLICY IF EXISTS "Public lead submission" ON public.leads;
CREATE POLICY "Public lead submission" 
ON public.leads 
FOR INSERT 
WITH CHECK (
  email IS NOT NULL 
  AND first_name IS NOT NULL 
  AND last_name IS NOT NULL 
  AND agency_name IS NOT NULL 
  AND length(email) > 5 
  AND email LIKE '%@%.%'
);