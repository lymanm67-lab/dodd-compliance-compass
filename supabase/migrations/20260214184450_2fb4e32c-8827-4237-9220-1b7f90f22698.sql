
-- Golden Library: tiered knowledge base with versioning
CREATE TABLE public.golden_library_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  tier INTEGER NOT NULL DEFAULT 1 CHECK (tier >= 1 AND tier <= 4),
  category TEXT NOT NULL DEFAULT 'template',
  content TEXT,
  file_path TEXT,
  file_name TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  rule_references TEXT[] DEFAULT '{}',
  effective_date DATE,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'retired')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  retired_at TIMESTAMPTZ,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.golden_library_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own golden library items"
  ON public.golden_library_items FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_golden_library_items_updated_at
  BEFORE UPDATE ON public.golden_library_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Evidence Requirements: what's needed per rule area
CREATE TABLE public.evidence_requirements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  rule_area TEXT NOT NULL,
  rule_reference TEXT,
  program_type TEXT DEFAULT 'all',
  required_frequency TEXT DEFAULT 'annual',
  evidence_type TEXT NOT NULL DEFAULT 'document',
  golden_library_item_id UUID REFERENCES public.golden_library_items(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.evidence_requirements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own evidence requirements"
  ON public.evidence_requirements FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_evidence_requirements_updated_at
  BEFORE UPDATE ON public.evidence_requirements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Worker Runs: trackable history of each scan
CREATE TABLE public.digital_labor_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  trigger_type TEXT NOT NULL DEFAULT 'manual' CHECK (trigger_type IN ('manual', 'scheduled', 'document_upload', 'due_date', 'check_completeness')),
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed', 'cancelled')),
  ready_score INTEGER DEFAULT 0,
  digest_id UUID REFERENCES public.digital_labor_digests(id) ON DELETE SET NULL,
  findings_count INTEGER DEFAULT 0,
  tasks_created INTEGER DEFAULT 0,
  escalations_count INTEGER DEFAULT 0,
  modules_scanned TEXT[] DEFAULT '{}',
  live_modules TEXT[] DEFAULT '{}',
  demo_modules TEXT[] DEFAULT '{}',
  duration_ms INTEGER,
  error_message TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.digital_labor_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own runs"
  ON public.digital_labor_runs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Weekly metrics snapshots for trend tracking
CREATE TABLE public.digital_labor_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  run_id UUID REFERENCES public.digital_labor_runs(id) ON DELETE SET NULL,
  week_start DATE NOT NULL,
  ready_score INTEGER DEFAULT 0,
  evidence_present_pct NUMERIC(5,2) DEFAULT 0,
  gaps_closed INTEGER DEFAULT 0,
  unresolved_high_risk INTEGER DEFAULT 0,
  escalation_count INTEGER DEFAULT 0,
  avg_resolution_hours NUMERIC(8,2),
  estimated_hours_saved NUMERIC(6,2) DEFAULT 0,
  module_scores JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.digital_labor_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own metrics"
  ON public.digital_labor_metrics FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_golden_library_user_status ON public.golden_library_items(user_id, status);
CREATE INDEX idx_golden_library_tier ON public.golden_library_items(tier);
CREATE INDEX idx_evidence_requirements_user ON public.evidence_requirements(user_id, is_active);
CREATE INDEX idx_digital_labor_runs_user ON public.digital_labor_runs(user_id, started_at DESC);
CREATE INDEX idx_digital_labor_metrics_user_week ON public.digital_labor_metrics(user_id, week_start DESC);
