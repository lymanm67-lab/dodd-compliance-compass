-- Create accountability partners table
CREATE TABLE public.accountability_partners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  partner_email TEXT NOT NULL,
  partner_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  commitment_id UUID REFERENCES public.iwill_commitments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.accountability_partners ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own partners"
ON public.accountability_partners
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own partners"
ON public.accountability_partners
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own partners"
ON public.accountability_partners
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own partners"
ON public.accountability_partners
FOR DELETE
USING (auth.uid() = user_id);

-- Create compliance calendar events table
CREATE TABLE public.compliance_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL DEFAULT 'deadline',
  event_date DATE NOT NULL,
  reminder_days INTEGER DEFAULT 7,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_pattern TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming',
  related_entity_type TEXT,
  related_entity_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.compliance_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own events"
ON public.compliance_events
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own events"
ON public.compliance_events
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own events"
ON public.compliance_events
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own events"
ON public.compliance_events
FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_accountability_partners_updated_at
BEFORE UPDATE ON public.accountability_partners
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_compliance_events_updated_at
BEFORE UPDATE ON public.compliance_events
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();