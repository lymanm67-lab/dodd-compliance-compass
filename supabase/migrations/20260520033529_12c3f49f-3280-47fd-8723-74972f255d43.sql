ALTER TABLE public.schedule_shift_templates
  ADD COLUMN IF NOT EXISTS seed_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS schedule_shift_templates_user_seed_key_uidx
  ON public.schedule_shift_templates (user_id, seed_key)
  WHERE seed_key IS NOT NULL;