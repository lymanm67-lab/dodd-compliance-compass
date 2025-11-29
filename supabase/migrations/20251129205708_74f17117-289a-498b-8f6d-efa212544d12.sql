-- Create site visit settings table
CREATE TABLE public.site_visit_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  visit_date TIMESTAMP WITH TIME ZONE,
  reminder_sent BOOLEAN DEFAULT false,
  reminder_days_before INTEGER DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.site_visit_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own site visit settings"
ON public.site_visit_settings
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own site visit settings"
ON public.site_visit_settings
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own site visit settings"
ON public.site_visit_settings
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own site visit settings"
ON public.site_visit_settings
FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_site_visit_settings_updated_at
BEFORE UPDATE ON public.site_visit_settings
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();