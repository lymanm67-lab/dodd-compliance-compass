import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export function useAgencySetupCompletion() {
  const { user, loading: authLoading } = useAuth();
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkCompletion = useCallback(async () => {
    // First check localStorage (works for both authenticated and anonymous users)
    const localComplete = localStorage.getItem("onboarding-complete");
    if (localComplete === "true") {
      setIsCompleted(true);
      setIsLoading(false);
      return;
    }

    // For authenticated users, also check database
    if (user) {
      try {
        const { data, error } = await supabase
          .from("agency_profiles")
          .select("id, setup_completed")
          .eq("user_id", user.id)
          .eq("setup_completed", true)
          .limit(1);

        if (!error && data && data.length > 0) {
          setIsCompleted(true);
          localStorage.setItem("onboarding-complete", "true");
        }
      } catch (err) {
        console.error("Error checking agency setup completion:", err);
      }
    }

    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    checkCompletion();
  }, [authLoading, checkCompletion]);

  // Recheck on visibility change (user might complete setup in another tab)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        checkCompletion();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", checkCompletion);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", checkCompletion);
    };
  }, [checkCompletion]);

  return { isCompleted, isLoading, refresh: checkCompletion };
}
