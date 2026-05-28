// Read scheduled visits saved by ZionsScheduleForm (local-only).
const LS_KEY = "zions_employee_schedule_v1";
const LS_KEY_DEMO = "zions_employee_schedule_demo_v1";
const DEMO_FLAG = "zions_schedule_demo_mode";

export type ScheduledVisit = {
  id: string;
  start: string;
  end: string;
  clientName: string;
  service: string;
  address: string;
  county: string;
  authNumber?: string;
  notes?: string;
  employeeId?: string;
};

export type ScheduledPayload = { date: string; visits: ScheduledVisit[] };

function activeKey(): string {
  try {
    return localStorage.getItem(DEMO_FLAG) === "1" ? LS_KEY_DEMO : LS_KEY;
  } catch {
    return LS_KEY;
  }
}

export function getScheduledPayload(): ScheduledPayload | null {
  try {
    const raw = localStorage.getItem(activeKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.visits) return null;
    return parsed as ScheduledPayload;
  } catch {
    return null;
  }
}

export function getScheduledVisits(): ScheduledVisit[] {
  return getScheduledPayload()?.visits ?? [];
}

export function getScheduledDate(): string | null {
  return getScheduledPayload()?.date ?? null;
}

export const SCHEDULE_KEYS = { LS_KEY, LS_KEY_DEMO, DEMO_FLAG };
