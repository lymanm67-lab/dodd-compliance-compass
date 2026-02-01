-- Add unique constraint on (user_id, progress_type) to prevent race condition conflicts
-- First check if it exists, if not create it
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'lifecycle_progress_user_id_progress_type_key'
  ) THEN
    ALTER TABLE public.lifecycle_progress 
    ADD CONSTRAINT lifecycle_progress_user_id_progress_type_key 
    UNIQUE (user_id, progress_type);
  END IF;
END $$;