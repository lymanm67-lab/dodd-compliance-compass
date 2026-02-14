import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface DigestRecord {
  id: string;
  ready_score: number;
  summary: string | null;
  risk_areas: any[];
  missing_evidence: any[];
  recommendations: any[];
  stats: any;
  generated_at: string;
}

export function useDigitalLaborDigests() {
  const { user } = useAuth();
  const [digests, setDigests] = useState<DigestRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDigests = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("digital_labor_digests")
      .select("*")
      .eq("user_id", user.id)
      .order("generated_at", { ascending: false })
      .limit(10);
    setDigests((data as DigestRecord[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDigests();
  }, [user]);

  return { digests, loading, fetchDigests, latestDigest: digests[0] || null };
}
