import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

const LOCAL_STORAGE_KEY = "gamePlanProgress";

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

  // Save to local storage whenever tasks change
  useEffect(() => {
    const progress: GamePlanProgress = {
      completedTasks,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  }, [completedTasks]);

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
