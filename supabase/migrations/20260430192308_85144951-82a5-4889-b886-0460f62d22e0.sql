-- BAA agreements table
CREATE TABLE public.baa_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  agency_name TEXT NOT NULL,
  signer_name TEXT NOT NULL,
  signer_title TEXT NOT NULL,
  signer_email TEXT NOT NULL,
  agency_address TEXT,
  signature_method TEXT NOT NULL CHECK (signature_method IN ('typed', 'drawn')),
  signature_data TEXT NOT NULL,
  attestation_accepted BOOLEAN NOT NULL DEFAULT false,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  pdf_path TEXT,
  status TEXT NOT NULL DEFAULT 'signed' CHECK (status IN ('draft', 'signed', 'countersigned', 'revoked')),
  ip_address TEXT,
  user_agent TEXT,
  template_version TEXT NOT NULL DEFAULT 'v1.0-2026',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Length validation trigger
CREATE OR REPLACE FUNCTION public.validate_baa_agreements_lengths()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF length(NEW.agency_name) > 200 THEN RAISE EXCEPTION 'Agency name exceeds 200 chars'; END IF;
  IF length(NEW.signer_name) > 200 THEN RAISE EXCEPTION 'Signer name exceeds 200 chars'; END IF;
  IF length(NEW.signer_title) > 200 THEN RAISE EXCEPTION 'Signer title exceeds 200 chars'; END IF;
  IF length(NEW.signer_email) > 320 THEN RAISE EXCEPTION 'Signer email exceeds 320 chars'; END IF;
  IF NEW.agency_address IS NOT NULL AND length(NEW.agency_address) > 500 THEN RAISE EXCEPTION 'Address exceeds 500 chars'; END IF;
  IF length(NEW.signature_data) > 200000 THEN RAISE EXCEPTION 'Signature data too large'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_baa_lengths
  BEFORE INSERT OR UPDATE ON public.baa_agreements
  FOR EACH ROW EXECUTE FUNCTION public.validate_baa_agreements_lengths();

CREATE TRIGGER update_baa_updated_at
  BEFORE UPDATE ON public.baa_agreements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.baa_agreements ENABLE ROW LEVEL SECURITY;

-- Users see/manage their own BAAs
CREATE POLICY "Users can view their own BAAs"
  ON public.baa_agreements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own BAAs"
  ON public.baa_agreements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own draft BAAs"
  ON public.baa_agreements FOR UPDATE
  USING (auth.uid() = user_id AND status = 'draft');

-- Admins can view all BAAs
CREATE POLICY "Admins can view all BAAs"
  ON public.baa_agreements FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Indexes
CREATE INDEX idx_baa_user_id ON public.baa_agreements(user_id);
CREATE INDEX idx_baa_status ON public.baa_agreements(status);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('baa-agreements', 'baa-agreements', false);

-- Storage policies: user folder = user_id
CREATE POLICY "Users can view their own BAA PDFs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'baa-agreements' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own BAA PDFs"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'baa-agreements' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can view all BAA PDFs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'baa-agreements' AND public.has_role(auth.uid(), 'admin'));