import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface EvidenceRequirement {
  id: string;
  title: string;
  description: string | null;
  rule_area: string;
  rule_reference: string | null;
  program_type: string;
  required_frequency: string;
  evidence_type: string;
  golden_library_item_id: string | null;
  is_active: boolean;
  created_at: string;
}

export function useEvidenceRequirements() {
  const { user } = useAuth();
  const [requirements, setRequirements] = useState<EvidenceRequirement[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequirements = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("evidence_requirements")
      .select("*")
      .eq("user_id", user.id)
      .order("rule_area")
      .limit(200);
    setRequirements((data as EvidenceRequirement[]) || []);
    setLoading(false);
  };

  const createRequirement = async (req: Partial<EvidenceRequirement>) => {
    if (!user) return null;
    const insertData = { ...req, user_id: user.id } as any;
    const { data, error } = await supabase
      .from("evidence_requirements")
      .insert(insertData)
      .select()
      .single();
    if (error) throw error;
    await fetchRequirements();
    return data;
  };

  const updateRequirement = async (id: string, updates: Partial<EvidenceRequirement>) => {
    const { error } = await supabase
      .from("evidence_requirements")
      .update(updates)
      .eq("id", id);
    if (error) throw error;
    await fetchRequirements();
  };

  useEffect(() => {
    fetchRequirements();
  }, [user]);

  return { requirements, loading, fetchRequirements, createRequirement, updateRequirement };
}
