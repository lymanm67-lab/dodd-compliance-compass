
-- Add pipeline_stage column to consultant_client_records
ALTER TABLE public.consultant_client_records 
ADD COLUMN IF NOT EXISTS pipeline_stage text NOT NULL DEFAULT 'lead';

-- Create consultant_activities table for activity timeline
CREATE TABLE public.consultant_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_id UUID NOT NULL REFERENCES public.consultant_client_records(id) ON DELETE CASCADE,
  activity_type text NOT NULL DEFAULT 'note',
  title text NOT NULL,
  description text,
  activity_date timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.consultant_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own activities" ON public.consultant_activities FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own activities" ON public.consultant_activities FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own activities" ON public.consultant_activities FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own activities" ON public.consultant_activities FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_consultant_activities_updated_at
BEFORE UPDATE ON public.consultant_activities
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create consultant_tasks table for task/follow-up tracking
CREATE TABLE public.consultant_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  client_id UUID NOT NULL REFERENCES public.consultant_client_records(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  due_date date,
  priority text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.consultant_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own tasks" ON public.consultant_tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own tasks" ON public.consultant_tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tasks" ON public.consultant_tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks" ON public.consultant_tasks FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_consultant_tasks_updated_at
BEFORE UPDATE ON public.consultant_tasks
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
