-- Create table for completed scenarios (persisted quiz/scenario results)
CREATE TABLE public.scenario_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  module_type TEXT NOT NULL, -- 'hr-hub', 'succession', 'compliance', etc.
  category_id TEXT NOT NULL, -- category within module
  scenario_id TEXT NOT NULL, -- specific scenario ID
  selected_answer TEXT, -- what the user selected
  is_correct BOOLEAN NOT NULL DEFAULT false,
  points_earned INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, module_type, category_id, scenario_id)
);

-- Create index for efficient queries
CREATE INDEX idx_scenario_completions_user_module ON public.scenario_completions(user_id, module_type);
CREATE INDEX idx_scenario_completions_category ON public.scenario_completions(user_id, module_type, category_id);

-- Enable RLS
ALTER TABLE public.scenario_completions ENABLE ROW LEVEL SECURITY;

-- RLS policies - users can only access their own completions
CREATE POLICY "Users can view their own scenario completions"
ON public.scenario_completions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own scenario completions"
ON public.scenario_completions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scenario completions"
ON public.scenario_completions
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scenario completions"
ON public.scenario_completions
FOR DELETE
USING (auth.uid() = user_id);