-- Create business_cards table for digital card profiles
CREATE TABLE public.business_cards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  email TEXT,
  phone TEXT,
  website TEXT,
  linkedin_url TEXT,
  twitter_handle TEXT,
  bio TEXT,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Create scanned_contacts table for storing scanned card data
CREATE TABLE public.scanned_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  email TEXT,
  phone TEXT,
  website TEXT,
  linkedin_url TEXT,
  twitter_handle TEXT,
  notes TEXT,
  source_type TEXT NOT NULL DEFAULT 'qr_scan', -- 'qr_scan', 'ocr', 'manual'
  source_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  scanned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create connection_status enum
CREATE TYPE public.connection_status AS ENUM ('pending', 'accepted', 'declined');

-- Create member_connections table for in-app networking
CREATE TABLE public.member_connections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status connection_status NOT NULL DEFAULT 'pending',
  message TEXT,
  connected_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(requester_id, recipient_id),
  CHECK (requester_id != recipient_id)
);

-- Enable RLS on all tables
ALTER TABLE public.business_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scanned_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_connections ENABLE ROW LEVEL SECURITY;

-- RLS policies for business_cards
CREATE POLICY "Users can view their own business card"
  ON public.business_cards FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view public business cards"
  ON public.business_cards FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can create their own business card"
  ON public.business_cards FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own business card"
  ON public.business_cards FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own business card"
  ON public.business_cards FOR DELETE
  USING (auth.uid() = user_id);

-- RLS policies for scanned_contacts
CREATE POLICY "Users can view their own scanned contacts"
  ON public.scanned_contacts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own scanned contacts"
  ON public.scanned_contacts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scanned contacts"
  ON public.scanned_contacts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scanned contacts"
  ON public.scanned_contacts FOR DELETE
  USING (auth.uid() = user_id);

-- RLS policies for member_connections
CREATE POLICY "Users can view connections they are part of"
  ON public.member_connections FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can create connection requests"
  ON public.member_connections FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update connections they are part of"
  ON public.member_connections FOR UPDATE
  USING (auth.uid() = requester_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can delete their own connection requests"
  ON public.member_connections FOR DELETE
  USING (auth.uid() = requester_id);

-- Create indexes for performance
CREATE INDEX idx_business_cards_user_id ON public.business_cards(user_id);
CREATE INDEX idx_scanned_contacts_user_id ON public.scanned_contacts(user_id);
CREATE INDEX idx_scanned_contacts_source_user ON public.scanned_contacts(source_user_id);
CREATE INDEX idx_member_connections_requester ON public.member_connections(requester_id);
CREATE INDEX idx_member_connections_recipient ON public.member_connections(recipient_id);
CREATE INDEX idx_member_connections_status ON public.member_connections(status);

-- Add updated_at triggers
CREATE TRIGGER update_business_cards_updated_at
  BEFORE UPDATE ON public.business_cards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_scanned_contacts_updated_at
  BEFORE UPDATE ON public.scanned_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_member_connections_updated_at
  BEFORE UPDATE ON public.member_connections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();