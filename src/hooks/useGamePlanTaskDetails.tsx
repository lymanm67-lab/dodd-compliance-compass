import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";

export interface GamePlanTaskDetail {
  taskId: string;
  assignedTo: string;
  startedAt: string | null;
  completedAt: string | null;
  notes: string;
}

const LOCAL_STORAGE_KEY = "gamePlanTaskDetails";

export function useGamePlanTaskDetails() {
  const { user } = useAuth();
  const [localDetails, setLocalDetails] = useLocalStorage<GamePlanTaskDetail[]>(LOCAL_STORAGE_KEY, []);
  const [dbDetails, setDbDetails] = useState<GamePlanTaskDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Use database details if logged in, otherwise local storage
  const taskDetails = user ? dbDetails : localDetails;

  // Get detail for a specific task
  const getTaskDetail = useCallback((taskId: string): GamePlanTaskDetail | undefined => {
    return taskDetails.find((d) => d.taskId === taskId);
  }, [taskDetails]);

  // Update a task's details
  const updateTaskDetail = useCallback((taskId: string, updates: Partial<GamePlanTaskDetail>) => {
    const updateDetails = (prev: GamePlanTaskDetail[]) => {
      const existing = prev.find((d) => d.taskId === taskId);
      if (existing) {
        return prev.map((d) =>
          d.taskId === taskId ? { ...d, ...updates } : d
        );
      }
      return [...prev, {
        taskId,
        assignedTo: "",
        startedAt: null,
        completedAt: null,
        notes: "",
        ...updates,
      }];
    };

    if (user) {
      setDbDetails(updateDetails);
      // Persist to localStorage for synced users too (backup)
      const currentLocal = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "[]");
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updateDetails(currentLocal)));
    } else {
      setLocalDetails(updateDetails);
    }
  }, [user, setLocalDetails]);

  // Mark task as started
  const markTaskStarted = useCallback((taskId: string) => {
    const detail = getTaskDetail(taskId);
    if (!detail?.startedAt) {
      updateTaskDetail(taskId, { startedAt: new Date().toISOString() });
    }
  }, [getTaskDetail, updateTaskDetail]);

  // Mark task as completed
  const markTaskCompleted = useCallback((taskId: string) => {
    const detail = getTaskDetail(taskId);
    const now = new Date().toISOString();
    updateTaskDetail(taskId, {
      completedAt: now,
      startedAt: detail?.startedAt || now, // If never started, set start time to now
    });
  }, [getTaskDetail, updateTaskDetail]);

  // Unmark task completion
  const unmarkTaskCompleted = useCallback((taskId: string) => {
    updateTaskDetail(taskId, { completedAt: null });
  }, [updateTaskDetail]);

  // Assign task to someone
  const assignTask = useCallback((taskId: string, assignedTo: string) => {
    updateTaskDetail(taskId, { assignedTo });
  }, [updateTaskDetail]);

  // Add notes to task
  const addTaskNotes = useCallback((taskId: string, notes: string) => {
    updateTaskDetail(taskId, { notes });
  }, [updateTaskDetail]);

  // Get time spent on a task (in milliseconds)
  const getTaskDuration = useCallback((taskId: string): number | null => {
    const detail = getTaskDetail(taskId);
    if (!detail?.startedAt || !detail?.completedAt) return null;
    return new Date(detail.completedAt).getTime() - new Date(detail.startedAt).getTime();
  }, [getTaskDetail]);

  // Get formatted duration string
  const getFormattedDuration = useCallback((taskId: string): string => {
    const ms = getTaskDuration(taskId);
    if (ms === null) return "—";
    
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
      return `${days}d ${hours % 24}h`;
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }, [getTaskDuration]);

  // Reset all details
  const resetAllDetails = useCallback(() => {
    if (user) {
      setDbDetails([]);
    }
    setLocalDetails([]);
  }, [user, setLocalDetails]);

  // Reset details for specific tasks (phase reset)
  const resetPhaseDetails = useCallback((taskIds: string[]) => {
    const filterDetails = (prev: GamePlanTaskDetail[]) => 
      prev.filter((d) => !taskIds.includes(d.taskId));

    if (user) {
      setDbDetails(filterDetails);
    }
    setLocalDetails(filterDetails);
  }, [user, setLocalDetails]);

  // Calculate stats for report
  const getStats = useCallback(() => {
    const completedTasks = taskDetails.filter((d) => d.completedAt);
    const tasksWithDuration = completedTasks.filter((d) => d.startedAt);
    
    const totalDuration = tasksWithDuration.reduce((sum, d) => {
      const duration = new Date(d.completedAt!).getTime() - new Date(d.startedAt!).getTime();
      return sum + duration;
    }, 0);

    const avgDuration = tasksWithDuration.length > 0 
      ? totalDuration / tasksWithDuration.length 
      : 0;

    // Group by assignee
    const byAssignee: Record<string, number> = {};
    completedTasks.forEach((d) => {
      const assignee = d.assignedTo || "Unassigned";
      byAssignee[assignee] = (byAssignee[assignee] || 0) + 1;
    });

    return {
      totalCompleted: completedTasks.length,
      totalDuration,
      avgDuration,
      byAssignee,
      tasksWithDuration: tasksWithDuration.length,
    };
  }, [taskDetails]);

  // Load from localStorage on mount for logged-in users
  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        try {
          setDbDetails(JSON.parse(stored));
        } catch {
          setDbDetails([]);
        }
      }
    }
  }, [user]);

  return {
    taskDetails,
    loading,
    syncing,
    isLoggedIn: !!user,
    getTaskDetail,
    updateTaskDetail,
    markTaskStarted,
    markTaskCompleted,
    unmarkTaskCompleted,
    assignTask,
    addTaskNotes,
    getTaskDuration,
    getFormattedDuration,
    resetAllDetails,
    resetPhaseDetails,
    getStats,
  };
}
