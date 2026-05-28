/**
 * Lightweight handoff between the Schedule step (AdvancedScheduler) and the
 * Clock step (ZionsUnifiedClock / EVV / Quick Clock) in the Zion's Employee
 * Portal. Persisted in localStorage so a page refresh keeps the active shift,
 * and broadcast via a custom event so live components update immediately.
 */

const KEY = "zions:activeShift";
const EVT = "zions:activeShiftChanged";
export const ZIONS_START_SHIFT_EVT = "zions:startShift";

export interface ActiveShift {
  shiftId: string;
  clientName: string;
  service: string;
  address: string;
  startTime: string;  // "HH:mm"
  endTime: string;    // "HH:mm"
  shiftDate: string;  // "yyyy-MM-dd"
}

export function getActiveShift(): ActiveShift | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ActiveShift) : null;
  } catch {
    return null;
  }
}

export function setActiveShift(shift: ActiveShift) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(shift));
  window.dispatchEvent(new CustomEvent(EVT));
}

export function clearActiveShift() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent(EVT));
}

/** Subscribe to active-shift changes. Returns an unsubscribe fn. */
export function onActiveShiftChange(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(EVT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function formatShiftLabel(s: ActiveShift): string {
  const parts = [s.clientName, s.service, `${to12h(s.startTime)}–${to12h(s.endTime)}`].filter(Boolean);
  return parts.join(" · ");
}

function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (isNaN(h)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const hr = ((h + 11) % 12) + 1;
  return `${hr}:${String(m ?? 0).padStart(2, "0")} ${period}`;
}
