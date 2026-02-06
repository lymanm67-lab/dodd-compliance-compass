import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface AutomationStep {
  id: string;
  type: "email" | "wait" | "condition" | "tag" | "score";
  config: Record<string, unknown>;
  label: string;
}

export interface EmailAutomation {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  trigger_config: Record<string, unknown>;
  steps: AutomationStep[];
  status: string;
  total_entered: number;
  total_completed: number;
  created_at: string;
  updated_at: string;
}

export function useEmailAutomations() {
  const [automations, setAutomations] = useState<EmailAutomation[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchAutomations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("email_automations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching automations:", error);
    } else {
      setAutomations((data as unknown as EmailAutomation[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAutomations();
  }, []);

  const createAutomation = async (automation: Partial<EmailAutomation>) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;

    const { data, error } = await supabase
      .from("email_automations")
      .insert({ ...automation, user_id: userData.user.id } as never)
      .select()
      .single();

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return null;
    }
    fetchAutomations();
    return data as unknown as EmailAutomation;
  };

  const updateAutomation = async (id: string, updates: Partial<EmailAutomation>) => {
    const { error } = await supabase
      .from("email_automations")
      .update(updates as never)
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    fetchAutomations();
    return true;
  };

  const deleteAutomation = async (id: string) => {
    const { error } = await supabase
      .from("email_automations")
      .delete()
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    fetchAutomations();
    return true;
  };

  const toggleStatus = async (id: string) => {
    const auto = automations.find(a => a.id === id);
    if (!auto) return;
    const newStatus = auto.status === "active" ? "paused" : "active";
    await updateAutomation(id, { status: newStatus });
  };

  return {
    automations,
    loading,
    fetchAutomations,
    createAutomation,
    updateAutomation,
    deleteAutomation,
    toggleStatus,
  };
}
