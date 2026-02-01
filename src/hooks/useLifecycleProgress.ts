import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type ProgressType = "sustaining-checklist" | "succession-checklist" | "streak";

interface StreakData {
  streak: number;
  lastActivity: string | null;
}

// Debounce delay for saves (ms)
const SAVE_DEBOUNCE_MS = 500;

export function useLifecycleProgress(progressType: ProgressType) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Refs for debouncing and preventing race conditions
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingDataRef = useRef<string[] | StreakData | null>(null);
  const isSavingRef = useRef(false);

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

  // Internal save function with retry logic
  const performSave = useCallback(async (data: string[] | StreakData) => {
    if (!user || isSavingRef.current) return;
    
    isSavingRef.current = true;
    setIsSyncing(true);
    
    try {
      // First try to check if record exists
      const { data: existing } = await (supabase
        .from("lifecycle_progress" as any)
        .select("id")
        .eq("user_id", user.id)
        .eq("progress_type", progressType)
        .maybeSingle() as any);

      if (existing?.id) {
        // Update existing record
        const { error } = await (supabase
          .from("lifecycle_progress" as any)
          .update({
            progress_data: data,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id) as any);

        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await (supabase
          .from("lifecycle_progress" as any)
          .insert({
            user_id: user.id,
            progress_type: progressType,
            progress_data: data,
            updated_at: new Date().toISOString(),
          }) as any);

        // If insert fails due to conflict, try update
        if (error?.code === "23505") {
          const { error: updateError } = await (supabase
            .from("lifecycle_progress" as any)
            .update({
              progress_data: data,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", user.id)
            .eq("progress_type", progressType) as any);

          if (updateError) throw updateError;
        } else if (error) {
          throw error;
        }
      }
    } catch (error) {
      console.error("[LifecycleProgress] Error saving to database:", error);
    } finally {
      isSavingRef.current = false;
      setIsSyncing(false);
      
      // Check if there's pending data to save
      if (pendingDataRef.current) {
        const pendingData = pendingDataRef.current;
        pendingDataRef.current = null;
        performSave(pendingData);
      }
    }
  }, [user, progressType]);

  // Save progress with debouncing to prevent race conditions
  const saveProgress = useCallback(async (data: string[] | StreakData) => {
    // Always save to localStorage immediately
    if (progressType === "streak") {
      const streakData = data as StreakData;
      localStorage.setItem("lifecycle-streak", streakData.streak.toString());
      localStorage.setItem("lifecycle-last-activity", streakData.lastActivity || "");
    } else {
      localStorage.setItem(localStorageKey, JSON.stringify(data));
    }

    // Debounce database saves
    if (!user) return;

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // If currently saving, queue the data
    if (isSavingRef.current) {
      pendingDataRef.current = data;
      return;
    }

    // Debounce the save
    saveTimeoutRef.current = setTimeout(() => {
      performSave(data);
    }, SAVE_DEBOUNCE_MS);
  }, [user, progressType, localStorageKey, performSave]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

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
  const initialLoadDoneRef = useRef(false);

  // Load on mount
  useEffect(() => {
    if (initialLoadDoneRef.current) return;
    initialLoadDoneRef.current = true;
    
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

// Mutex for syncStreakToDatabase to prevent concurrent calls
let syncStreakMutex = false;

// Sync streak to database with mutex protection
export async function syncStreakToDatabase(userId: string) {
  if (syncStreakMutex) return;
  syncStreakMutex = true;
  
  const streak = parseInt(localStorage.getItem("lifecycle-streak") || "0");
  const lastActivity = localStorage.getItem("lifecycle-last-activity");
  
  try {
    // Check if record exists first
    const { data: existing } = await (supabase
      .from("lifecycle_progress" as any)
      .select("id")
      .eq("user_id", userId)
      .eq("progress_type", "streak")
      .maybeSingle() as any);

    if (existing?.id) {
      // Update existing
      await (supabase
        .from("lifecycle_progress" as any)
        .update({
          progress_data: { streak, lastActivity },
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id) as any);
    } else {
      // Insert new
      const { error } = await (supabase
        .from("lifecycle_progress" as any)
        .insert({
          user_id: userId,
          progress_type: "streak",
          progress_data: { streak, lastActivity },
          updated_at: new Date().toISOString(),
        }) as any);

      // Handle conflict by updating instead
      if (error?.code === "23505") {
        await (supabase
          .from("lifecycle_progress" as any)
          .update({
            progress_data: { streak, lastActivity },
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId)
          .eq("progress_type", "streak") as any);
      }
    }
  } catch (error) {
    console.error("[LifecycleProgress] Error syncing streak:", error);
  } finally {
    syncStreakMutex = false;
  }
}
