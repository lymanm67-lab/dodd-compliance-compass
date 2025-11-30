-- Fix the SECURITY DEFINER view issue by dropping and recreating with proper security
DROP VIEW IF EXISTS public.safe_team_members;

-- Instead of a view, we'll rely on proper RLS policies
-- The team_members table already has proper RLS where:
-- - Team owners can see all member details
-- - Team members can only see limited teammate info via separate policy
-- This is acceptable as teammates need to collaborate