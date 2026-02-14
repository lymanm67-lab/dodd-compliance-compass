import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface DigitalLaborTask {
  id: string;
  title: string;
  description: string | null;
  severity: string;
  status: string;
  source: string;
  rule_reference: string | null;
  ai_confidence: number | null;
  draft_fix: string | null;
  assigned_to: string | null;
  due_date: string | null;
  escalation_notes: string | null;
  created_at: string;
}

export function useDigitalLaborTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<DigitalLaborTask[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("digital_labor_tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);
    setTasks((data as DigitalLaborTask[]) || []);
    setLoading(false);
  };

  const updateTaskStatus = async (taskId: string, status: string) => {
    const updates: any = { status };
    if (status === "resolved") updates.resolved_at = new Date().toISOString();
    
    await supabase.from("digital_labor_tasks").update(updates).eq("id", taskId);
    await fetchTasks();
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  return { tasks, loading, fetchTasks, updateTaskStatus };
}
