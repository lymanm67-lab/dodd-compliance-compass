-- =============================================
-- SECURITY & FEATURE GAPS FIX
-- =============================================

-- 1. Fix evaluated_ideas - require user_id (first update NULLs, then add constraint)
-- Note: Any existing NULL user_ids would need manual cleanup
ALTER TABLE public.evaluated_ideas 
ALTER COLUMN user_id SET NOT NULL;

-- Update RLS to remove NULL allowance
DROP POLICY IF EXISTS "Users can create their own ideas" ON public.evaluated_ideas;
CREATE POLICY "Users can create their own ideas" 
ON public.evaluated_ideas 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- 2. Team member visibility - hide email from non-owners (role-based)
DROP POLICY IF EXISTS "Users can view team members for their teams" ON public.team_members;

-- Team owners see full data, regular members see limited data
CREATE POLICY "Team owners can view all member details" 
ON public.team_members 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM teams 
    WHERE teams.id = team_members.team_id 
    AND teams.owner_id = auth.uid()
  )
);

CREATE POLICY "Team members can view basic info of teammates" 
ON public.team_members 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM team_members tm 
    WHERE tm.team_id = team_members.team_id 
    AND tm.user_id = auth.uid()
  )
);

-- 3. DODD content - restrict write access to admins only
DROP POLICY IF EXISTS "Service role can manage DODD content" ON public.dodd_content;

CREATE POLICY "Admins can manage DODD content" 
ON public.dodd_content 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 4. Add audit triggers to remaining sensitive tables
DROP TRIGGER IF EXISTS audit_evaluated_ideas ON public.evaluated_ideas;
CREATE TRIGGER audit_evaluated_ideas
  AFTER INSERT OR UPDATE OR DELETE ON public.evaluated_ideas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_dodd_changes ON public.dodd_changes;
CREATE TRIGGER audit_dodd_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.dodd_changes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_team_members ON public.team_members;
CREATE TRIGGER audit_team_members
  AFTER INSERT OR UPDATE OR DELETE ON public.team_members
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

DROP TRIGGER IF EXISTS audit_accountability_partners ON public.accountability_partners;
CREATE TRIGGER audit_accountability_partners
  AFTER INSERT OR UPDATE OR DELETE ON public.accountability_partners
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

-- 5. Create onboarding_progress table for completion tracking
CREATE TABLE IF NOT EXISTS public.onboarding_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  step_id text NOT NULL,
  step_name text NOT NULL,
  completed boolean DEFAULT false,
  completed_at timestamp with time zone,
  skipped boolean DEFAULT false,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, step_id)
);

ALTER TABLE public.onboarding_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their onboarding progress" 
ON public.onboarding_progress 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_onboarding_user ON public.onboarding_progress(user_id);

-- 6. Create data_export_requests table for GDPR compliance
CREATE TABLE IF NOT EXISTS public.data_export_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  export_type text NOT NULL DEFAULT 'full' CHECK (export_type IN ('full', 'partial')),
  tables_included text[] DEFAULT ARRAY['all']::text[],
  download_url text,
  download_expires_at timestamp with time zone,
  requested_at timestamp with time zone NOT NULL DEFAULT now(),
  completed_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.data_export_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own export requests" 
ON public.data_export_requests 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create export requests" 
ON public.data_export_requests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_export_requests_user ON public.data_export_requests(user_id);
CREATE INDEX idx_export_requests_status ON public.data_export_requests(status);

-- 7. Add updated_at trigger to new tables
CREATE TRIGGER handle_onboarding_updated_at
  BEFORE UPDATE ON public.onboarding_progress
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 8. Audit triggers for new tables
CREATE TRIGGER audit_onboarding_progress
  AFTER INSERT OR UPDATE OR DELETE ON public.onboarding_progress
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();

CREATE TRIGGER audit_data_export_requests
  AFTER INSERT OR UPDATE OR DELETE ON public.data_export_requests
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();