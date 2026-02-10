
-- Junction table for email list membership
CREATE TABLE public.email_list_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  list_id UUID NOT NULL REFERENCES public.email_lists(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.email_contacts(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (list_id, contact_id)
);

ALTER TABLE public.email_list_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their list memberships"
  ON public.email_list_contacts FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.email_lists WHERE id = list_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can add contacts to their lists"
  ON public.email_list_contacts FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.email_lists WHERE id = list_id AND user_id = auth.uid())
  );

CREATE POLICY "Users can remove contacts from their lists"
  ON public.email_list_contacts FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM public.email_lists WHERE id = list_id AND user_id = auth.uid())
  );

-- Function to auto-update contact_count on email_lists
CREATE OR REPLACE FUNCTION public.update_email_list_contact_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.email_lists SET contact_count = (
      SELECT count(*) FROM public.email_list_contacts WHERE list_id = NEW.list_id
    ) WHERE id = NEW.list_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.email_lists SET contact_count = (
      SELECT count(*) FROM public.email_list_contacts WHERE list_id = OLD.list_id
    ) WHERE id = OLD.list_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER update_list_count_on_change
AFTER INSERT OR DELETE ON public.email_list_contacts
FOR EACH ROW
EXECUTE FUNCTION public.update_email_list_contact_count();
