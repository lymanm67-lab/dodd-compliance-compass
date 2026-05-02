-- Compliance Snapshot Responses: per-question answers across service-line packs
CREATE TABLE public.compliance_snapshot_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  service_line TEXT NOT NULL,           -- 'NMT', 'ADS', 'HPC', 'universal', etc.
  pack_id TEXT NOT NULL,                -- 'nmt-v1', 'universal-v1'
  question_id TEXT NOT NULL,            -- stable key from the pack config
  answer JSONB NOT NULL,                -- { value: 'yes'|'no'|'partial' | number | string }
  domains TEXT[] NOT NULL DEFAULT '{}', -- denormalized for quick rollups
  score NUMERIC NOT NULL DEFAULT 0,     -- 0..1 weighted contribution
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, pack_id, question_id)
);

CREATE INDEX idx_csr_user_service ON public.compliance_snapshot_responses (user_id, service_line);
CREATE INDEX idx_csr_user_pack ON public.compliance_snapshot_responses (user_id, pack_id);

ALTER TABLE public.compliance_snapshot_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own snapshot responses"
  ON public.compliance_snapshot_responses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own snapshot responses"
  ON public.compliance_snapshot_responses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own snapshot responses"
  ON public.compliance_snapshot_responses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own snapshot responses"
  ON public.compliance_snapshot_responses FOR DELETE
  USING (auth.uid() = user_id);

-- Validation trigger for length and score range
CREATE OR REPLACE FUNCTION public.validate_snapshot_response()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF length(NEW.service_line) > 50 THEN RAISE EXCEPTION 'service_line exceeds 50 chars'; END IF;
  IF length(NEW.pack_id) > 100 THEN RAISE EXCEPTION 'pack_id exceeds 100 chars'; END IF;
  IF length(NEW.question_id) > 100 THEN RAISE EXCEPTION 'question_id exceeds 100 chars'; END IF;
  IF octet_length(NEW.answer::text) > 5000 THEN RAISE EXCEPTION 'answer payload exceeds 5KB'; END IF;
  IF NEW.score < 0 OR NEW.score > 1 THEN RAISE EXCEPTION 'score must be between 0 and 1'; END IF;
  IF array_length(NEW.domains, 1) > 10 THEN RAISE EXCEPTION 'too many domains tagged'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_snapshot_response
BEFORE INSERT OR UPDATE ON public.compliance_snapshot_responses
FOR EACH ROW EXECUTE FUNCTION public.validate_snapshot_response();

CREATE TRIGGER trg_csr_updated_at
BEFORE UPDATE ON public.compliance_snapshot_responses
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Compliance Snapshot Domain Scores: cached rollup per user/service-line/domain
CREATE TABLE public.compliance_snapshot_scores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  service_line TEXT NOT NULL,
  domain TEXT NOT NULL,                 -- 'compliance' | 'safety' | 'documentation' | 'staff_readiness' | 'billing'
  score NUMERIC NOT NULL DEFAULT 0,     -- 0..1 (red < 0.5, amber 0.5-0.8, green >= 0.8)
  status TEXT NOT NULL DEFAULT 'red',   -- 'red' | 'amber' | 'green'
  questions_answered INT NOT NULL DEFAULT 0,
  questions_total INT NOT NULL DEFAULT 0,
  last_calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, service_line, domain)
);

CREATE INDEX idx_css_user ON public.compliance_snapshot_scores (user_id);

ALTER TABLE public.compliance_snapshot_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own snapshot scores"
  ON public.compliance_snapshot_scores FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own snapshot scores"
  ON public.compliance_snapshot_scores FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own snapshot scores"
  ON public.compliance_snapshot_scores FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own snapshot scores"
  ON public.compliance_snapshot_scores FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_snapshot_score()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF length(NEW.service_line) > 50 THEN RAISE EXCEPTION 'service_line exceeds 50 chars'; END IF;
  IF length(NEW.domain) > 50 THEN RAISE EXCEPTION 'domain exceeds 50 chars'; END IF;
  IF NEW.score < 0 OR NEW.score > 1 THEN RAISE EXCEPTION 'score must be between 0 and 1'; END IF;
  IF NEW.status NOT IN ('red','amber','green') THEN RAISE EXCEPTION 'invalid status'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_snapshot_score
BEFORE INSERT OR UPDATE ON public.compliance_snapshot_scores
FOR EACH ROW EXECUTE FUNCTION public.validate_snapshot_score();

CREATE TRIGGER trg_css_updated_at
BEFORE UPDATE ON public.compliance_snapshot_scores
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();