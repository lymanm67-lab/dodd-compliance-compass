import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type PausePrepConfig = {
  pause_lift_date: string;
  banner_enabled: boolean;
  banner_message: string | null;
};

export function usePausePrepConfig() {
  const [config, setConfig] = useState<PausePrepConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase
      .from("pause_prep_config")
      .select("pause_lift_date, banner_enabled, banner_message")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (mounted) {
          setConfig(data as PausePrepConfig | null);
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  return { config, loading };
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr).getTime();
  const diff = target - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
