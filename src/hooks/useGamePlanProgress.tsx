import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const LOCAL_STORAGE_KEY = "gamePlanProgress";
const DB_TABLE = "game_plan_progress";

export interface GamePlanProgress {
  completedTasks: string[];
  lastUpdated: string;
}

export function useGamePlanProgress() {
  const { user } = useAuth();
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as GamePlanProgress;
        const fromProgress = parsed.completedTasks || [];
        if (fromProgress.length > 0) return fromProgress;
      } catch {
        // fall through to attempt recovery
      }
    }

    // Recovery path: if progress was cleared, rebuild from task details (completedAt timestamps).
    // This prevents users losing progress if demo-data tools or cache tools removed gamePlanProgress.
    try {
      const rawDetails = localStorage.getItem("gamePlanTaskDetails");
      if (rawDetails) {
        const details = JSON.parse(rawDetails) as Array<{ taskId: string; completedAt: string | null }>;
        const recovered = details
          .filter((d) => !!d.completedAt)
          .map((d) => d.taskId)
          .filter(Boolean);
        if (recovered.length > 0) return recovered;
      }
    } catch {
      // ignore
    }

    return [];
  });
  const [loading, setLoading] = useState(false);
  const hasLoadedFromDbRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  // Save to local storage whenever tasks change
  useEffect(() => {
    const progress: GamePlanProgress = {
      completedTasks,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  }, [completedTasks]);

  // Load/sync from backend when logged in (prevents losing progress across refreshes/devices)
  useEffect(() => {
    if (!user) {
      hasLoadedFromDbRef.current = false;
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await (supabase as any)
          .from(DB_TABLE)
          .select("completed_tasks")
          .eq("user_id", user.id)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          console.error("Failed to load game plan progress from backend:", error);
          return;
        }

        const dbTasks: string[] = Array.isArray(data?.completed_tasks) ? data.completed_tasks : [];

        // Mark as loaded even if backend is empty (so we can push local -> backend)
        hasLoadedFromDbRef.current = true;

        if (dbTasks.length === 0) return;

        // Merge local + backend (never drop progress)
        const merged = Array.from(new Set([...(completedTasks || []), ...dbTasks]));
        setCompletedTasks(merged);
      } catch (e) {
        console.error("Failed to load game plan progress from backend:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Persist to backend whenever progress changes (debounced)
  useEffect(() => {
    if (!user) return;
    if (!hasLoadedFromDbRef.current) return;

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const payload = {
          user_id: user.id,
          completed_tasks: completedTasks,
        };

        const { error } = await (supabase as any)
          .from(DB_TABLE)
          .upsert(payload, { onConflict: "user_id" });

        if (error) console.error("Failed to save game plan progress to backend:", error);
      } catch (e) {
        console.error("Failed to save game plan progress to backend:", e);
      }
    }, 500);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [completedTasks, user]);

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
  };

  const isTaskCompleted = (taskId: string): boolean => {
    return completedTasks.includes(taskId);
  };

  const getModuleProgress = (taskIds: string[]): number => {
    if (taskIds.length === 0) return 0;
    const completed = taskIds.filter(id => completedTasks.includes(id)).length;
    return Math.round((completed / taskIds.length) * 100);
  };

  const resetProgress = () => {
    if (confirm("Are you sure you want to reset all Game Plan progress? This cannot be undone.")) {
      setCompletedTasks([]);
    }
  };

  const resetPhase = (taskIds: string[]) => {
    if (confirm("Are you sure you want to reset this phase's progress?")) {
      setCompletedTasks(prev => prev.filter(id => !taskIds.includes(id)));
    }
  };

  return {
    completedTasks,
    loading,
    toggleTask,
    isTaskCompleted,
    getModuleProgress,
    resetProgress,
    resetPhase,
    isLoggedIn: !!user,
  };
}
