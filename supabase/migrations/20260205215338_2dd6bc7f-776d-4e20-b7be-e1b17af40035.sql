
-- Create user_priorities table for custom operational priorities
CREATE TABLE public.user_priorities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  href TEXT,
  urgency TEXT NOT NULL DEFAULT 'info' CHECK (urgency IN ('critical', 'warning', 'info')),
  is_completed BOOLEAN NOT NULL DEFAULT false,
  due_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_priorities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own priorities"
ON public.user_priorities FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own priorities"
ON public.user_priorities FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own priorities"
ON public.user_priorities FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own priorities"
ON public.user_priorities FOR DELETE USING (auth.uid() = user_id);

-- Timestamp trigger
CREATE TRIGGER update_user_priorities_updated_at
BEFORE UPDATE ON public.user_priorities
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
