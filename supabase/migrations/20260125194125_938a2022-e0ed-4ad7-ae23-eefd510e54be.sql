-- Create youth referrals table for persistent storage
CREATE TABLE public.youth_referrals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  youth_name TEXT NOT NULL,
  youth_age INTEGER,
  referral_source TEXT NOT NULL,
  referral_source_name TEXT,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  programs TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending',
  priority TEXT NOT NULL DEFAULT 'medium',
  notes TEXT,
  county TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create referral status history for tracking changes
CREATE TABLE public.youth_referral_status_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  referral_id UUID NOT NULL REFERENCES public.youth_referrals(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  changed_by UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create notification preferences for referrals
CREATE TABLE public.youth_referral_notification_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  email_on_status_change BOOLEAN DEFAULT true,
  email_on_new_referral BOOLEAN DEFAULT true,
  email_on_placement BOOLEAN DEFAULT true,
  push_notifications_enabled BOOLEAN DEFAULT true,
  push_subscription JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.youth_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.youth_referral_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.youth_referral_notification_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for youth_referrals
CREATE POLICY "Users can view their own referrals" 
ON public.youth_referrals 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own referrals" 
ON public.youth_referrals 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own referrals" 
ON public.youth_referrals 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own referrals" 
ON public.youth_referrals 
FOR DELETE 
USING (auth.uid() = user_id);

-- RLS Policies for status history
CREATE POLICY "Users can view history for their referrals" 
ON public.youth_referral_status_history 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.youth_referrals 
  WHERE id = referral_id AND user_id = auth.uid()
));

CREATE POLICY "Users can create history for their referrals" 
ON public.youth_referral_status_history 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.youth_referrals 
  WHERE id = referral_id AND user_id = auth.uid()
));

-- RLS Policies for notification settings
CREATE POLICY "Users can view their own notification settings" 
ON public.youth_referral_notification_settings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own notification settings" 
ON public.youth_referral_notification_settings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notification settings" 
ON public.youth_referral_notification_settings 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_youth_referrals_updated_at
BEFORE UPDATE ON public.youth_referrals
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_youth_referral_notification_settings_updated_at
BEFORE UPDATE ON public.youth_referral_notification_settings
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();