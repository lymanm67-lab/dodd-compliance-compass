import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { gamePlanPhases } from "@/data/gamePlanContent";

// Detect iOS for special handling
const isIOS = typeof navigator !== 'undefined' && 
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || 
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

export interface JourneyCompletionStatus {
  snapshot: boolean;
  "site-prep": boolean;
  "game-plan": boolean;
  training: boolean;
  certifications: boolean;
  success: boolean;
}

// Helper functions to check localStorage completion status
const checkLocalSnapshotComplete = () => !!localStorage.getItem("complianceResults");

const checkLocalSitePrepComplete = () => {
  if (localStorage.getItem("sitePrepComplete") === "true") return true;
  
  const states = localStorage.getItem("sitePrepStates");
  if (states) {
    try {
      const parsed = JSON.parse(states);
      const completed = parsed.filter((s: { status: string }) => s.status === "done").length;
      const total = parsed.length || 1;
      if (completed >= 15 || (completed / total) >= 0.8) return true;
    } catch {
      // Continue
    }
  }
  
  const legacyStates = localStorage.getItem("fdc_sitePrep");
  if (legacyStates) {
    try {
      const parsed = JSON.parse(legacyStates);
      const completed = parsed.filter((s: { status: string }) => s.status === "done").length;
      const total = parsed.length || 1;
      if (completed >= 15 || (completed / total) >= 0.8) return true;
    } catch {
      // Continue
    }
  }
  
  return false;
};

const checkLocalGamePlanComplete = () => {
  if (localStorage.getItem("gamePlanComplete") === "true") return true;
  
  const progress = localStorage.getItem("gamePlanProgress");
  if (!progress) return false;
  try {
    const parsed = JSON.parse(progress);
    const completed = parsed.completedTasks?.length || 0;
    // Canonical total task count comes from the content source of truth.
    const total = gamePlanPhases.reduce(
      (sum, phase) => sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0),
      0
    );

    // If they truly completed everything, lock it in.
    if (total > 0 && completed >= total) {
      localStorage.setItem("gamePlanComplete", "true");
      return true;
    }

    // Otherwise, consider complete if a significant portion is done.
    return completed >= 12 || (total > 0 && (completed / total) >= 0.5);
  } catch {
    return false;
  }
};

const checkLocalTrainingComplete = () => {
  const statuses = localStorage.getItem("trainingStatuses");
  if (!statuses) return false;
  try {
    const parsed = JSON.parse(statuses);
    return parsed.length >= 5;
  } catch {
    return false;
  }
};

export function useJourneyCompletion() {
  const { user } = useAuth();
  const [completionStatus, setCompletionStatus] = useState<JourneyCompletionStatus>({
    snapshot: false,
    "site-prep": false,
    "game-plan": false,
    training: false,
    certifications: false,
    success: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const lastCheckRef = useRef<number>(0);

  const checkCompletion = useCallback(async (force = false) => {
    // Debounce rapid calls (especially on iOS) unless forced
    const now = Date.now();
    if (!force && now - lastCheckRef.current < 500) return;
    lastCheckRef.current = now;
    
    console.log("[useJourneyCompletion] Checking completion status", { force, isIOS, userId: user?.id });
    
    // Start with localStorage checks (works for both logged-in and anonymous users)
    let snapshot = checkLocalSnapshotComplete();
    let sitePrepComplete = checkLocalSitePrepComplete();
    let gamePlanComplete = checkLocalGamePlanComplete();
    let trainingComplete = checkLocalTrainingComplete();
    
    console.log("[useJourneyCompletion] Local storage status", { snapshot, sitePrepComplete, gamePlanComplete, trainingComplete });

    // For logged-in users, also check the database (always on iOS to bypass stale cache)
    if (user) {
      try {
        // Check snapshot in database
        const { data: snapshotData } = await supabase
          .from("snapshot_results")
          .select("id")
          .eq("user_id", user.id)
          .limit(1);
        
        if (snapshotData && snapshotData.length > 0) {
          snapshot = true;
          // Also set localStorage flag for faster future checks
          localStorage.setItem("complianceResults", "db-synced");
        }

        // Check site prep in database
        const { data: sitePrepData } = await supabase
          .from("site_prep_progress")
          .select("status")
          .eq("user_id", user.id);
        
        if (sitePrepData && sitePrepData.length > 0) {
          const completed = sitePrepData.filter(s => s.status === "done").length;
          const total = sitePrepData.length || 1;
          if (completed >= 15 || (completed / total) >= 0.8) {
            sitePrepComplete = true;
            localStorage.setItem("sitePrepComplete", "true");
          }
        }

        // Check game plan progress in database (primary table)
        const { data: gamePlanProgressData } = await supabase
          .from("game_plan_progress")
          .select("completed_tasks")
          .eq("user_id", user.id)
          .maybeSingle();
        
        if (gamePlanProgressData?.completed_tasks) {
          const completedCount = gamePlanProgressData.completed_tasks.length;
          const total = gamePlanPhases.reduce(
            (sum, phase) => sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0),
            0
          );
          if (completedCount >= 12 || (total > 0 && (completedCount / total) >= 0.5)) {
            gamePlanComplete = true;
            localStorage.setItem("gamePlanComplete", "true");
          }
        }
        
        // Also check agency startup progress (legacy/alternative table)
        if (!gamePlanComplete) {
          const { data: agencyData } = await supabase
            .from("agency_startup_progress")
            .select("completed")
            .eq("user_id", user.id);
          
          if (agencyData && agencyData.length > 0) {
            const completed = agencyData.filter(s => s.completed).length;
            const total = agencyData.length || 1;
            if (completed >= 15 || (completed / total) >= 0.8) {
              gamePlanComplete = true;
              localStorage.setItem("gamePlanComplete", "true");
            }
          }
        }

        // Check staff training completions
        const { data: trainingData } = await supabase
          .from("staff_training_completions")
          .select("id")
          .eq("user_id", user.id);
        
        if (trainingData && trainingData.length >= 5) {
          trainingComplete = true;
        }

      } catch (error) {
        console.error("Error checking database completion:", error);
      }
    }

    setCompletionStatus({
      snapshot,
      "site-prep": sitePrepComplete,
      "game-plan": gamePlanComplete,
      training: trainingComplete,
      certifications: false, // Not yet implemented
      success: false, // Requires all others
    });
    
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    checkCompletion();

    // Listen for storage events
    const handleStorageChange = () => checkCompletion();
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("snapshotCompleted", handleStorageChange);
    window.addEventListener("sitePrepCompleted", handleStorageChange);
    window.addEventListener("gamePlanCompleted", handleStorageChange);
    window.addEventListener("focus", handleStorageChange);

    // iOS-specific: aggressive refresh when app becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("[useJourneyCompletion] App became visible - forcing refresh (iOS:", isIOS, ")");
        // Always force refresh when becoming visible, not just on iOS
        checkCompletion(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Also refresh on pageshow (handles iOS back-forward cache)
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        console.log("[useJourneyCompletion] Page restored from bfcache - forcing refresh");
        checkCompletion(true);
      }
    };
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("snapshotCompleted", handleStorageChange);
      window.removeEventListener("sitePrepCompleted", handleStorageChange);
      window.removeEventListener("gamePlanCompleted", handleStorageChange);
      window.removeEventListener("focus", handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow as EventListener);
    };
  }, [checkCompletion]);

  const refresh = useCallback(() => {
    checkCompletion();
  }, [checkCompletion]);

  return { completionStatus, isLoading, refresh };
}
