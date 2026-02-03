-- Add audit trigger for PHI table (ehr_individuals) to capture all access
-- This ensures compliance with HIPAA audit requirements

-- Create trigger for INSERT operations
DROP TRIGGER IF EXISTS audit_ehr_individuals_insert ON public.ehr_individuals;
CREATE TRIGGER audit_ehr_individuals_insert
  AFTER INSERT ON public.ehr_individuals
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Create trigger for UPDATE operations
DROP TRIGGER IF EXISTS audit_ehr_individuals_update ON public.ehr_individuals;
CREATE TRIGGER audit_ehr_individuals_update
  AFTER UPDATE ON public.ehr_individuals
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Create trigger for DELETE operations
DROP TRIGGER IF EXISTS audit_ehr_individuals_delete ON public.ehr_individuals;
CREATE TRIGGER audit_ehr_individuals_delete
  AFTER DELETE ON public.ehr_individuals
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Also add audit triggers for related PHI tables
-- ehr_assessments
DROP TRIGGER IF EXISTS audit_ehr_assessments_insert ON public.ehr_assessments;
CREATE TRIGGER audit_ehr_assessments_insert
  AFTER INSERT ON public.ehr_assessments
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_ehr_assessments_update ON public.ehr_assessments;
CREATE TRIGGER audit_ehr_assessments_update
  AFTER UPDATE ON public.ehr_assessments
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_ehr_assessments_delete ON public.ehr_assessments;
CREATE TRIGGER audit_ehr_assessments_delete
  AFTER DELETE ON public.ehr_assessments
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- ehr_care_plans
DROP TRIGGER IF EXISTS audit_ehr_care_plans_insert ON public.ehr_care_plans;
CREATE TRIGGER audit_ehr_care_plans_insert
  AFTER INSERT ON public.ehr_care_plans
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_ehr_care_plans_update ON public.ehr_care_plans;
CREATE TRIGGER audit_ehr_care_plans_update
  AFTER UPDATE ON public.ehr_care_plans
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_ehr_care_plans_delete ON public.ehr_care_plans;
CREATE TRIGGER audit_ehr_care_plans_delete
  AFTER DELETE ON public.ehr_care_plans
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- ehr_progress_notes
DROP TRIGGER IF EXISTS audit_ehr_progress_notes_insert ON public.ehr_progress_notes;
CREATE TRIGGER audit_ehr_progress_notes_insert
  AFTER INSERT ON public.ehr_progress_notes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_ehr_progress_notes_update ON public.ehr_progress_notes;
CREATE TRIGGER audit_ehr_progress_notes_update
  AFTER UPDATE ON public.ehr_progress_notes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_ehr_progress_notes_delete ON public.ehr_progress_notes;
CREATE TRIGGER audit_ehr_progress_notes_delete
  AFTER DELETE ON public.ehr_progress_notes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();