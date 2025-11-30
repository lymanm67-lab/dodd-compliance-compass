-- Add unique constraint for onboarding_progress to enable proper upsert
ALTER TABLE public.onboarding_progress 
ADD CONSTRAINT onboarding_progress_user_step_unique 
UNIQUE (user_id, step_id);