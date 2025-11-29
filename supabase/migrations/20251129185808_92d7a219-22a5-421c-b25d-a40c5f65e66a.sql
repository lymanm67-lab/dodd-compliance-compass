-- Create table for site prep progress (syncs across devices for logged-in users)
CREATE TABLE public.site_prep_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  item_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started',
  due_date DATE,
  assigned_to TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, item_id)
);

-- Enable RLS
ALTER TABLE public.site_prep_progress ENABLE ROW LEVEL SECURITY;

-- Users can only access their own progress
CREATE POLICY "Users can view their own site prep progress"
ON public.site_prep_progress FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own site prep progress"
ON public.site_prep_progress FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own site prep progress"
ON public.site_prep_progress FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own site prep progress"
ON public.site_prep_progress FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_site_prep_progress_updated_at
BEFORE UPDATE ON public.site_prep_progress
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Create table for evaluated ideas (multiple ideas per user)
CREATE TABLE public.evaluated_ideas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  idea_name TEXT NOT NULL,
  idea_category TEXT NOT NULL,
  description TEXT NOT NULL,
  form_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  result JSONB,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.evaluated_ideas ENABLE ROW LEVEL SECURITY;

-- Users can view their own ideas
CREATE POLICY "Users can view their own ideas"
ON public.evaluated_ideas FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own ideas"
ON public.evaluated_ideas FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own ideas"
ON public.evaluated_ideas FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own ideas"
ON public.evaluated_ideas FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_evaluated_ideas_updated_at
BEFORE UPDATE ON public.evaluated_ideas
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();