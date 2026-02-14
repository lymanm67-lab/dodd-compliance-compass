import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface WorkerRun {
  id: string;
  trigger_type: string;
  status: string;
  ready_score: number;
  digest_id: string | null;
  findings_count: number;
  tasks_created: number;
  escalations_count: number;
  modules_scanned: string[];
  live_modules: string[];
  demo_modules: string[];
  duration_ms: number | null;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface WeeklyMetric {
  id: string;
  week_start: string;
  ready_score: number;
  evidence_present_pct: number;
  gaps_closed: number;
  unresolved_high_risk: number;
  escalation_count: number;
  avg_resolution_hours: number | null;
  estimated_hours_saved: number;
  module_scores: any;
}

export function useWorkerRuns() {
  const { user } = useAuth();
  const [runs, setRuns] = useState<WorkerRun[]>([]);
  const [metrics, setMetrics] = useState<WeeklyMetric[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRuns = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("digital_labor_runs")
      .select("*")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(20);
    setRuns((data as WorkerRun[]) || []);
    setLoading(false);
  };

  const fetchMetrics = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("digital_labor_metrics")
      .select("*")
      .eq("user_id", user.id)
      .order("week_start", { ascending: false })
      .limit(12);
    setMetrics((data as WeeklyMetric[]) || []);
  };

  useEffect(() => {
    fetchRuns();
    fetchMetrics();
  }, [user]);

  return { runs, metrics, loading, fetchRuns, fetchMetrics };
}
