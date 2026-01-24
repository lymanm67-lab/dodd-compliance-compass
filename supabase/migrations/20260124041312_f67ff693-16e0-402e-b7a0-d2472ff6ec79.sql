-- Create training completions table to track staff training completions
CREATE TABLE public.staff_training_completions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  staff_id UUID NOT NULL REFERENCES public.staff_members(id) ON DELETE CASCADE,
  training_event_id UUID REFERENCES public.dodd_training_events(id) ON DELETE SET NULL,
  training_name TEXT NOT NULL,
  completion_date DATE NOT NULL,
  expiration_date DATE,
  certificate_url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.staff_training_completions ENABLE ROW LEVEL SECURITY;

-- Users can view their own training completions
CREATE POLICY "Users can view own training completions"
  ON public.staff_training_completions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own training completions
CREATE POLICY "Users can insert own training completions"
  ON public.staff_training_completions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own training completions
CREATE POLICY "Users can update own training completions"
  ON public.staff_training_completions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own training completions
CREATE POLICY "Users can delete own training completions"
  ON public.staff_training_completions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_staff_training_completions_updated_at
  BEFORE UPDATE ON public.staff_training_completions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create index for faster lookups
CREATE INDEX idx_staff_training_completions_user_id ON public.staff_training_completions(user_id);
CREATE INDEX idx_staff_training_completions_staff_id ON public.staff_training_completions(staff_id);