import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface MUIIncident {
  id: string;
  user_id: string;
  category: string;
  severity: string;
  status: string;
  occurred_at: string;
  reported_at: string | null;
  investigation_due_at: string | null;
  closed_at: string | null;
  individual_name: string | null;
  location: string | null;
  description: string | null;
  action_taken: string | null;
  investigator_notes: string | null;
  dodd_case_number: string | null;
  reported_to_board: boolean;
  created_at: string;
  updated_at: string;
}

export type MUIIncidentInput = Partial<Omit<MUIIncident, "id" | "user_id" | "created_at" | "updated_at">> & {
  category: string;
  occurred_at: string;
};

export function useMUIIncidents() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<MUIIncident[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) {
      setIncidents([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("mui_incidents")
      .select("*")
      .eq("user_id", user.id)
      .order("occurred_at", { ascending: false });
    if (error) {
      console.error(error);
      toast.error("Failed to load MUI incidents");
    } else {
      setIncidents((data as MUIIncident[]) || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (input: MUIIncidentInput) => {
    if (!user) { toast.error("Sign in required"); return null; }
    const { data, error } = await supabase
      .from("mui_incidents")
      .insert({ ...input, user_id: user.id } as any)
      .select()
      .single();
    if (error) { toast.error(error.message); return null; }
    toast.success("Incident logged");
    await fetch();
    return data as MUIIncident;
  };

  const update = async (id: string, input: Partial<MUIIncidentInput>) => {
    const { error } = await supabase
      .from("mui_incidents")
      .update(input as any)
      .eq("id", id);
    if (error) { toast.error(error.message); return false; }
    toast.success("Incident updated");
    await fetch();
    return true;
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("mui_incidents").delete().eq("id", id);
    if (error) { toast.error(error.message); return false; }
    toast.success("Incident deleted");
    await fetch();
    return true;
  };

  // Stats
  const now = Date.now();
  const stats = {
    total: incidents.length,
    open: incidents.filter(i => i.status === "open").length,
    investigating: incidents.filter(i => i.status === "investigating").length,
    closed: incidents.filter(i => i.status === "closed").length,
    overdue: incidents.filter(i =>
      i.status !== "closed" && i.investigation_due_at &&
      new Date(i.investigation_due_at).getTime() < now
    ).length,
    unreported: incidents.filter(i => !i.reported_at && i.status !== "closed").length,
  };

  return { incidents, loading, stats, refetch: fetch, create, update, remove };
}
