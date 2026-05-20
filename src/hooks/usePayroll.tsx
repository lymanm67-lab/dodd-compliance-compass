import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function useTimesheetEntries(periodStart?: string, periodEnd?: string) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const entries = useQuery({
    queryKey: ["timesheet-entries", user?.id, periodStart, periodEnd],
    queryFn: async () => {
      if (!user?.id) return [];
      let q = supabase.from("employee_timesheet_entries").select("*").eq("user_id", user.id);
      if (periodStart) q = q.gte("work_date", periodStart);
      if (periodEnd) q = q.lte("work_date", periodEnd);
      const { data, error } = await q.order("work_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const createEntry = useMutation({
    mutationFn: async (input: {
      employee_user_id: string;
      work_date: string;
      hours: number;
      entry_type?: "manual" | "evv_visit" | "pto";
      description?: string;
      hourly_rate_snapshot?: number;
    }) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("employee_timesheet_entries")
        .insert({ ...input, user_id: user.id, entry_type: input.entry_type ?? "manual", status: "submitted" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["timesheet-entries"] });
      toast.success("Timesheet entry added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const approveEntry = useMutation({
    mutationFn: async (id: string) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("employee_timesheet_entries")
        .update({ status: "approved", approved_by: user.id, approved_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["timesheet-entries"] });
      toast.success("Entry approved");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rejectEntry = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const { error } = await supabase
        .from("employee_timesheet_entries")
        .update({ status: "rejected", rejection_reason: reason })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["timesheet-entries"] });
      toast.success("Entry rejected");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const pullFromEVV = useMutation({
    mutationFn: async ({ start, end }: { start: string; end: string }) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data: visits, error } = await supabase
        .from("evv_visits")
        .select("id, caregiver_id, actual_clock_in, actual_clock_out")
        .eq("user_id", user.id)
        .not("caregiver_id", "is", null)
        .not("actual_clock_in", "is", null)
        .not("actual_clock_out", "is", null)
        .gte("actual_clock_in", start)
        .lte("actual_clock_in", end + "T23:59:59");
      if (error) throw error;
      if (!visits || visits.length === 0) return 0;

      // Avoid dupes: get existing entries with these evv_visit_ids
      const visitIds = visits.map(v => v.id);
      const { data: existing } = await supabase
        .from("employee_timesheet_entries")
        .select("evv_visit_id")
        .eq("user_id", user.id)
        .in("evv_visit_id", visitIds);
      const existingIds = new Set((existing || []).map(e => e.evv_visit_id));

      const rows = visits
        .filter(v => !existingIds.has(v.id))
        .map(v => {
          const ms = new Date(v.actual_clock_out!).getTime() - new Date(v.actual_clock_in!).getTime();
          const hours = Math.max(0, Math.round((ms / 3_600_000) * 100) / 100);
          return {
            user_id: user.id,
            employee_user_id: v.caregiver_id!,
            work_date: new Date(v.actual_clock_in!).toISOString().slice(0, 10),
            hours,
            entry_type: "evv_visit",
            evv_visit_id: v.id,
            status: "submitted",
          };
        })
        .filter(r => r.hours > 0);

      if (rows.length === 0) return 0;
      const { error: insErr } = await supabase.from("employee_timesheet_entries").insert(rows);
      if (insErr) throw insErr;
      return rows.length;
    },
    onSuccess: (n) => {
      qc.invalidateQueries({ queryKey: ["timesheet-entries"] });
      toast.success(`Pulled ${n} EVV visit${n === 1 ? "" : "s"} into timesheet`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return { entries, createEntry, approveEntry, rejectEntry, pullFromEVV };
}

export function usePayrollRuns() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const runs = useQuery({
    queryKey: ["payroll-runs", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("payroll_runs")
        .select("*, payroll_run_items(*)")
        .eq("user_id", user.id)
        .order("period_end", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const preview = useMutation({
    mutationFn: async ({ period_start, period_end }: { period_start: string; period_end: string }) => {
      const { data, error } = await supabase.functions.invoke("process-payroll-run", {
        body: { period_start, period_end, dry_run: true },
      });
      if (error) throw error;
      return data as { items: any[]; total_gross: number; total_net: number; employee_count: number };
    },
  });

  const runPayroll = useMutation({
    mutationFn: async ({ period_start, period_end }: { period_start: string; period_end: string }) => {
      const { data, error } = await supabase.functions.invoke("process-payroll-run", {
        body: { period_start, period_end, dry_run: false },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payroll-runs"] });
      toast.success("Payroll processed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return { runs, preview, runPayroll };
}

export function useCaregivers() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["caregivers-roster", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("evv_caregivers")
        .select("id, first_name, last_name, hourly_rate, status")
        .eq("user_id", user.id)
        .order("last_name");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });
}
