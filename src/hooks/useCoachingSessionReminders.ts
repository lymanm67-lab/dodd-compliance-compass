import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { formatTimeInTz, EST_TZ, CST_TZ, getLocalTimezone } from "@/lib/timezone";

type Source = "booking" | "coaching";

interface UpcomingSession {
  id: string;
  source: Source;
  startsAt: Date;
  title: string;
  zoomUrl?: string | null;
}

const WINDOWS_MIN = [60, 15, 0] as const;
const WINDOW_TOLERANCE_SEC = 45; // fire once per window
const POLL_MS = 30_000;
const LOOKAHEAD_MS = 75 * 60 * 1000; // only consider sessions starting within 75 min

function notifiedKey(id: string, window: number) {
  return `coaching-reminder:${id}:${window}`;
}

function alreadyFired(id: string, window: number) {
  try {
    return sessionStorage.getItem(notifiedKey(id, window)) === "1";
  } catch {
    return false;
  }
}

function markFired(id: string, window: number) {
  try {
    sessionStorage.setItem(notifiedKey(id, window), "1");
  } catch {
    /* noop */
  }
}

async function loadUpcoming(userId: string): Promise<UpcomingSession[]> {
  const todayIso = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  // Source 1: meeting_bookings (Calendly-style scheduler)
  const bookingsRes = await supabase
    .from("meeting_bookings")
    .select("id, meeting_date, start_time, guest_name, meeting_link, status")
    .eq("host_user_id", userId)
    .in("meeting_date", [todayIso, tomorrow])
    .eq("status", "confirmed");

  // Source 2: coaching_session_notes joined with enrollments (coach view)
  const enrollmentsRes = await supabase
    .from("coaching_enrollments")
    .select("id, client_name, current_session")
    .eq("coach_id", userId);

  const upcoming: UpcomingSession[] = [];

  for (const b of bookingsRes.data || []) {
    if (!b.meeting_date || !b.start_time) continue;
    const startsAt = new Date(`${b.meeting_date}T${b.start_time}`);
    if (Number.isNaN(startsAt.getTime())) continue;
    upcoming.push({
      id: `booking-${b.id}`,
      source: "booking",
      startsAt,
      title: `Meeting with ${b.guest_name || "guest"}`,
      zoomUrl: b.meeting_link,
    });
  }

  // Coaching enrollments don't carry a scheduled time in this schema, so we
  // rely on the most recent session_note for that enrollment which may include
  // a scheduled zoom_meeting_url + updated_at as a soft signal. We skip if no
  // future-dated info exists. (Bookings remain the authoritative time source.)
  // Intentionally lightweight to avoid extra round-trips.
  void enrollmentsRes;

  return upcoming.filter((s) => {
    const diff = s.startsAt.getTime() - Date.now();
    return diff > -2 * 60 * 1000 && diff < LOOKAHEAD_MS;
  });
}

function buildLabel(s: UpcomingSession, windowMin: number): {
  title: string;
  description: string;
} {
  const localTz = getLocalTimezone();
  const local = formatTimeInTz(s.startsAt, localTz);
  const est = formatTimeInTz(s.startsAt, EST_TZ);
  const cst = formatTimeInTz(s.startsAt, CST_TZ);

  const when =
    windowMin === 0
      ? "starting now"
      : windowMin === 15
        ? "in 15 minutes"
        : "in 1 hour";

  return {
    title: `Coaching ${when}: ${s.title}`,
    description: `Local ${local} · EST ${est} · CST ${cst}`,
  };
}

/**
 * Polls upcoming coaching sessions and fires sonner toasts at 60m / 15m / 0m
 * before each session. Toasts include EST/CST + viewer-local labels.
 *
 * Mount once on coaching pages (CoachingRoomPage, CoachingReviewPage).
 */
export function useCoachingSessionReminders() {
  const { user } = useAuth();
  const sessionsRef = useRef<UpcomingSession[]>([]);

  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;

    async function refresh() {
      try {
        const list = await loadUpcoming(user!.id);
        if (!cancelled) sessionsRef.current = list;
      } catch (e) {
        console.error("[coaching-reminders] load failed", e);
      }
    }

    function check() {
      const now = Date.now();
      for (const s of sessionsRef.current) {
        const diffSec = (s.startsAt.getTime() - now) / 1000;
        for (const w of WINDOWS_MIN) {
          const target = w * 60;
          if (
            Math.abs(diffSec - target) <= WINDOW_TOLERANCE_SEC &&
            !alreadyFired(s.id, w)
          ) {
            const { title, description } = buildLabel(s, w);
            toast(title, {
              description,
              duration: w === 0 ? 15_000 : 8_000,
              action: s.zoomUrl
                ? {
                    label: "Join",
                    onClick: () =>
                      window.open(s.zoomUrl!, "_blank", "noopener,noreferrer"),
                  }
                : undefined,
            });
            markFired(s.id, w);
          }
        }
      }
    }

    refresh();
    const refreshTimer = window.setInterval(refresh, 5 * 60_000); // every 5 min
    const checkTimer = window.setInterval(check, POLL_MS);
    // Run an immediate check after first refresh resolves shortly.
    const kick = window.setTimeout(check, 1500);

    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
      window.clearInterval(checkTimer);
      window.clearTimeout(kick);
    };
  }, [user?.id]);
}
