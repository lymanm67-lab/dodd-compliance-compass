-- Create site visit results table for tracking post-visit outcomes
CREATE TABLE public.site_visit_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  visit_date DATE NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('passed', 'minor_citations', 'major_citations')),
  citations_count INTEGER DEFAULT 0,
  surveyor_notes TEXT,
  internal_notes TEXT,
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_visit_results ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own visit results"
ON public.site_visit_results
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own visit results"
ON public.site_visit_results
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own visit results"
ON public.site_visit_results
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own visit results"
ON public.site_visit_results
FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_site_visit_results_updated_at
BEFORE UPDATE ON public.site_visit_results
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();