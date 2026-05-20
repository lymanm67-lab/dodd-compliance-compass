import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface EmployeeCredential {
  id: string;
  user_id: string;
  employee_profile_id: string | null;
  credential_type: string;
  credential_name: string;
  credential_number: string | null;
  issuing_authority: string | null;
  issue_date: string | null;
  expiration_date: string | null;
  status: string;
  document_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type EmployeeCredentialInsert = Omit<EmployeeCredential, "id" | "user_id" | "created_at" | "updated_at">;
export type EmployeeCredentialUpdate = Partial<EmployeeCredentialInsert>;

export const CREDENTIAL_TYPES = [
  { id: "cpr", label: "CPR Certification" },
  { id: "first_aid", label: "First Aid" },
  { id: "driver_license", label: "Driver's License" },
  { id: "bci", label: "BCI Background Check" },
  { id: "fbi", label: "FBI Background Check" },
  { id: "abuser_registry", label: "Abuser Registry Check" },
  { id: "tb_test", label: "TB Test" },
  { id: "immunization", label: "Immunization Record" },
  { id: "cna_license", label: "CNA License" },
  { id: "rn_license", label: "RN License" },
  { id: "lpn_license", label: "LPN License" },
  { id: "dsp_certification", label: "DSP Certification" },
  { id: "medication_admin", label: "Medication Admin Cert" },
  { id: "other", label: "Other" },
] as const;

export const CREDENTIAL_STATUSES = [
  { id: "active", label: "Active", color: "bg-emerald-100 text-emerald-800" },
  { id: "pending", label: "Pending", color: "bg-amber-100 text-amber-800" },
  { id: "expired", label: "Expired", color: "bg-red-100 text-red-800" },
  { id: "revoked", label: "Revoked", color: "bg-gray-200 text-gray-800" },
] as const;

export function useEmployeeCredentials(employeeProfileId?: string) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["employee-credentials", user?.id, employeeProfileId ?? null],
    queryFn: async () => {
      if (!user?.id) return [];
      let q = supabase
        .from("employee_credentials")
        .select("*")
        .eq("user_id", user.id)
        .order("expiration_date", { ascending: true, nullsFirst: false });
      if (employeeProfileId) q = q.eq("employee_profile_id", employeeProfileId);
      const { data, error } = await q;
      if (error) throw error;
      return data as EmployeeCredential[];
    },
    enabled: !!user?.id,
  });

  const addCredential = useMutation({
    mutationFn: async (payload: EmployeeCredentialInsert) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("employee_credentials")
        .insert({ ...payload, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employee-credentials"] });
      toast.success("Credential added");
    },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const updateCredential = useMutation({
    mutationFn: async ({ id, ...updates }: EmployeeCredentialUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("employee_credentials")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employee-credentials"] });
      toast.success("Credential updated");
    },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const deleteCredential = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("employee_credentials").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employee-credentials"] });
      toast.success("Credential deleted");
    },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const credentials = query.data || [];
  const now = Date.now();
  const daysUntil = (d: string | null) =>
    d ? Math.ceil((new Date(d).getTime() - now) / (1000 * 60 * 60 * 24)) : null;

  const stats = {
    total: credentials.length,
    active: credentials.filter((c) => c.status === "active").length,
    expired: credentials.filter((c) => {
      if (c.status === "expired") return true;
      const d = daysUntil(c.expiration_date);
      return d !== null && d < 0;
    }).length,
    expiringSoon: credentials.filter((c) => {
      const d = daysUntil(c.expiration_date);
      return d !== null && d >= 0 && d <= 30;
    }).length,
    expiring90: credentials.filter((c) => {
      const d = daysUntil(c.expiration_date);
      return d !== null && d > 30 && d <= 90;
    }).length,
  };

  return {
    credentials,
    isLoading: query.isLoading,
    error: query.error,
    stats,
    addCredential,
    updateCredential,
    deleteCredential,
    types: CREDENTIAL_TYPES,
    statuses: CREDENTIAL_STATUSES,
  };
}
