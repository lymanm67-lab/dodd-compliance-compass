import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { POCPlan, POCFinding } from "@/types/poc";
import { toast } from "sonner";

interface POCRow {
  id: string;
  user_id: string;
  agency_name: string;
  owner_name: string;
  signer_title: string;
  contact_email: string;
  audit_date: string | null;
  surveyor_name: string;
  surveyor_agency: string;
  scope_summary: string;
  findings: unknown;
  provider_signature: string | null;
  date_signed: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const toPlan = (row: POCRow): POCPlan => ({
  id: row.id,
  user_id: row.user_id,
  agency_name: row.agency_name,
  owner_name: row.owner_name,
  signer_title: row.signer_title,
  contact_email: row.contact_email,
  audit_date: row.audit_date ?? "",
  surveyor_name: row.surveyor_name,
  surveyor_agency: row.surveyor_agency,
  scope_summary: row.scope_summary,
  findings: (Array.isArray(row.findings) ? row.findings : []) as POCFinding[],
  provider_signature: row.provider_signature,
  date_signed: row.date_signed,
  status: (row.status as POCPlan["status"]) ?? "draft",
  created_at: row.created_at,
  updated_at: row.updated_at,
});

export function usePOCPlans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<POCPlan[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setPlans([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("poc_plans" as never)
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("usePOCPlans refresh", error);
      toast.error("Failed to load POCs");
      setLoading(false);
      return;
    }
    setPlans(((data as unknown) as POCRow[]).map(toPlan));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const savePlan = useCallback(
    async (plan: POCPlan): Promise<POCPlan | null> => {
      if (!user) {
        toast.error("Please sign in to save your POC");
        return null;
      }
      const payload = {
        user_id: user.id,
        agency_name: plan.agency_name,
        owner_name: plan.owner_name,
        signer_title: plan.signer_title,
        contact_email: plan.contact_email,
        audit_date: plan.audit_date || null,
        surveyor_name: plan.surveyor_name,
        surveyor_agency: plan.surveyor_agency,
        scope_summary: plan.scope_summary,
        findings: plan.findings,
        provider_signature: plan.provider_signature,
        date_signed: plan.date_signed,
        status: plan.status,
      };
      let result;
      if (plan.id) {
        result = await supabase
          .from("poc_plans" as never)
          .update(payload)
          .eq("id", plan.id)
          .eq("user_id", user.id)
          .select()
          .single();
      } else {
        result = await supabase
          .from("poc_plans" as never)
          .insert(payload)
          .select()
          .single();
      }
      if (result.error) {
        console.error("savePlan", result.error);
        toast.error("Failed to save POC", { description: result.error.message });
        return null;
      }
      const saved = toPlan((result.data as unknown) as POCRow);
      await refresh();
      return saved;
    },
    [user, refresh],
  );

  const deletePlan = useCallback(
    async (id: string) => {
      if (!user) return;
      const { error } = await supabase
        .from("poc_plans" as never)
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);
      if (error) {
        toast.error("Failed to delete POC");
        return;
      }
      await refresh();
    },
    [user, refresh],
  );

  return { plans, loading, refresh, savePlan, deletePlan };
}
