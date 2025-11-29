-- Create DODD subscriptions table
CREATE TABLE public.dodd_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  impact_levels TEXT[] DEFAULT '{}',
  affected_areas TEXT[] DEFAULT '{}',
  email_notifications BOOLEAN DEFAULT true,
  notify_all BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.dodd_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own subscription"
  ON public.dodd_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscription"
  ON public.dodd_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription"
  ON public.dodd_subscriptions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscription"
  ON public.dodd_subscriptions FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_dodd_subscriptions_updated_at
  BEFORE UPDATE ON public.dodd_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();