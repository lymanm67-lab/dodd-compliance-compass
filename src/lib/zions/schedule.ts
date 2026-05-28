// Read scheduled visits saved by ZionsScheduleForm (local-only).
const LS_KEY = "zions_employee_schedule_v1";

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

export function getScheduledPayload(): ScheduledPayload | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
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
