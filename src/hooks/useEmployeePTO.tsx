import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const PTO_TYPES = [
  { id: "vacation", label: "Vacation" },
  { id: "sick", label: "Sick" },
  { id: "personal", label: "Personal" },
  { id: "bereavement", label: "Bereavement" },
  { id: "jury_duty", label: "Jury Duty" },
  { id: "other", label: "Other" },
] as const;

export function useEmployeePTO() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const balances = useQuery({
    queryKey: ["pto-balances", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("employee_pto_balances")
        .select("*")
        .eq("user_id", user.id)
        .order("pto_type");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const requests = useQuery({
    queryKey: ["pto-requests", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("employee_pto_requests")
        .select("*")
        .eq("user_id", user.id)
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const addRequest = useMutation({
    mutationFn: async (p: { pto_type: string; start_date: string; end_date: string; hours: number; reason?: string }) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data, error } = await supabase.from("employee_pto_requests")
        .insert({ ...p, user_id: user.id, status: "pending" }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["pto-requests"] }); toast.success("PTO request submitted"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status, approver_note }: { id: string; status: string; approver_note?: string }) => {
      const { error } = await supabase.from("employee_pto_requests")
        .update({ status, approver_note: approver_note || null }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["pto-requests"] }); toast.success("Updated"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const upsertBalance = useMutation({
    mutationFn: async (p: { pto_type: string; total_hours: number; used_hours: number; accrual_rate?: number | null }) => {
      if (!user?.id) throw new Error("Not authenticated");
      const available = Math.max(0, p.total_hours - p.used_hours);
      const { data: existing } = await supabase.from("employee_pto_balances")
        .select("id").eq("user_id", user.id).eq("pto_type", p.pto_type).maybeSingle();
      if (existing) {
        const { error } = await supabase.from("employee_pto_balances")
          .update({ total_hours: p.total_hours, used_hours: p.used_hours, available_hours: available, accrual_rate: p.accrual_rate ?? null })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("employee_pto_balances")
          .insert({ user_id: user.id, pto_type: p.pto_type, total_hours: p.total_hours, used_hours: p.used_hours, available_hours: available, accrual_rate: p.accrual_rate ?? null });
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["pto-balances"] }); toast.success("Balance saved"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  return {
    balances: balances.data || [],
    requests: requests.data || [],
    isLoading: balances.isLoading || requests.isLoading,
    addRequest, setStatus, upsertBalance,
  };
}
