import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { RoleWalkthrough } from "@/data/roleWalkthroughs";

interface DemoRecord {
  id: string;
  record_type: string;
  payload: Record<string, unknown>;
  created_at: string;
}

/**
 * Seeds and manages sandbox demo data per role walkthrough.
 * All records live in `demo_walkthrough_records` with is_demo=true,
 * scoped by RLS to the current user.
 */
export function useDemoSeed(walkthrough: RoleWalkthrough) {
  const [records, setRecords] = useState<DemoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("demo_walkthrough_records")
      .select("id, record_type, payload, created_at")
      .eq("walkthrough_id", walkthrough.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error("[useDemoSeed] load failed", error);
      setRecords([]);
    } else {
      setRecords((data as DemoRecord[]) ?? []);
    }
    setLoading(false);
  }, [walkthrough.id]);

  useEffect(() => {
    load();
  }, [load]);

  const seed = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Sign in to use Demo Mode");
      return;
    }
    setSeeding(true);
    const rows = walkthrough.demoSeed.map((s) => ({
      user_id: user.id,
      walkthrough_id: walkthrough.id,
      record_type: s.recordType,
      payload: s.payload as never,
      is_demo: true,
    }));
    const { error } = await supabase.from("demo_walkthrough_records").insert(rows);
    setSeeding(false);
    if (error) {
      toast.error("Could not seed demo data", { description: error.message });
      return;
    }
    toast.success(`${rows.length} demo records added to your sandbox`);
    await load();
  }, [walkthrough, load]);

  const reset = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setSeeding(true);
    const { error } = await supabase
      .from("demo_walkthrough_records")
      .delete()
      .eq("walkthrough_id", walkthrough.id)
      .eq("user_id", user.id);
    setSeeding(false);
    if (error) {
      toast.error("Could not reset demo data", { description: error.message });
      return;
    }
    toast.success("Demo data cleared");
    await load();
  }, [walkthrough.id, load]);

  return { records, loading, seeding, seed, reset, refresh: load };
}
