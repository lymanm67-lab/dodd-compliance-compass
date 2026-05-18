
-- Evidence Sources: connected systems per user
CREATE TABLE public.evidence_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  connector_type TEXT NOT NULL,
  display_name TEXT NOT NULL,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'active',
  last_synced_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.evidence_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own evidence sources" ON public.evidence_sources
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own evidence sources" ON public.evidence_sources
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own evidence sources" ON public.evidence_sources
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own evidence sources" ON public.evidence_sources
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_evidence_sources_user ON public.evidence_sources(user_id, status);

-- Evidence Items: individual files collected
CREATE TABLE public.evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  source_id UUID NOT NULL REFERENCES public.evidence_sources(id) ON DELETE CASCADE,
  external_id TEXT,
  file_name TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  captured_at TIMESTAMPTZ,
  control_ids TEXT[] NOT NULL DEFAULT '{}',
  ai_suggested_controls JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_summary TEXT,
  ai_confidence NUMERIC(3,2),
  status TEXT NOT NULL DEFAULT 'pending_review',
  external_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own evidence items" ON public.evidence_items
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own evidence items" ON public.evidence_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own evidence items" ON public.evidence_items
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own evidence items" ON public.evidence_items
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_evidence_items_user_source ON public.evidence_items(user_id, source_id, created_at DESC);
CREATE INDEX idx_evidence_items_controls ON public.evidence_items USING GIN(control_ids);

-- Evidence Runs: sync history
CREATE TABLE public.evidence_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  source_id UUID NOT NULL REFERENCES public.evidence_sources(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  items_added INT NOT NULL DEFAULT 0,
  items_updated INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'running',
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.evidence_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own evidence runs" ON public.evidence_runs
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own evidence runs" ON public.evidence_runs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_evidence_runs_source ON public.evidence_runs(source_id, started_at DESC);

-- Validation triggers
CREATE OR REPLACE FUNCTION public.validate_evidence_sources()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.connector_type) > 50 THEN RAISE EXCEPTION 'connector_type max 50'; END IF;
  IF length(NEW.display_name) > 200 THEN RAISE EXCEPTION 'display_name max 200'; END IF;
  IF NEW.status NOT IN ('active','paused','error','disconnected') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.last_error IS NOT NULL AND length(NEW.last_error) > 2000 THEN RAISE EXCEPTION 'last_error max 2000'; END IF;
  IF octet_length(NEW.config::text) > 20000 THEN RAISE EXCEPTION 'config exceeds 20KB'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_evidence_sources
  BEFORE INSERT OR UPDATE ON public.evidence_sources
  FOR EACH ROW EXECUTE FUNCTION public.validate_evidence_sources();

CREATE OR REPLACE FUNCTION public.validate_evidence_items()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.file_name) > 500 THEN RAISE EXCEPTION 'file_name max 500'; END IF;
  IF NEW.external_id IS NOT NULL AND length(NEW.external_id) > 500 THEN RAISE EXCEPTION 'external_id max 500'; END IF;
  IF NEW.mime_type IS NOT NULL AND length(NEW.mime_type) > 200 THEN RAISE EXCEPTION 'mime_type max 200'; END IF;
  IF NEW.status NOT IN ('pending_review','approved','dismissed','reassigned') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.ai_summary IS NOT NULL AND length(NEW.ai_summary) > 2000 THEN RAISE EXCEPTION 'ai_summary max 2000'; END IF;
  IF NEW.ai_confidence IS NOT NULL AND (NEW.ai_confidence < 0 OR NEW.ai_confidence > 1) THEN RAISE EXCEPTION 'ai_confidence must be 0-1'; END IF;
  IF array_length(NEW.control_ids, 1) > 50 THEN RAISE EXCEPTION 'too many control_ids'; END IF;
  IF octet_length(NEW.metadata::text) > 20000 THEN RAISE EXCEPTION 'metadata exceeds 20KB'; END IF;
  IF octet_length(NEW.ai_suggested_controls::text) > 10000 THEN RAISE EXCEPTION 'ai_suggested_controls exceeds 10KB'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_evidence_items
  BEFORE INSERT OR UPDATE ON public.evidence_items
  FOR EACH ROW EXECUTE FUNCTION public.validate_evidence_items();

CREATE OR REPLACE FUNCTION public.validate_evidence_runs()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status NOT IN ('running','succeeded','failed','partial') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.error IS NOT NULL AND length(NEW.error) > 5000 THEN RAISE EXCEPTION 'error max 5000'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_validate_evidence_runs
  BEFORE INSERT OR UPDATE ON public.evidence_runs
  FOR EACH ROW EXECUTE FUNCTION public.validate_evidence_runs();

-- updated_at triggers
CREATE TRIGGER trg_evidence_sources_updated
  BEFORE UPDATE ON public.evidence_sources
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_evidence_items_updated
  BEFORE UPDATE ON public.evidence_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
