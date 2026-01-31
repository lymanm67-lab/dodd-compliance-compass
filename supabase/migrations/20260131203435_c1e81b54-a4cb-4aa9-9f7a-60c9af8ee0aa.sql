-- Create table for lifecycle progress (checklist items and streaks)
CREATE TABLE public.lifecycle_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  progress_type TEXT NOT NULL, -- 'sustaining-checklist', 'succession-checklist', 'streak'
  progress_data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, progress_type)
);

-- Enable Row Level Security
ALTER TABLE public.lifecycle_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own lifecycle progress" 
ON public.lifecycle_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own lifecycle progress" 
ON public.lifecycle_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lifecycle progress" 
ON public.lifecycle_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_lifecycle_progress_updated_at
BEFORE UPDATE ON public.lifecycle_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();