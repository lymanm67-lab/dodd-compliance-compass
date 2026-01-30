-- Persist 90-Day Game Plan completion per user
CREATE TABLE IF NOT EXISTS public.game_plan_progress (
  user_id uuid PRIMARY KEY,
  completed_tasks text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.game_plan_progress ENABLE ROW LEVEL SECURITY;

-- Ensure a stable updated_at trigger function exists
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS set_game_plan_progress_updated_at ON public.game_plan_progress;
CREATE TRIGGER set_game_plan_progress_updated_at
BEFORE UPDATE ON public.game_plan_progress
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- RLS policies
DROP POLICY IF EXISTS "Users can view their own game plan progress" ON public.game_plan_progress;
CREATE POLICY "Users can view their own game plan progress"
ON public.game_plan_progress
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can upsert their own game plan progress" ON public.game_plan_progress;
CREATE POLICY "Users can upsert their own game plan progress"
ON public.game_plan_progress
FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own game plan progress" ON public.game_plan_progress;
CREATE POLICY "Users can update their own game plan progress"
ON public.game_plan_progress
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own game plan progress" ON public.game_plan_progress;
CREATE POLICY "Users can delete their own game plan progress"
ON public.game_plan_progress
FOR DELETE
USING (auth.uid() = user_id);

-- Helpful index for admin/debug queries
CREATE INDEX IF NOT EXISTS idx_game_plan_progress_updated_at ON public.game_plan_progress (updated_at DESC);