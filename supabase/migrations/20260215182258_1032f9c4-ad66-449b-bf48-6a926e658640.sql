
-- ============================================================
-- 1. Rate-limiting function
-- ============================================================
CREATE OR REPLACE FUNCTION public.check_insert_rate_limit(
  _table_name text,
  _ip_identifier text,
  _max_per_hour int DEFAULT 10
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recent_count int;
BEGIN
  SELECT count(*) INTO recent_count
  FROM public.audit_logs
  WHERE table_name = _table_name
    AND ip_address = _ip_identifier
    AND created_at > now() - interval '1 hour';
  RETURN recent_count < _max_per_hour;
END;
$$;

-- ============================================================
-- 2. Hardened INSERT policies with field validation
-- ============================================================

DROP POLICY IF EXISTS "Anyone can submit survey anonymously" ON public.dsp_compensation_surveys;
CREATE POLICY "Validated anonymous survey submissions"
ON public.dsp_compensation_surveys FOR INSERT
WITH CHECK (
  hourly_wage_avg > 0 AND hourly_wage_min > 0 AND hourly_wage_max > 0
  AND hourly_wage_min <= hourly_wage_avg AND hourly_wage_avg <= hourly_wage_max
  AND length(county) > 0 AND length(region) > 0
);

DROP POLICY IF EXISTS "Allow anonymous inserts for link tracking" ON public.email_link_clicks;
CREATE POLICY "Validated anonymous link click tracking"
ON public.email_link_clicks FOR INSERT
WITH CHECK (
  campaign IS NOT NULL AND link_url IS NOT NULL AND length(link_url) < 2048
);

DROP POLICY IF EXISTS "Allow anonymous inserts for open tracking" ON public.email_opens;
CREATE POLICY "Validated anonymous email open tracking"
ON public.email_opens FOR INSERT
WITH CHECK (
  campaign IS NOT NULL AND email IS NOT NULL AND length(email) < 255
);

DROP POLICY IF EXISTS "Allow insert for email preferences" ON public.email_preferences;
CREATE POLICY "Validated email preferences insert"
ON public.email_preferences FOR INSERT
WITH CHECK (
  email IS NOT NULL AND length(email) BETWEEN 5 AND 255
  AND email ~ '^[^@]+@[^@]+\.[^@]+$'
);

DROP POLICY IF EXISTS "Anyone can submit FAQ questions" ON public.faq_submissions;
CREATE POLICY "Validated FAQ submissions"
ON public.faq_submissions FOR INSERT
WITH CHECK (
  question IS NOT NULL AND length(question) BETWEEN 10 AND 2000
);

DROP POLICY IF EXISTS "Anyone can signup for group coaching" ON public.group_coaching_signups;
CREATE POLICY "Validated group coaching signups"
ON public.group_coaching_signups FOR INSERT
WITH CHECK (
  name IS NOT NULL AND length(name) BETWEEN 2 AND 200
  AND email IS NOT NULL AND length(email) BETWEEN 5 AND 255
  AND email ~ '^[^@]+@[^@]+\.[^@]+$'
);

DROP POLICY IF EXISTS "Anyone can create bookings" ON public.meeting_bookings;
CREATE POLICY "Validated meeting bookings"
ON public.meeting_bookings FOR INSERT
WITH CHECK (
  host_user_id IS NOT NULL
  AND guest_name IS NOT NULL AND length(guest_name) BETWEEN 2 AND 200
  AND guest_email IS NOT NULL AND length(guest_email) BETWEEN 5 AND 255
  AND guest_email ~ '^[^@]+@[^@]+\.[^@]+$'
);

DROP POLICY IF EXISTS "Anyone can create service interest leads" ON public.service_interest_leads;
CREATE POLICY "Validated service interest leads"
ON public.service_interest_leads FOR INSERT
WITH CHECK (
  provider_user_id IS NOT NULL
  AND contact_name IS NOT NULL AND length(contact_name) BETWEEN 2 AND 200
);

DROP POLICY IF EXISTS "Anyone can register for webinars" ON public.webinar_registrations;
CREATE POLICY "Validated webinar registrations"
ON public.webinar_registrations FOR INSERT
WITH CHECK (
  name IS NOT NULL AND length(name) BETWEEN 2 AND 200
  AND email IS NOT NULL AND length(email) BETWEEN 5 AND 255
  AND email ~ '^[^@]+@[^@]+\.[^@]+$'
);

-- ============================================================
-- 3. Performance indexes (only tables with user_id confirmed)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_evv_visits_user_created ON public.evv_visits(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_evv_clients_user_created ON public.evv_clients(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_billing_claims_user_created ON public.billing_claims(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_documents_user_created ON public.documents(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_compliance_events_user_created ON public.compliance_events(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ehr_individuals_user_created ON public.ehr_individuals(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ehr_progress_notes_user_created ON public.ehr_progress_notes(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ehr_care_plans_user_created ON public.ehr_care_plans(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_digital_labor_tasks_user_created ON public.digital_labor_tasks(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_digital_labor_runs_user_created ON public.digital_labor_runs(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_agency_startup_progress_user_created ON public.agency_startup_progress(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created ON public.audit_logs(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_ip ON public.audit_logs(table_name, ip_address, created_at);
CREATE INDEX IF NOT EXISTS idx_leads_created ON public.leads(created_at);
CREATE INDEX IF NOT EXISTS idx_email_campaigns_user_created ON public.email_campaigns(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_consultant_client_records_user ON public.consultant_client_records(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_iwill_commitments_user_created ON public.iwill_commitments(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_staff_certifications_staff ON public.staff_certifications(staff_id, created_at);
