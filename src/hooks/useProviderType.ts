import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { ProviderTypeId } from "@/constants/providerTypes";

interface ProviderTypeState {
  providerType: ProviderTypeId | null;
  isLoading: boolean;
  /** Whether user has explicitly chosen "show all" */
  showAllPages: boolean;
}

/**
 * Returns the user's active (primary) provider type from agency_profiles.
 * Used to filter navigation and personalize the experience.
 */
export function useProviderType() {
  const { user } = useAuth();
  const [state, setState] = useState<ProviderTypeState>({
    providerType: null,
    isLoading: true,
    showAllPages: false,
  });

  const fetchProviderType = useCallback(async () => {
    if (!user) {
      setState({ providerType: null, isLoading: false, showAllPages: false });
      return;
    }

    try {
      // Get the primary agency profile
      const { data, error } = await supabase
        .from("agency_profiles")
        .select("provider_type")
        .eq("user_id", user.id)
        .eq("is_primary", true)
        .maybeSingle();

      if (error) throw error;

      const providerType = data?.provider_type as ProviderTypeId | null;
      
      // Check localStorage for "show all" preference
      const showAll = localStorage.getItem(`focusos-show-all-pages-${user.id}`) === "true";

      setState({
        providerType: providerType ?? null,
        isLoading: false,
        showAllPages: showAll,
      });
    } catch (error) {
      console.error("Error fetching provider type:", error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [user]);

  useEffect(() => {
    fetchProviderType();
  }, [fetchProviderType]);

  const setShowAllPages = useCallback((showAll: boolean) => {
    if (user) {
      localStorage.setItem(`focusos-show-all-pages-${user.id}`, String(showAll));
    }
    setState(prev => ({ ...prev, showAllPages: showAll }));
  }, [user]);

  /** The effective provider type considering the "show all" override or consultant role */
  const effectiveProviderType = state.showAllPages || state.providerType === "consultant" ? null : state.providerType;

  return {
    providerType: state.providerType,
    effectiveProviderType,
    isLoading: state.isLoading,
    showAllPages: state.showAllPages,
    setShowAllPages,
    refetch: fetchProviderType,
  };
}
