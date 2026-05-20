import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const BENEFIT_PLAN_TYPES = [
  { id: "health", label: "Health" },
  { id: "dental", label: "Dental" },
  { id: "vision", label: "Vision" },
  { id: "retirement_401k", label: "401(k)" },
  { id: "life", label: "Life Insurance" },
  { id: "disability", label: "Disability" },
  { id: "hsa", label: "HSA" },
  { id: "fsa", label: "FSA" },
  { id: "other", label: "Other" },
] as const;

export function useEmployeeBenefits() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["employee-benefits", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("employee_benefits")
        .select("*").eq("user_id", user.id).order("plan_type");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const addBenefit = useMutation({
    mutationFn: async (p: { plan_type: string; plan_name: string; provider?: string | null; monthly_cost: number; coverage_start?: string | null; coverage_end?: string | null; status: string; notes?: string | null }) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data, error } = await supabase.from("employee_benefits")
        .insert({ ...p, user_id: user.id }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["employee-benefits"] }); toast.success("Benefit added"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const updateBenefit = useMutation({
    mutationFn: async ({ id, ...updates }: any) => {
      const { error } = await supabase.from("employee_benefits").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["employee-benefits"] }); toast.success("Updated"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const deleteBenefit = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("employee_benefits").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["employee-benefits"] }); toast.success("Deleted"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  return {
    benefits: query.data || [],
    isLoading: query.isLoading,
    addBenefit, updateBenefit, deleteBenefit,
  };
}
