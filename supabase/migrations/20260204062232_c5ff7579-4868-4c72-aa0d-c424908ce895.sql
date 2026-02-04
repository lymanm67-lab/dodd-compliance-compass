-- Provider capacity listings (agencies post their openings)
CREATE TABLE public.provider_capacity_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  service_type TEXT NOT NULL,
  capacity_available INTEGER NOT NULL DEFAULT 1,
  county TEXT,
  region TEXT,
  description TEXT,
  requirements TEXT,
  availability_start DATE,
  availability_end DATE,
  status TEXT NOT NULL DEFAULT 'active',
  contact_email TEXT,
  contact_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Referral requests (agencies request referrals from county boards)
CREATE TABLE public.referral_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  county_board_name TEXT NOT NULL,
  county TEXT NOT NULL,
  provider_type TEXT NOT NULL,
  service_types TEXT[] NOT NULL DEFAULT '{}',
  capacity_needed INTEGER NOT NULL DEFAULT 1,
  urgency TEXT DEFAULT 'standard',
  message TEXT,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  response_notes TEXT,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Service interest leads (families/SSAs express interest)
CREATE TABLE public.service_interest_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  provider_user_id UUID NOT NULL,
  capacity_listing_id UUID REFERENCES public.provider_capacity_listings(id),
  contact_name TEXT NOT NULL,
  contact_email TEXT,
  contact_phone TEXT,
  relationship_to_individual TEXT,
  service_type_needed TEXT,
  county TEXT,
  urgency TEXT DEFAULT 'standard',
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT,
  followed_up_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.provider_capacity_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_interest_leads ENABLE ROW LEVEL SECURITY;

-- Capacity listings policies
CREATE POLICY "Users can view all active capacity listings" 
ON public.provider_capacity_listings 
FOR SELECT 
USING (status = 'active' OR user_id = auth.uid());

CREATE POLICY "Users can create their own capacity listings" 
ON public.provider_capacity_listings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own capacity listings" 
ON public.provider_capacity_listings 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own capacity listings" 
ON public.provider_capacity_listings 
FOR DELETE 
USING (auth.uid() = user_id);

-- Referral requests policies
CREATE POLICY "Users can view their own referral requests" 
ON public.referral_requests 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own referral requests" 
ON public.referral_requests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own referral requests" 
ON public.referral_requests 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own referral requests" 
ON public.referral_requests 
FOR DELETE 
USING (auth.uid() = user_id);

-- Service interest leads policies
CREATE POLICY "Providers can view leads sent to them" 
ON public.service_interest_leads 
FOR SELECT 
USING (auth.uid() = provider_user_id OR auth.uid() = user_id);

CREATE POLICY "Anyone can create service interest leads" 
ON public.service_interest_leads 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Providers can update leads sent to them" 
ON public.service_interest_leads 
FOR UPDATE 
USING (auth.uid() = provider_user_id);

-- Create updated_at triggers
CREATE TRIGGER update_provider_capacity_listings_updated_at
BEFORE UPDATE ON public.provider_capacity_listings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_referral_requests_updated_at
BEFORE UPDATE ON public.referral_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_service_interest_leads_updated_at
BEFORE UPDATE ON public.service_interest_leads
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();