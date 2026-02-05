import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

const CURRENT_VERSION = "1.0";

export function useHIPAAAcknowledgment() {
  const { user } = useAuth();
  const [hasAcknowledged, setHasAcknowledged] = useState<boolean | null>(null);
  const [acknowledgmentData, setAcknowledgmentData] = useState<{ full_name: string; acknowledged_at: string; version: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkAcknowledgment = useCallback(async () => {
    if (!user) {
      setHasAcknowledged(null);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("hipaa_acknowledgments")
        .select("id, full_name, acknowledged_at, version")
        .eq("user_id", user.id)
        .eq("version", CURRENT_VERSION)
        .maybeSingle();

      if (error) throw error;
      setHasAcknowledged(!!data);
      if (data) setAcknowledgmentData({ full_name: data.full_name, acknowledged_at: data.acknowledged_at, version: data.version });
    } catch (err) {
      console.error("Error checking HIPAA acknowledgment:", err);
      setHasAcknowledged(false);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    checkAcknowledgment();
  }, [checkAcknowledgment]);

  const submitAcknowledgment = useCallback(async (fullName: string) => {
    if (!user) return false;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("hipaa_acknowledgments").insert({
        user_id: user.id,
        full_name: fullName,
        version: CURRENT_VERSION,
        user_agent: navigator.userAgent,
      });

      if (error) throw error;
      setHasAcknowledged(true);
      return true;
    } catch (err) {
      console.error("Error submitting HIPAA acknowledgment:", err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [user]);

  return {
    hasAcknowledged,
    acknowledgmentData,
    isLoading,
    isSubmitting,
    submitAcknowledgment,
    currentVersion: CURRENT_VERSION,
  };
}
