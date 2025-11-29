-- Add digest preference to dodd_subscriptions
ALTER TABLE public.dodd_subscriptions 
ADD COLUMN notification_frequency TEXT NOT NULL DEFAULT 'instant' 
CHECK (notification_frequency IN ('instant', 'daily', 'weekly', 'none'));

-- Add last_digest_sent timestamp
ALTER TABLE public.dodd_subscriptions 
ADD COLUMN last_digest_sent TIMESTAMP WITH TIME ZONE;