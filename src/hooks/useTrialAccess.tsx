import { useSubscription } from "@/hooks/useSubscription";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface TrialAccessState {
  isTrialUser: boolean;
  isTrialOwner: boolean;
  trialExpired: boolean;
  daysRemaining: number;
  trialEnd: string | null;
  memberCount: number;
  agencyName: string | null;
  trialId: string | null;
  trialTier: string | null;
  loading: boolean;
}


export function useTrialAccess(): TrialAccessState {
  const { user } = useAuth();
  const { loading: subLoading } = useSubscription();
  const [state, setState] = useState<TrialAccessState>({
    isTrialUser: false,
    isTrialOwner: false,
    trialExpired: false,
    daysRemaining: 0,
    trialEnd: null,
    memberCount: 0,
    agencyName: null,
    trialId: null,
    trialTier: null,
    loading: true,
  });


  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user) {
        setState((s) => ({ ...s, loading: false, isTrialUser: false }));
        return;
      }
      try {
        const { data: sess } = await supabase.auth.getSession();
        const tok = sess.session?.access_token;
        if (!tok) {
          setState((s) => ({ ...s, loading: false }));
          return;
        }
        const { data } = await supabase.functions.invoke("check-subscription", {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (cancelled || !data) return;
        setState({
          isTrialUser: !!data.is_enterprise_trial && !data.trial_expired,
          isTrialOwner: data.trial_role === "owner",
          trialExpired: !!data.trial_expired,
          daysRemaining: data.trial_days_remaining ?? 0,
          trialEnd: data.trial_end ?? null,
          memberCount: data.trial_member_count ?? 0,
          agencyName: data.trial_agency_name ?? null,
          trialId: data.trial_id ?? null,
          trialTier: data.trial_tier ?? null,
          loading: false,

        });
      } catch {
        if (!cancelled) setState((s) => ({ ...s, loading: false }));
      }
    }
    load();
    return () => { cancelled = true; };
  }, [user, subLoading]);

  return state;
}
