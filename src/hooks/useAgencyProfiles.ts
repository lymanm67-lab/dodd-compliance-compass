import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ProviderTypeId, PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { toast } from "sonner";

export interface AgencyProfile {
  id: string;
  user_id: string;
  profile_name: string;
  provider_type: ProviderTypeId;
  is_primary: boolean;
  setup_completed: boolean;
  setup_data: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export function useAgencyProfiles() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<AgencyProfile[]>([]);
  const [activeProfile, setActiveProfileState] = useState<AgencyProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load profiles from database
  const loadProfiles = useCallback(async () => {
    if (!user) {
      // Load from localStorage for anonymous users
      const stored = localStorage.getItem("agency-profiles");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setProfiles(parsed);
          const primary = parsed.find((p: AgencyProfile) => p.is_primary) || parsed[0];
          setActiveProfileState(primary || null);
        } catch (e) {
          console.error("Error parsing stored profiles:", e);
        }
      }
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("agency_profiles")
        .select("*")
        .eq("user_id", user.id)
        .order("is_primary", { ascending: false })
        .order("created_at", { ascending: true });

      if (error) throw error;

      const typedProfiles = (data || []).map(p => ({
        ...p,
        provider_type: p.provider_type as ProviderTypeId,
        setup_data: p.setup_data as Record<string, any>
      }));

      setProfiles(typedProfiles);
      
      // Set active profile (primary first, or most recent)
      const primary = typedProfiles.find(p => p.is_primary) || typedProfiles[0];
      setActiveProfileState(primary || null);
    } catch (err) {
      console.error("Error loading agency profiles:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // Create a new profile
  const createProfile = useCallback(async (
    profileName: string,
    providerType: ProviderTypeId,
    setupData: Record<string, any> = {},
    setAsPrimary: boolean = false
  ): Promise<AgencyProfile | null> => {
    const newProfile: Partial<AgencyProfile> = {
      profile_name: profileName,
      provider_type: providerType,
      is_primary: setAsPrimary || profiles.length === 0,
      setup_completed: false,
      setup_data: setupData,
    };

    if (!user) {
      // Store in localStorage for anonymous users
      const id = `local-${Date.now()}`;
      const fullProfile = {
        ...newProfile,
        id,
        user_id: "anonymous",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as AgencyProfile;

      const updatedProfiles = setAsPrimary
        ? [fullProfile, ...profiles.map(p => ({ ...p, is_primary: false }))]
        : [...profiles, fullProfile];

      setProfiles(updatedProfiles);
      localStorage.setItem("agency-profiles", JSON.stringify(updatedProfiles));
      
      if (fullProfile.is_primary) {
        setActiveProfileState(fullProfile);
      }
      
      return fullProfile;
    }

    try {
      // If setting as primary, unset other primaries first
      if (setAsPrimary && profiles.length > 0) {
        await supabase
          .from("agency_profiles")
          .update({ is_primary: false })
          .eq("user_id", user.id);
      }

      const { data, error } = await supabase
        .from("agency_profiles")
        .insert({
          profile_name: newProfile.profile_name!,
          provider_type: newProfile.provider_type!,
          is_primary: newProfile.is_primary,
          setup_completed: newProfile.setup_completed,
          setup_data: newProfile.setup_data,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      const typedProfile = {
        ...data,
        provider_type: data.provider_type as ProviderTypeId,
        setup_data: data.setup_data as Record<string, any>
      };

      await loadProfiles();
      return typedProfile;
    } catch (err) {
      console.error("Error creating profile:", err);
      toast.error("Failed to create profile");
      return null;
    }
  }, [user, profiles, loadProfiles]);

  // Update a profile
  const updateProfile = useCallback(async (
    profileId: string,
    updates: Partial<Pick<AgencyProfile, "profile_name" | "setup_data" | "setup_completed" | "is_primary">>
  ): Promise<boolean> => {
    if (!user) {
      // Update localStorage for anonymous users
      const updatedProfiles = profiles.map(p => 
        p.id === profileId 
          ? { ...p, ...updates, updated_at: new Date().toISOString() }
          : updates.is_primary ? { ...p, is_primary: false } : p
      );
      setProfiles(updatedProfiles);
      localStorage.setItem("agency-profiles", JSON.stringify(updatedProfiles));
      
      const updated = updatedProfiles.find(p => p.id === profileId);
      if (updated && (updated.is_primary || activeProfile?.id === profileId)) {
        setActiveProfileState(updated);
      }
      return true;
    }

    try {
      // If setting as primary, unset other primaries first
      if (updates.is_primary) {
        await supabase
          .from("agency_profiles")
          .update({ is_primary: false })
          .eq("user_id", user.id)
          .neq("id", profileId);
      }

      const { error } = await supabase
        .from("agency_profiles")
        .update(updates)
        .eq("id", profileId)
        .eq("user_id", user.id);

      if (error) throw error;

      await loadProfiles();
      return true;
    } catch (err) {
      console.error("Error updating profile:", err);
      toast.error("Failed to update profile");
      return false;
    }
  }, [user, profiles, activeProfile, loadProfiles]);

  // Delete a profile
  const deleteProfile = useCallback(async (profileId: string): Promise<boolean> => {
    if (profiles.length <= 1) {
      toast.error("Cannot delete your only profile");
      return false;
    }

    if (!user) {
      const updatedProfiles = profiles.filter(p => p.id !== profileId);
      // If deleting the primary, make another one primary
      if (profiles.find(p => p.id === profileId)?.is_primary && updatedProfiles.length > 0) {
        updatedProfiles[0].is_primary = true;
      }
      setProfiles(updatedProfiles);
      localStorage.setItem("agency-profiles", JSON.stringify(updatedProfiles));
      
      if (activeProfile?.id === profileId) {
        setActiveProfileState(updatedProfiles[0] || null);
      }
      return true;
    }

    try {
      const wasActive = activeProfile?.id === profileId;
      const wasPrimary = profiles.find(p => p.id === profileId)?.is_primary;

      const { error } = await supabase
        .from("agency_profiles")
        .delete()
        .eq("id", profileId)
        .eq("user_id", user.id);

      if (error) throw error;

      // If deleting the primary, make another one primary
      if (wasPrimary) {
        const remaining = profiles.filter(p => p.id !== profileId);
        if (remaining.length > 0) {
          await supabase
            .from("agency_profiles")
            .update({ is_primary: true })
            .eq("id", remaining[0].id);
        }
      }

      await loadProfiles();
      toast.success("Profile deleted");
      return true;
    } catch (err) {
      console.error("Error deleting profile:", err);
      toast.error("Failed to delete profile");
      return false;
    }
  }, [user, profiles, activeProfile, loadProfiles]);

  // Switch active profile
  const setActiveProfile = useCallback((profile: AgencyProfile | null) => {
    setActiveProfileState(profile);
    if (profile) {
      localStorage.setItem("active-profile-id", profile.id);
      localStorage.setItem("selected-provider-type", profile.provider_type);
    }
  }, []);

  return {
    profiles,
    activeProfile,
    isLoading,
    createProfile,
    updateProfile,
    deleteProfile,
    setActiveProfile,
    refreshProfiles: loadProfiles,
    hasMultipleProfiles: profiles.length > 1,
  };
}
