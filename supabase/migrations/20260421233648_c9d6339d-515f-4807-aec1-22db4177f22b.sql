-- Table to log non-admin attempts to open admin pages
CREATE TABLE public.admin_access_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT,
  attempted_path TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT 'missing_admin_role',
  user_roles TEXT[] NOT NULL DEFAULT '{}',
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_admin_access_attempts_user ON public.admin_access_attempts(user_id, created_at DESC);
CREATE INDEX idx_admin_access_attempts_created ON public.admin_access_attempts(created_at DESC);

ALTER TABLE public.admin_access_attempts ENABLE ROW LEVEL SECURITY;

-- Users may insert only their own attempt rows
CREATE POLICY "Users can log their own admin access attempts"
ON public.admin_access_attempts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users may read only their own attempts
CREATE POLICY "Users can view their own admin access attempts"
ON public.admin_access_attempts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Admins may read everyone's attempts
CREATE POLICY "Admins can view all admin access attempts"
ON public.admin_access_attempts
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));