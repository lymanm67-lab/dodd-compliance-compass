
-- Create group coaching sessions table
CREATE TABLE public.group_coaching_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cohort_name TEXT NOT NULL,
  week_number INTEGER NOT NULL,
  session_title TEXT NOT NULL,
  session_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  zoom_meeting_id BIGINT,
  zoom_join_url TEXT,
  zoom_start_url TEXT,
  zoom_password TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.group_coaching_sessions ENABLE ROW LEVEL SECURITY;

-- Admin can manage sessions (using has_role function)
CREATE POLICY "Admins can manage coaching sessions"
ON public.group_coaching_sessions
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Authenticated users can view scheduled sessions
CREATE POLICY "Users can view scheduled sessions"
ON public.group_coaching_sessions
FOR SELECT
TO authenticated
USING (status = 'scheduled');

-- Trigger for updated_at
CREATE TRIGGER update_group_coaching_sessions_updated_at
BEFORE UPDATE ON public.group_coaching_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
