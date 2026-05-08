
CREATE TABLE public.dodd_training_inquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'new',
  assigned_to UUID REFERENCES auth.users(id),
  internal_notes TEXT,
  follow_up_at TIMESTAMPTZ,
  last_contacted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(lead_id)
);

CREATE INDEX idx_dodd_training_inquiries_lead ON public.dodd_training_inquiries(lead_id);
CREATE INDEX idx_dodd_training_inquiries_status ON public.dodd_training_inquiries(status);

ALTER TABLE public.dodd_training_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view dodd training inquiries"
  ON public.dodd_training_inquiries FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert dodd training inquiries"
  ON public.dodd_training_inquiries FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update dodd training inquiries"
  ON public.dodd_training_inquiries FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete dodd training inquiries"
  ON public.dodd_training_inquiries FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.validate_dodd_training_inquiries_lengths()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.status IS NULL OR length(NEW.status) > 50 THEN
    RAISE EXCEPTION 'status required and max 50 chars';
  END IF;
  IF NEW.status NOT IN ('new','contacted','qualified','proposal_sent','scheduled','training_in_progress','completed','on_hold','not_a_fit','closed') THEN
    RAISE EXCEPTION 'invalid status: %', NEW.status;
  END IF;
  IF NEW.internal_notes IS NOT NULL AND length(NEW.internal_notes) > 10000 THEN
    RAISE EXCEPTION 'internal_notes exceeds 10000 chars';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_dodd_training_inquiries
  BEFORE INSERT OR UPDATE ON public.dodd_training_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.validate_dodd_training_inquiries_lengths();

CREATE TRIGGER trg_dodd_training_inquiries_updated_at
  BEFORE UPDATE ON public.dodd_training_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
