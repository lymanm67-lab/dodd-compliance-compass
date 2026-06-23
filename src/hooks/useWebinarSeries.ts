import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type WebinarSeries = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  hero_supporting: string | null;
  brand_primary: string | null;
  brand_accent: string | null;
  brand_gold: string | null;
  active: boolean;
};

export type WebinarGuest = {
  id: string;
  name: string;
  title: string | null;
  company: string | null;
  photo_url: string | null;
  bio: string | null;
  expertise: string | null;
  contact_url: string | null;
  disclaimer_override: string | null;
};

export type WebinarSession = {
  id: string;
  series_id: string;
  session_number: number;
  scheduled_at: string;
  title: string;
  focus_area: string | null;
  description: string | null;
  status: "upcoming" | "live" | "replay" | "closed";
  zoom_url: string | null;
  replay_url: string | null;
  pricing_model: "free" | "paid" | "focusos_included";
  price_cents: number;
  bonus_text: string | null;
  cta_label: string | null;
  cta_url: string | null;
  guest_speaker_id: string | null;
  guest?: WebinarGuest | null;
};

export function useWebinarSeries(slug: string) {
  const [series, setSeries] = useState<WebinarSeries | null>(null);
  const [sessions, setSessions] = useState<WebinarSession[]>([]);
  const [guests, setGuests] = useState<Record<string, WebinarGuest>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      const { data: ser } = await supabase
        .from("webinar_series" as any)
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (cancel || !ser) {
        setLoading(false);
        return;
      }
      const s = ser as unknown as WebinarSeries;
      const { data: sess } = await supabase
        .from("webinar_sessions" as any)
        .select("*")
        .eq("series_id", s.id)
        .order("scheduled_at", { ascending: true });
      const { data: gs } = await supabase
        .from("webinar_guest_speakers" as any)
        .select("*");
      if (cancel) return;
      setSeries(s);
      setSessions((sess as unknown as WebinarSession[]) || []);
      const map: Record<string, WebinarGuest> = {};
      ((gs as unknown as WebinarGuest[]) || []).forEach((g) => (map[g.id] = g));
      setGuests(map);
      setLoading(false);
    })();
    return () => {
      cancel = true;
    };
  }, [slug]);

  const sessionsWithGuest = sessions.map((s) => ({
    ...s,
    guest: s.guest_speaker_id ? guests[s.guest_speaker_id] || null : null,
  }));

  return { series, sessions: sessionsWithGuest, guests, loading };
}
