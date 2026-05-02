import { useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTeams } from "@/hooks/useTeams";
import { TOGGLEABLE_FEATURES, isDefaultEnabled } from "@/config/toggleableFeatures";

interface FeaturePref {
  feature_key: string;
  enabled: boolean;
}

/**
 * Feature preferences hook.
 *
 * Resolution order (highest priority first):
 *   1. User override  (user_feature_preferences)
 *   2. Team default   (team_feature_defaults)
 *   3. Built-in default (true — opt-out model)
 *
 * Required features (auth, profile, HIPAA gate, etc.) are never in the registry
 * and `isFeatureEnabled` returns true for any unknown key, so untouched routes
 * keep working.
 */
export function useFeaturePreferences() {
  const { user } = useAuth();
  const { currentTeam, members } = useTeams();
  const queryClient = useQueryClient();

  const currentMember = useMemo(
    () => (user && members ? members.find((m) => m.user_id === user.id) : null),
    [user, members]
  );
  const isTeamAdmin = currentMember?.role === "owner" || currentMember?.role === "admin";

  // Personal overrides
  const userPrefsQuery = useQuery({
    queryKey: ["user-feature-prefs", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<FeaturePref[]> => {
      const { data, error } = await supabase
        .from("user_feature_preferences")
        .select("feature_key, enabled")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  // Team defaults
  const teamDefaultsQuery = useQuery({
    queryKey: ["team-feature-defaults", currentTeam?.id],
    enabled: !!currentTeam,
    queryFn: async (): Promise<FeaturePref[]> => {
      const { data, error } = await supabase
        .from("team_feature_defaults")
        .select("feature_key, enabled")
        .eq("team_id", currentTeam!.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  const userMap = useMemo(() => {
    const m = new Map<string, boolean>();
    userPrefsQuery.data?.forEach((p) => m.set(p.feature_key, p.enabled));
    return m;
  }, [userPrefsQuery.data]);

  const teamMap = useMemo(() => {
    const m = new Map<string, boolean>();
    teamDefaultsQuery.data?.forEach((p) => m.set(p.feature_key, p.enabled));
    return m;
  }, [teamDefaultsQuery.data]);

  const isFeatureEnabled = useCallback(
    (routePath: string): boolean => {
      // Find the toggleable feature whose key prefixes the route
      const feature = TOGGLEABLE_FEATURES.find(
        (f) => routePath === f.key || routePath.startsWith(f.key + "/")
      );
      if (!feature) return true; // unknown / non-toggleable → always visible
      // Explicit overrides win
      if (userMap.has(feature.key)) return userMap.get(feature.key)!;
      if (teamMap.has(feature.key)) return teamMap.get(feature.key)!;
      // Tiered default: essentials ON, packs/power OFF until pinned
      return isDefaultEnabled(feature);
    },
    [userMap, teamMap]
  );

  // Toggle a personal preference
  const toggleFeature = useMutation({
    mutationFn: async ({ key, enabled }: { key: string; enabled: boolean }) => {
      if (!user) throw new Error("Not signed in");
      const { error } = await supabase
        .from("user_feature_preferences")
        .upsert(
          { user_id: user.id, feature_key: key, enabled },
          { onConflict: "user_id,feature_key" }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-feature-prefs", user?.id] });
    },
  });

  // Reset all personal overrides
  const resetUserPrefs = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not signed in");
      const { error } = await supabase
        .from("user_feature_preferences")
        .delete()
        .eq("user_id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-feature-prefs", user?.id] });
    },
  });

  // Set a team default (admins only)
  const setTeamDefault = useMutation({
    mutationFn: async ({ key, enabled }: { key: string; enabled: boolean }) => {
      if (!currentTeam) throw new Error("No team selected");
      if (!isTeamAdmin) throw new Error("Only team admins can set defaults");
      const { error } = await supabase
        .from("team_feature_defaults")
        .upsert(
          {
            team_id: currentTeam.id,
            feature_key: key,
            enabled,
            set_by: user?.id ?? null,
          },
          { onConflict: "team_id,feature_key" }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-feature-defaults", currentTeam?.id] });
    },
  });

  return {
    isFeatureEnabled,
    userOverrides: userMap,
    teamDefaults: teamMap,
    toggleFeature: toggleFeature.mutate,
    resetUserPrefs: resetUserPrefs.mutate,
    setTeamDefault: setTeamDefault.mutate,
    isTeamAdmin,
    hasTeam: !!currentTeam,
    teamName: currentTeam?.name,
    isLoading: userPrefsQuery.isLoading || (!!currentTeam && teamDefaultsQuery.isLoading),
  };
}
