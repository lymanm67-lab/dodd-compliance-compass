-- Audit log table for role changes
CREATE TABLE public.role_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  target_user_id UUID NOT NULL,
  role app_role NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('granted', 'revoked')),
  actor_user_id UUID,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.role_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view the audit log
CREATE POLICY "Admins can view role audit log"
  ON public.role_audit_log FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- No one can insert/update/delete via API — only the trigger writes (SECURITY DEFINER)
-- (No INSERT/UPDATE/DELETE policies = blocked by default with RLS enabled)

CREATE INDEX idx_role_audit_target ON public.role_audit_log(target_user_id, created_at DESC);
CREATE INDEX idx_role_audit_actor ON public.role_audit_log(actor_user_id, created_at DESC);

-- Trigger function to automatically log role changes
CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.role_audit_log (
      target_user_id, role, action, actor_user_id, new_data
    ) VALUES (
      NEW.user_id, NEW.role, 'granted', auth.uid(), to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.role_audit_log (
      target_user_id, role, action, actor_user_id, old_data
    ) VALUES (
      OLD.user_id, OLD.role, 'revoked', auth.uid(), to_jsonb(OLD)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Attach trigger to user_roles
CREATE TRIGGER user_roles_audit_trigger
AFTER INSERT OR DELETE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.log_role_change();