
-- SEO keywords
CREATE TABLE public.seo_keywords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT NOT NULL,
  database TEXT NOT NULL DEFAULT 'us',
  intent TEXT,
  volume INTEGER,
  difficulty NUMERIC,
  cpc NUMERIC,
  competition NUMERIC,
  target_url TEXT,
  status TEXT NOT NULL DEFAULT 'targeting',
  notes TEXT,
  last_enriched_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX seo_keywords_unique ON public.seo_keywords (lower(keyword), database);

CREATE OR REPLACE FUNCTION public.validate_seo_keywords()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.keyword) > 300 THEN RAISE EXCEPTION 'keyword max 300'; END IF;
  IF NEW.database IS NULL OR length(NEW.database) > 10 THEN RAISE EXCEPTION 'database max 10'; END IF;
  IF NEW.status NOT IN ('targeting','ranking','won','paused','dropped') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.intent IS NOT NULL AND NEW.intent NOT IN ('informational','navigational','commercial','transactional') THEN RAISE EXCEPTION 'invalid intent'; END IF;
  IF NEW.target_url IS NOT NULL AND length(NEW.target_url) > 1000 THEN RAISE EXCEPTION 'target_url max 1000'; END IF;
  IF NEW.notes IS NOT NULL AND length(NEW.notes) > 2000 THEN RAISE EXCEPTION 'notes max 2000'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_validate_seo_keywords BEFORE INSERT OR UPDATE ON public.seo_keywords FOR EACH ROW EXECUTE FUNCTION public.validate_seo_keywords();
CREATE TRIGGER trg_seo_keywords_updated_at BEFORE UPDATE ON public.seo_keywords FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.seo_keywords ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage seo_keywords" ON public.seo_keywords FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Rankings (daily snapshot per keyword)
CREATE TABLE public.seo_keyword_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword_id UUID NOT NULL REFERENCES public.seo_keywords(id) ON DELETE CASCADE,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  position INTEGER,
  url TEXT,
  serp_features TEXT[],
  source TEXT NOT NULL DEFAULT 'semrush',
  raw JSONB
);
CREATE INDEX seo_rankings_kw_time ON public.seo_keyword_rankings (keyword_id, checked_at DESC);
ALTER TABLE public.seo_keyword_rankings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage seo_rankings" ON public.seo_keyword_rankings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- AI visibility prompts
CREATE TABLE public.ai_visibility_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt TEXT NOT NULL,
  category TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.validate_ai_visibility_prompts()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.prompt) > 1000 THEN RAISE EXCEPTION 'prompt max 1000'; END IF;
  IF NEW.category IS NOT NULL AND length(NEW.category) > 100 THEN RAISE EXCEPTION 'category max 100'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_validate_ai_vis_prompts BEFORE INSERT OR UPDATE ON public.ai_visibility_prompts FOR EACH ROW EXECUTE FUNCTION public.validate_ai_visibility_prompts();
CREATE TRIGGER trg_ai_vis_prompts_updated BEFORE UPDATE ON public.ai_visibility_prompts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.ai_visibility_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_visibility_prompts" ON public.ai_visibility_prompts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- AI visibility results
CREATE TABLE public.ai_visibility_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id UUID NOT NULL REFERENCES public.ai_visibility_prompts(id) ON DELETE CASCADE,
  engine TEXT NOT NULL,
  model TEXT,
  ran_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  mentioned BOOLEAN NOT NULL DEFAULT false,
  mention_position INTEGER,
  sentiment TEXT,
  citations TEXT[],
  competitors_mentioned TEXT[],
  answer_excerpt TEXT,
  full_answer TEXT
);
CREATE INDEX ai_vis_results_prompt_time ON public.ai_visibility_results (prompt_id, ran_at DESC);

CREATE OR REPLACE FUNCTION public.validate_ai_visibility_results()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.engine) > 50 THEN RAISE EXCEPTION 'engine max 50'; END IF;
  IF NEW.model IS NOT NULL AND length(NEW.model) > 100 THEN RAISE EXCEPTION 'model max 100'; END IF;
  IF NEW.sentiment IS NOT NULL AND NEW.sentiment NOT IN ('positive','neutral','negative','mixed') THEN RAISE EXCEPTION 'invalid sentiment'; END IF;
  IF NEW.answer_excerpt IS NOT NULL AND length(NEW.answer_excerpt) > 2000 THEN RAISE EXCEPTION 'answer_excerpt max 2000'; END IF;
  IF NEW.full_answer IS NOT NULL AND length(NEW.full_answer) > 20000 THEN RAISE EXCEPTION 'full_answer max 20000'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_validate_ai_vis_results BEFORE INSERT OR UPDATE ON public.ai_visibility_results FOR EACH ROW EXECUTE FUNCTION public.validate_ai_visibility_results();

ALTER TABLE public.ai_visibility_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_visibility_results" ON public.ai_visibility_results FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
