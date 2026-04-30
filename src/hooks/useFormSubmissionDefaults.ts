import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface FormSubmissionDefaults {
  submitterName: string;
  submitterEmail: string;
  agencyName: string;
  supervisorName: string;
  supervisorEmail: string;
  loaded: boolean;
}

/**
 * Pre-populates form submitter info from the user's auth profile and primary
 * agency profile. Falls back gracefully if no agency profile exists.
 */
export function useFormSubmissionDefaults(): FormSubmissionDefaults {
  const { user } = useAuth();
  const [state, setState] = useState<FormSubmissionDefaults>({
    submitterName: "",
    submitterEmail: "",
    agencyName: "",
    supervisorName: "",
    supervisorEmail: "",
    loaded: false,
  });

  useEffect(() => {
    if (!user) {
      setState((s) => ({ ...s, loaded: true }));
      return;
    }
    let active = true;

    const meta = (user.user_metadata || {}) as Record<string, any>;
    const submitterName =
      meta.full_name ||
      meta.name ||
      [meta.first_name, meta.last_name].filter(Boolean).join(" ") ||
      user.email?.split("@")[0] ||
      "";

    (async () => {
      const { data } = await supabase
        .from("agency_profiles")
        .select("profile_name, setup_data, is_primary")
        .eq("user_id", user.id)
        .order("is_primary", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      const setup = (data?.setup_data || {}) as Record<string, any>;
      setState({
        submitterName,
        submitterEmail: user.email || "",
        agencyName: data?.profile_name || setup.agency_name || setup.business_name || "",
        supervisorName: setup.supervisor_name || setup.qa_lead_name || "",
        supervisorEmail: setup.supervisor_email || setup.qa_lead_email || "",
        loaded: true,
      });
    })();

    return () => {
      active = false;
    };
  }, [user]);

  return state;
}
