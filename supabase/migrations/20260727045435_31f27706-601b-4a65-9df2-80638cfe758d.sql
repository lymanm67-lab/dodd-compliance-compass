CREATE TABLE public.customer_case_studies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  agency_name TEXT NOT NULL,
  provider_type TEXT,
  county TEXT,
  headline TEXT NOT NULL,
  challenge TEXT,
  solution TEXT,
  outcome TEXT,
  result_metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
  quote_text TEXT,
  quote_author TEXT,
  quote_title TEXT,
  logo_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT ON public.customer_case_studies TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_case_studies TO authenticated;
GRANT ALL ON public.customer_case_studies TO service_role;

ALTER TABLE public.customer_case_studies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published case studies are publicly readable"
  ON public.customer_case_studies FOR SELECT
  USING (is_published = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert case studies"
  ON public.customer_case_studies FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update case studies"
  ON public.customer_case_studies FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete case studies"
  ON public.customer_case_studies FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_customer_case_studies_updated_at
  BEFORE UPDATE ON public.customer_case_studies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_customer_case_studies_published
  ON public.customer_case_studies (is_published, display_order);