
-- Focus assessments (onboarding quiz results)
CREATE TABLE public.focus_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  primary_distraction_type TEXT NOT NULL,
  scores JSONB NOT NULL DEFAULT '{}',
  recommended_plan TEXT,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.focus_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own assessments" ON public.focus_assessments FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_focus_assessments_updated_at BEFORE UPDATE ON public.focus_assessments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Daily focus resets
CREATE TABLE public.focus_daily_resets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  reset_date DATE NOT NULL DEFAULT CURRENT_DATE,
  top_priorities JSONB NOT NULL DEFAULT '[]',
  critical_compliance_task TEXT,
  leadership_task TEXT,
  delegate_task TEXT,
  eliminate_task TEXT,
  stress_level INTEGER CHECK (stress_level BETWEEN 1 AND 5),
  coaching_prompt TEXT,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, reset_date)
);

ALTER TABLE public.focus_daily_resets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own resets" ON public.focus_daily_resets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_focus_daily_resets_updated_at BEFORE UPDATE ON public.focus_daily_resets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Focus sessions (deep work sprints)
CREATE TABLE public.focus_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  task_description TEXT NOT NULL,
  task_importance TEXT,
  duration_minutes INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  completed BOOLEAN DEFAULT false,
  interruption_notes TEXT,
  next_step TEXT,
  session_type TEXT DEFAULT 'sprint',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sessions" ON public.focus_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_focus_sessions_updated_at BEFORE UPDATE ON public.focus_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Interruption tracker
CREATE TABLE public.focus_interruptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID REFERENCES public.focus_sessions(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  action_taken TEXT,
  notes TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.focus_interruptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own interruptions" ON public.focus_interruptions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
