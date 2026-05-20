
-- MUI Incidents table
CREATE TABLE public.mui_incidents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  occurred_at DATE NOT NULL,
  individual_name TEXT,
  location TEXT,
  description TEXT,
  action_taken TEXT,
  reported_to_board BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_mui_incidents_user_date ON public.mui_incidents(user_id, occurred_at DESC);
CREATE INDEX idx_mui_incidents_user_category ON public.mui_incidents(user_id, category);
CREATE INDEX idx_mui_incidents_individual ON public.mui_incidents(user_id, individual_name);

ALTER TABLE public.mui_incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own mui select" ON public.mui_incidents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own mui insert" ON public.mui_incidents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own mui update" ON public.mui_incidents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "own mui delete" ON public.mui_incidents FOR DELETE USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_mui_incidents()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.category) > 100 THEN RAISE EXCEPTION 'category max 100'; END IF;
  IF NEW.individual_name IS NOT NULL AND length(NEW.individual_name) > 200 THEN RAISE EXCEPTION 'individual_name max 200'; END IF;
  IF NEW.location IS NOT NULL AND length(NEW.location) > 200 THEN RAISE EXCEPTION 'location max 200'; END IF;
  IF NEW.description IS NOT NULL AND length(NEW.description) > 5000 THEN RAISE EXCEPTION 'description max 5000'; END IF;
  IF NEW.action_taken IS NOT NULL AND length(NEW.action_taken) > 5000 THEN RAISE EXCEPTION 'action_taken max 5000'; END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER validate_mui_incidents_trigger
BEFORE INSERT OR UPDATE ON public.mui_incidents
FOR EACH ROW EXECUTE FUNCTION public.validate_mui_incidents();

CREATE TRIGGER mui_incidents_set_updated_at
BEFORE UPDATE ON public.mui_incidents
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- County Board Templates (reference data)
CREATE TABLE public.county_board_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  board_name TEXT NOT NULL,
  county TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'OH',
  submit_email TEXT NOT NULL,
  fax TEXT,
  phone TEXT,
  address TEXT,
  website TEXT,
  accent_color TEXT DEFAULT '#003366',
  instructions TEXT,
  due_date_text TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.county_board_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "templates readable by authed" ON public.county_board_templates
  FOR SELECT TO authenticated USING (is_active = true);

CREATE POLICY "admins manage templates" ON public.county_board_templates
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed Summit DD
INSERT INTO public.county_board_templates
  (board_name, county, state, submit_email, phone, address, website, accent_color, instructions, due_date_text)
VALUES (
  'Summit County Developmental Disabilities Board',
  'Summit',
  'OH',
  'uilogs@summitdd.org',
  '330-634-8000',
  '2355 2nd Street, Cuyahoga Falls, OH 44221',
  'https://summitdd.org',
  '#003366',
  'Email completed form to uilogs@summitdd.org or Fax to 330-634-8553. Questions? Send an email to uilogs@summitdd.org or call 330-634-8079.',
  'Due by February 28th'
);
