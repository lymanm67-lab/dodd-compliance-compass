CREATE TABLE public.hr_lifecycle_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  step_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, step_id)
);

ALTER TABLE public.hr_lifecycle_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own HR lifecycle progress"
  ON public.hr_lifecycle_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own HR lifecycle progress"
  ON public.hr_lifecycle_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own HR lifecycle progress"
  ON public.hr_lifecycle_progress FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own HR lifecycle progress"
  ON public.hr_lifecycle_progress FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_hr_lifecycle_progress_updated_at
  BEFORE UPDATE ON public.hr_lifecycle_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_hr_lifecycle_progress_user ON public.hr_lifecycle_progress(user_id);