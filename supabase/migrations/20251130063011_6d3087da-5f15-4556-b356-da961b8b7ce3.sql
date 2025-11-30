-- =============================================
-- SECURITY FIX: Tighten RLS and Add Audit Logging
-- =============================================

-- 1. Fix snapshot_results RLS - require authenticated user_id match only
DROP POLICY IF EXISTS "Users can view their own snapshot results" ON public.snapshot_results;

CREATE POLICY "Users can view their own snapshot results" 
ON public.snapshot_results 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Update insert policy to always require user_id when authenticated
DROP POLICY IF EXISTS "Users can insert their own snapshot results" ON public.snapshot_results;

CREATE POLICY "Authenticated users can insert snapshot results" 
ON public.snapshot_results 
FOR INSERT 
WITH CHECK (
  (auth.uid() IS NOT NULL AND auth.uid() = user_id) OR 
  (auth.uid() IS NULL AND user_id IS NULL)
);

-- 2. Create audit_logs table for tracking sensitive operations
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  record_id uuid,
  action text NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data jsonb,
  new_data jsonb,
  user_id uuid,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on audit_logs - only admins can read, system can write
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs" 
ON public.audit_logs 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can insert audit logs" 
ON public.audit_logs 
FOR INSERT 
WITH CHECK (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON public.audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- 3. Create audit trigger function
CREATE OR REPLACE FUNCTION public.audit_trigger_func()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, new_data, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_logs (table_name, record_id, action, old_data, user_id)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), auth.uid());
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 4. Add audit triggers to sensitive tables
-- Documents table (contains uploaded files)
DROP TRIGGER IF EXISTS audit_documents ON public.documents;
CREATE TRIGGER audit_documents
  AFTER INSERT OR UPDATE OR DELETE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Staff members (contains PII)
DROP TRIGGER IF EXISTS audit_staff_members ON public.staff_members;
CREATE TRIGGER audit_staff_members
  AFTER INSERT OR UPDATE OR DELETE ON public.staff_members
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Staff certifications
DROP TRIGGER IF EXISTS audit_staff_certifications ON public.staff_certifications;
CREATE TRIGGER audit_staff_certifications
  AFTER INSERT OR UPDATE OR DELETE ON public.staff_certifications
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Consulting clients (contains business relationships)
DROP TRIGGER IF EXISTS audit_consulting_clients ON public.consulting_clients;
CREATE TRIGGER audit_consulting_clients
  AFTER INSERT OR UPDATE OR DELETE ON public.consulting_clients
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- User roles (security critical)
DROP TRIGGER IF EXISTS audit_user_roles ON public.user_roles;
CREATE TRIGGER audit_user_roles
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- Leads (business critical data)
DROP TRIGGER IF EXISTS audit_leads ON public.leads;
CREATE TRIGGER audit_leads
  AFTER INSERT OR UPDATE OR DELETE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- 5. Add retention policy comment (manual cleanup recommended)
COMMENT ON TABLE public.audit_logs IS 'Audit trail for sensitive operations. Recommended: Set up scheduled cleanup for logs older than 90 days.';