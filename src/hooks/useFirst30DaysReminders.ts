import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { format, addDays } from "date-fns";

const REMINDER_PREFIX = "[30-Day Reminder]";
const STORAGE_KEY = "focusos-first30-progress";
const REMINDERS_ENABLED_KEY = "focusos-first30-reminders-enabled";

interface ReminderState {
  enabled: boolean;
  loading: boolean;
  reminderCount: number;
  completedCount: number;
  icsUrl: string | null;
}

// Tasks from Foundation and Core Operations phases
const CRITICAL_TASKS = [
  { id: "f1", label: "Complete Agency Setup Wizard", phase: "Foundation" },
  { id: "f2", label: "Take the Provider Type Quiz", phase: "Foundation" },
  { id: "f3", label: "Run the FocusOS Snapshot", phase: "Foundation" },
  { id: "f4", label: "Enable Demo Mode & explore the dashboard", phase: "Foundation" },
  { id: "o1", label: "Set up EVV tracking", phase: "Core Operations" },
  { id: "o2", label: "Configure billing & submit first claim", phase: "Core Operations" },
  { id: "o3", label: "Run Salary Benchmarks for your roles", phase: "Core Operations" },
  { id: "o4", label: "Set up Compliance Calendar reminders", phase: "Core Operations" },
  { id: "o5", label: "Upload core documents to Document Vault", phase: "Core Operations" },
];

// Convert short task IDs to deterministic UUIDs for database storage
function taskIdToUuid(shortId: string): string {
  const hex = Array.from(shortId)
    .map((c) => c.charCodeAt(0).toString(16).padStart(2, "0"))
    .join("")
    .padEnd(32, "0");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function loadProgress(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function useFirst30DaysReminders(): ReminderState & {
  enableReminders: () => Promise<void>;
  disableReminders: () => Promise<void>;
  syncReminders: () => Promise<void>;
} {
  const { user } = useAuth();
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(REMINDERS_ENABLED_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState(false);
  const [reminderCount, setReminderCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  const progress = loadProgress();
  const incompleteTasks = CRITICAL_TASKS.filter((t) => !progress[t.id]);
  const completedTasks = CRITICAL_TASKS.filter((t) => progress[t.id]);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const icsUrl = user
    ? `${supabaseUrl}/functions/v1/first30-calendar-feed?user_id=${user.id}`
    : null;

  const createReminders = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Delete existing 30-day reminders
      await supabase
        .from("compliance_events")
        .delete()
        .eq("user_id", user.id)
        .like("title", `${REMINDER_PREFIX}%`);

      // Create daily reminders for each incomplete task
      const today = new Date();
      const events = incompleteTasks.map((task, idx) => ({
        user_id: user.id,
        title: `${REMINDER_PREFIX} ${task.label}`,
        description: `Complete this ${task.phase} task to get your agency operational. Navigate to the First 30 Days page to check it off.`,
        event_type: "onboarding_reminder",
        event_date: format(addDays(today, idx === 0 ? 0 : idx), "yyyy-MM-dd"),
        reminder_days: 1,
        is_recurring: true,
        recurrence_pattern: "daily",
        status: "upcoming",
        related_entity_type: "first_30_days",
        related_entity_id: taskIdToUuid(task.id),
      }));

      if (events.length > 0) {
        const { error } = await supabase
          .from("compliance_events")
          .insert(events);
        if (error) throw error;
      }

      setReminderCount(events.length);
    } catch (error) {
      console.error("Error creating reminders:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, incompleteTasks]);

  const markCompletedReminders = useCallback(async () => {
    if (!user || completedTasks.length === 0) return;

    try {
      const completedUuids = completedTasks.map((t) => taskIdToUuid(t.id));

      for (const taskUuid of completedUuids) {
        await supabase
          .from("compliance_events")
          .update({ status: "completed" })
          .eq("user_id", user.id)
          .eq("related_entity_id", taskUuid)
          .eq("related_entity_type", "first_30_days")
          .eq("status", "upcoming");
      }

      setCompletedCount(completedTasks.length);
    } catch (error) {
      console.error("Error marking reminders complete:", error);
    }
  }, [user, completedTasks]);

  const enableReminders = useCallback(async () => {
    try {
      await createReminders();
      setEnabled(true);
      localStorage.setItem(REMINDERS_ENABLED_KEY, "true");
      toast.success("Daily reminders enabled!", {
        description: `${incompleteTasks.length} reminders added to your Compliance Calendar.`,
      });
    } catch {
      toast.error("Failed to enable reminders. Please try again.");
    }
  }, [createReminders, incompleteTasks.length]);

  const disableReminders = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      await supabase
        .from("compliance_events")
        .delete()
        .eq("user_id", user.id)
        .like("title", `${REMINDER_PREFIX}%`);

      setEnabled(false);
      setReminderCount(0);
      localStorage.setItem(REMINDERS_ENABLED_KEY, "false");
      toast.success("Reminders disabled and removed from calendar.");
    } catch {
      toast.error("Failed to disable reminders.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  const syncReminders = useCallback(async () => {
    if (!enabled || !user) return;
    await markCompletedReminders();
    // Recreate reminders for still-incomplete tasks
    await createReminders();
  }, [enabled, user, markCompletedReminders, createReminders]);

  // Auto-sync when progress changes
  useEffect(() => {
    if (enabled && user) {
      markCompletedReminders();
    }
  }, [enabled, user, markCompletedReminders]);

  // Count active reminders on mount
  useEffect(() => {
    if (!enabled || !user) return;

    const fetchCount = async () => {
      const { count } = await supabase
        .from("compliance_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .like("title", `${REMINDER_PREFIX}%`)
        .eq("status", "upcoming");

      setReminderCount(count ?? 0);
    };

    fetchCount();
  }, [enabled, user]);

  return {
    enabled,
    loading,
    reminderCount,
    completedCount: completedTasks.length,
    icsUrl,
    enableReminders,
    disableReminders,
    syncReminders,
  };
}
