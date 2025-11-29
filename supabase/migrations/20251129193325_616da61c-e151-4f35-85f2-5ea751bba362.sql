-- Create consulting_clients table for users who get free Enterprise access
CREATE TABLE public.consulting_clients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  granted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '6 months'),
  contract_start DATE,
  contract_end DATE,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.consulting_clients ENABLE ROW LEVEL SECURITY;

-- Users can view their own consulting status
CREATE POLICY "Users can view their own consulting status"
ON public.consulting_clients
FOR SELECT
USING (auth.uid() = user_id);

-- Admins can manage all consulting clients
CREATE POLICY "Admins can manage consulting clients"
ON public.consulting_clients
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add updated_at trigger
CREATE TRIGGER update_consulting_clients_updated_at
BEFORE UPDATE ON public.consulting_clients
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();