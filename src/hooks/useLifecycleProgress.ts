import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type ProgressType = "sustaining-checklist" | "succession-checklist" | "streak";

interface StreakData {
  streak: number;
  lastActivity: string | null;
}

export function useLifecycleProgress(progressType: ProgressType) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const localStorageKey = progressType === "streak" 
    ? "lifecycle-streak" 
    : `${progressType.replace("-checklist", "")}-agency-checklist`;


  // Load progress from database or localStorage
  const loadProgress = useCallback(async (): Promise<string[] | StreakData> => {
    if (user) {
      try {
        const { data, error } = await (supabase
          .from("lifecycle_progress" as any)
          .select("progress_data")
          .eq("user_id", user.id)
          .eq("progress_type", progressType)
          .maybeSingle() as any);

        if (error) throw error;

        if (data?.progress_data) {
          // Sync to localStorage for offline access
          if (progressType === "streak") {
            const streakData = data.progress_data as unknown as StreakData;
            localStorage.setItem("lifecycle-streak", streakData.streak.toString());
            localStorage.setItem("lifecycle-last-activity", streakData.lastActivity || "");
            return streakData;
          } else {
            const items = data.progress_data as unknown as string[];
            localStorage.setItem(localStorageKey, JSON.stringify(items));
            return items;
          }
        }
      } catch (error) {
        console.error("[LifecycleProgress] Error loading from database:", error);
      }
    }

    // Fall back to localStorage
    if (progressType === "streak") {
      return {
        streak: parseInt(localStorage.getItem("lifecycle-streak") || "0"),
        lastActivity: localStorage.getItem("lifecycle-last-activity"),
      };
    } else {
      const saved = localStorage.getItem(localStorageKey);
      return saved ? JSON.parse(saved) : [];
    }
  }, [user, progressType, localStorageKey]);

  // Save progress to database and localStorage
  const saveProgress = useCallback(async (data: string[] | StreakData) => {
    // Always save to localStorage first
    if (progressType === "streak") {
      const streakData = data as StreakData;
      localStorage.setItem("lifecycle-streak", streakData.streak.toString());
      localStorage.setItem("lifecycle-last-activity", streakData.lastActivity || "");
    } else {
      localStorage.setItem(localStorageKey, JSON.stringify(data));
    }

    // Sync to database if logged in
    if (user) {
      setIsSyncing(true);
      try {
        // Use raw query since types may not be synced yet
        const { error } = await (supabase
          .from("lifecycle_progress" as any)
          .upsert({
            user_id: user.id,
            progress_type: progressType,
            progress_data: data,
            updated_at: new Date().toISOString(),
          }) as any);

        if (error) throw error;
      } catch (error) {
        console.error("[LifecycleProgress] Error saving to database:", error);
      } finally {
        setIsSyncing(false);
      }
    }
  }, [user, progressType, localStorageKey]);

  return {
    loadProgress,
    saveProgress,
    isLoading,
    setIsLoading,
    isSyncing,
    isAuthenticated: !!user,
  };
}

// Convenience hook for checklist progress
export function useChecklistProgress(type: "sustaining" | "succession") {
  const progressType: ProgressType = `${type}-checklist`;
  const { loadProgress, saveProgress, isAuthenticated } = useLifecycleProgress(progressType);
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);

  // Load on mount
  useEffect(() => {
    loadProgress().then((items) => {
      if (Array.isArray(items)) {
        setCompletedItems(new Set(items));
      }
      setIsLoaded(true);
    });
  }, [loadProgress]);

  // Save when items change (after initial load)
  useEffect(() => {
    if (isLoaded && completedItems.size >= 0) {
      saveProgress([...completedItems]);
    }
  }, [completedItems, isLoaded, saveProgress]);

  const toggleItem = useCallback((itemId: string) => {
    setCompletedItems(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
        // Update streak when completing an item
        updateStreakOnActivity();
      }
      return next;
    });
  }, []);

  return {
    completedItems,
    setCompletedItems,
    toggleItem,
    isLoaded,
    isAuthenticated,
  };
}

// Update streak helper
export function updateStreakOnActivity() {
  const today = new Date().toISOString().split("T")[0];
  const lastActivity = localStorage.getItem("lifecycle-last-activity");
  
  if (lastActivity !== today) {
    const currentStreak = parseInt(localStorage.getItem("lifecycle-streak") || "0");
    const newStreak = currentStreak + 1;
    localStorage.setItem("lifecycle-streak", newStreak.toString());
    localStorage.setItem("lifecycle-last-activity", today);
  }
}

// Sync streak to database
export async function syncStreakToDatabase(userId: string) {
  const streak = parseInt(localStorage.getItem("lifecycle-streak") || "0");
  const lastActivity = localStorage.getItem("lifecycle-last-activity");
  
  try {
    await (supabase
      .from("lifecycle_progress" as any)
      .upsert({
        user_id: userId,
        progress_type: "streak",
        progress_data: { streak, lastActivity },
        updated_at: new Date().toISOString(),
      }) as any);
  } catch (error) {
    console.error("[LifecycleProgress] Error syncing streak:", error);
  }
}
