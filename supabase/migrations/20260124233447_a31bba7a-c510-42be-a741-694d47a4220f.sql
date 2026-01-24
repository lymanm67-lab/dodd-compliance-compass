-- Add concern and budget columns to leads table
ALTER TABLE public.leads 
ADD COLUMN IF NOT EXISTS concern TEXT,
ADD COLUMN IF NOT EXISTS budget TEXT;