
CREATE TABLE public.webinar_series (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  hero_supporting text,
  brand_primary text DEFAULT '#0c2340',
  brand_accent text DEFAULT '#2d8a9e',
  brand_gold text DEFAULT '#c9a84c',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.webinar_series TO anon, authenticated;
GRANT ALL ON public.webinar_series TO service_role;
ALTER TABLE public.webinar_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read webinar_series" ON public.webinar_series FOR SELECT USING (true);
CREATE POLICY "Admins manage webinar_series" ON public.webinar_series FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER webinar_series_updated BEFORE UPDATE ON public.webinar_series
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.webinar_guest_speakers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  title text,
  company text,
  photo_url text,
  bio text,
  expertise text,
  contact_url text,
  disclaimer_override text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.webinar_guest_speakers TO anon, authenticated;
GRANT ALL ON public.webinar_guest_speakers TO service_role;
ALTER TABLE public.webinar_guest_speakers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read guest_speakers" ON public.webinar_guest_speakers FOR SELECT USING (true);
CREATE POLICY "Admins manage guest_speakers" ON public.webinar_guest_speakers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER webinar_guest_speakers_updated BEFORE UPDATE ON public.webinar_guest_speakers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.webinar_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id uuid NOT NULL REFERENCES public.webinar_series(id) ON DELETE CASCADE,
  session_number int NOT NULL,
  scheduled_at timestamptz NOT NULL,
  title text NOT NULL,
  focus_area text,
  description text,
  status text NOT NULL DEFAULT 'upcoming',
  zoom_url text,
  replay_url text,
  pricing_model text NOT NULL DEFAULT 'free',
  price_cents int NOT NULL DEFAULT 0,
  bonus_text text,
  cta_label text,
  cta_url text,
  guest_speaker_id uuid REFERENCES public.webinar_guest_speakers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX webinar_sessions_series_idx ON public.webinar_sessions(series_id, scheduled_at);
GRANT SELECT ON public.webinar_sessions TO anon, authenticated;
GRANT ALL ON public.webinar_sessions TO service_role;
ALTER TABLE public.webinar_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read sessions" ON public.webinar_sessions FOR SELECT USING (true);
CREATE POLICY "Admins manage sessions" ON public.webinar_sessions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER webinar_sessions_updated BEFORE UPDATE ON public.webinar_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.validate_webinar_sessions()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(NEW.title) > 300 THEN RAISE EXCEPTION 'title max 300'; END IF;
  IF NEW.status NOT IN ('upcoming','live','replay','closed') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.pricing_model NOT IN ('free','paid','focusos_included') THEN RAISE EXCEPTION 'invalid pricing_model'; END IF;
  IF NEW.price_cents < 0 THEN RAISE EXCEPTION 'price_cents must be >= 0'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER webinar_sessions_validate BEFORE INSERT OR UPDATE ON public.webinar_sessions
  FOR EACH ROW EXECUTE FUNCTION public.validate_webinar_sessions();

CREATE TABLE public.webinar_series_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id uuid NOT NULL REFERENCES public.webinar_series(id) ON DELETE CASCADE,
  email text NOT NULL,
  first_name text NOT NULL,
  last_name text,
  phone text,
  audience_type text,
  registration_type text NOT NULL DEFAULT 'full_series',
  session_ids uuid[] NOT NULL DEFAULT '{}',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  source text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX webinar_series_reg_series_idx ON public.webinar_series_registrations(series_id, created_at DESC);
CREATE INDEX webinar_series_reg_email_idx ON public.webinar_series_registrations(lower(email));
GRANT SELECT ON public.webinar_series_registrations TO authenticated;
GRANT INSERT ON public.webinar_series_registrations TO anon, authenticated;
GRANT ALL ON public.webinar_series_registrations TO service_role;
ALTER TABLE public.webinar_series_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can register" ON public.webinar_series_registrations FOR INSERT
  TO anon, authenticated WITH CHECK (
    length(email) <= 320 AND length(first_name) <= 100
    AND (last_name IS NULL OR length(last_name) <= 100)
  );
CREATE POLICY "Admins view registrations" ON public.webinar_series_registrations FOR SELECT
  TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage registrations" ON public.webinar_series_registrations FOR ALL
  TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

WITH s AS (
  INSERT INTO public.webinar_series (slug, title, subtitle, hero_supporting)
  VALUES (
    'funded-and-ready',
    'Funded and Ready: The DODD Provider Pause Financing Series',
    'Use the DODD pause season to prepare your provider business, understand your financing options, and become compliant, fundable, and ready for growth.',
    'The provider pause has created uncertainty, but uncertainty does not have to create inaction. This rotating webinar series is designed to help current providers, future providers, and independent providers understand what they may need to fund, how to prepare for funding conversations, and how to strengthen their compliance foundation before the provider window reopens.'
  )
  RETURNING id
)
INSERT INTO public.webinar_sessions
  (series_id, session_number, scheduled_at, title, focus_area, description)
SELECT s.id, v.n, v.dt, v.title, v.focus, v.descr
FROM s, (VALUES
  (1, '2026-07-14 19:00:00-04'::timestamptz, 'How to Fund Your DODD Provider Business During the Pause',
    'Series kickoff and funding overview',
    'Learn how the DODD pause creates a critical season for providers to assess funding needs, prepare their business structure, and understand the financing options available for startup, compliance, expansion, and sustainability.'),
  (2, '2026-07-28 19:00:00-04'::timestamptz, 'Startup Funding Options for Future and Current Providers',
    'Startup and expansion capital',
    'Explore practical funding options for future providers, current independent providers, and small agency owners who need capital to launch, stabilize, or expand services.'),
  (3, '2026-08-11 19:00:00-04'::timestamptz, 'How to Become Fundable Before the Provider Window Reopens',
    'Credit readiness',
    'Learn what lenders and funding partners may look for, including business banking, documentation, credit readiness, clean financial records, business structure, and compliance preparedness.'),
  (4, '2026-08-25 19:00:00-04'::timestamptz, 'Business Loans, SBA Options, and What Providers Need to Know',
    'SBA, microloans, and lenders',
    'Break down common loan options, SBA-related funding pathways, microloans, community lending programs, and what providers should prepare before applying.'),
  (5, '2026-09-08 19:00:00-04'::timestamptz, 'Grants, Local Funding, and Nontraditional Capital for Providers',
    'Grants and alternative funding',
    'Help providers understand grant possibilities, community-based funding, local business resources, workforce development supports, and the difference between realistic funding and misleading promises.'),
  (6, '2026-09-22 19:00:00-04'::timestamptz, 'Funding the Move from Independent Provider to Agency Model',
    'Independent provider to agency model transition',
    'Explore what it may cost to move from independent provider operations to an agency model, including staffing, payroll, insurance, policies, systems, documentation, and compliance infrastructure.'),
  (7, '2026-10-06 19:00:00-04'::timestamptz, 'How to Pay for Systems, Software, EVV, and Compliance Support',
    'Compliance systems and technology',
    'Show providers how to think about funding the tools and systems needed for documentation, EVV, billing, file storage, mock audits, compliance tracking, and operational readiness.'),
  (8, '2026-10-20 19:00:00-04'::timestamptz, 'Cash Flow Planning for DODD Providers During Uncertain Times',
    'Cash flow and sustainability',
    'Teach providers how to think through billing cycles, delayed payments, payroll, taxes, insurance, reserves, operating expenses, and financial sustainability during uncertain seasons.'),
  (9, '2026-11-03 19:00:00-05'::timestamptz, 'Your 90-Day Funding and Compliance Readiness Plan',
    'Capstone planning session',
    'Help attendees pull the entire series together by creating a 90-day action plan for funding, compliance, structure, documentation, technology, and business readiness.')
) AS v(n, dt, title, focus, descr);
