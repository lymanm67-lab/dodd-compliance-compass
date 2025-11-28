-- Create table for I WILL commitments
CREATE TABLE public.iwill_commitments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  intent TEXT NOT NULL,
  why TEXT,
  implement TEXT,
  learn TEXT,
  launch TEXT,
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  progress INTEGER DEFAULT 0,
  reminder_frequency TEXT DEFAULT 'weekly',
  last_reminder_sent TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.iwill_commitments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own commitments" 
ON public.iwill_commitments FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own commitments" 
ON public.iwill_commitments FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own commitments" 
ON public.iwill_commitments FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own commitments" 
ON public.iwill_commitments FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_iwill_commitments_updated_at
BEFORE UPDATE ON public.iwill_commitments
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();