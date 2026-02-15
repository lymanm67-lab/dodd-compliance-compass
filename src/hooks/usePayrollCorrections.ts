import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type CorrectionType = "edit" | "void" | "addition";
export type CorrectionStatus = "pending" | "submitted" | "applied" | "rejected";

export interface PayrollCorrection {
  id: string;
  user_id: string;
  provider: string;
  original_entry_id: string | null;
  employee_name: string;
  service_date: string;
  original_hours: number;
  corrected_hours: number | null;
  correction_type: CorrectionType;
  reason: string;
  status: CorrectionStatus;
  submitted_at: string | null;
  applied_at: string | null;
  provider_response: Record<string, unknown> | null;
  service_code: string | null;
  client_name: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function usePayrollCorrections() {
  const queryClient = useQueryClient();

  const { data: corrections, isLoading } = useQuery({
    queryKey: ["payroll-corrections"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("payroll_corrections")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as PayrollCorrection[];
    },
  });

  const createCorrection = useMutation({
    mutationFn: async (correction: {
      provider: string;
      original_entry_id?: string;
      employee_name: string;
      service_date: string;
      original_hours: number;
      corrected_hours?: number;
      correction_type: CorrectionType;
      reason: string;
      service_code?: string;
      client_name?: string;
      notes?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("payroll_corrections")
        .insert({ ...correction, user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll-corrections"] });
      toast.success("Correction created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const submitCorrection = useMutation({
    mutationFn: async (correctionId: string) => {
      const { data, error } = await supabase.functions.invoke("payroll-submit-correction", {
        body: { correction_id: correctionId },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll-corrections"] });
      toast.success("Correction submitted to payroll provider");
    },
    onError: (error: Error) => {
      toast.error(`Failed to submit: ${error.message}`);
    },
  });

  const deleteCorrection = useMutation({
    mutationFn: async (correctionId: string) => {
      const { error } = await supabase
        .from("payroll_corrections")
        .delete()
        .eq("id", correctionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll-corrections"] });
      toast.success("Correction deleted");
    },
  });

  return {
    corrections,
    isLoading,
    createCorrection,
    submitCorrection,
    deleteCorrection,
  };
}
