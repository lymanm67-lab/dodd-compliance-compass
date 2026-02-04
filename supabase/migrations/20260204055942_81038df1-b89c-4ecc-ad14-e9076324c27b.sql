-- Create user tax settings table
CREATE TABLE public.user_tax_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  is_501c BOOLEAN NOT NULL DEFAULT false,
  organization_type TEXT DEFAULT 'for_profit',
  state TEXT DEFAULT 'OH',
  fiscal_year_start INTEGER DEFAULT 1,
  estimated_tax_rate NUMERIC(5,2) DEFAULT 25.00,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.user_tax_settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own tax settings"
ON public.user_tax_settings
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tax settings"
ON public.user_tax_settings
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tax settings"
ON public.user_tax_settings
FOR UPDATE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_user_tax_settings_updated_at
BEFORE UPDATE ON public.user_tax_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();