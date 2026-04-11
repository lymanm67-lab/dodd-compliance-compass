
-- Focus shutdown logs for end-of-day routine
CREATE TABLE public.focus_shutdown_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  shutdown_date DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_tasks TEXT[] DEFAULT '{}',
  unfinished_tasks TEXT[] DEFAULT '{}',
  top_distraction TEXT,
  first_tomorrow TEXT,
  note_to_self TEXT,
  focus_rating INTEGER,
  closing_reflection TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, shutdown_date)
);

ALTER TABLE public.focus_shutdown_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own shutdown logs" ON public.focus_shutdown_logs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_focus_shutdown_logs_updated_at BEFORE UPDATE ON public.focus_shutdown_logs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Focus challenge progress for 30-day challenge
CREATE TABLE public.focus_challenge_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  challenge_day INTEGER NOT NULL,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, challenge_day)
);

ALTER TABLE public.focus_challenge_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own challenge progress" ON public.focus_challenge_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_focus_challenge_progress_updated_at BEFORE UPDATE ON public.focus_challenge_progress FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Weekly reset reflections
CREATE TABLE public.focus_weekly_resets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  week_start DATE NOT NULL,
  wins TEXT[] DEFAULT '{}',
  unfinished_items TEXT[] DEFAULT '{}',
  top_distraction_pattern TEXT,
  best_time_block TEXT,
  compliance_risks TEXT,
  focus_goal TEXT,
  wellbeing_goal TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_start)
);

ALTER TABLE public.focus_weekly_resets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own weekly resets" ON public.focus_weekly_resets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_focus_weekly_resets_updated_at BEFORE UPDATE ON public.focus_weekly_resets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Priority tasks board
CREATE TABLE public.focus_priority_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'important_week',
  status TEXT NOT NULL DEFAULT 'pending',
  due_date DATE,
  notes TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.focus_priority_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own priority tasks" ON public.focus_priority_tasks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_focus_priority_tasks_updated_at BEFORE UPDATE ON public.focus_priority_tasks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
