import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Caregiver, Certification } from "@/lib/caregiverMatching";

const KNOWN_CERTS: Certification[] = ["CPR", "First Aid", "MUI", "DSP", "Med Admin", "Driver's License", "BLS"];

function normalizeCerts(raw: unknown): Certification[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c) => String(c).trim())
    .map((c) => KNOWN_CERTS.find((k) => k.toLowerCase() === c.toLowerCase()))
    .filter((c): c is Certification => Boolean(c));
}

/**
 * Live data source for the AI Caregiver Matcher.
 * Maps `staff_members` rows (scoped to the signed-in user's agency via RLS)
 * into the Caregiver shape the scorer expects. Missing fields fall back to
 * neutral defaults so the page degrades gracefully:
 *   - lat/lng: 0,0 (scorer treats absence on shift as neutral; we mark a flag below)
 *   - performanceRating: 4.0 (neutral)
 *   - hoursThisWeek: 0
 *   - availability: open 24/7 every day (so they don't hard-fail)
 */
export function useLiveCaregivers(enabled: boolean) {
  const { user } = useAuth();
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !user) {
      setCaregivers([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("evv_caregivers")
        .select("id, first_name, last_name, certifications, status")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("first_name");
      if (cancelled) return;
      if (err) {
        setError(err.message);
        setCaregivers([]);
      } else {
        const mapped: Caregiver[] = (data ?? []).map((row: any) => ({
          id: row.id,
          name: `${row.first_name} ${row.last_name}`.trim(),
          lat: 0,
          lng: 0,
          certifications: normalizeCerts(row.certifications),
          performanceRating: 4.0,
          hoursThisWeek: 0,
          availability: Array.from({ length: 7 }, (_, i) => ({
            dayOfWeek: i + 1,
            startTime: "00:00",
            endTime: "23:59",
          })),
        }));
        setCaregivers(mapped);
      }
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [enabled, user]);

  return { caregivers, loading, error };
}
