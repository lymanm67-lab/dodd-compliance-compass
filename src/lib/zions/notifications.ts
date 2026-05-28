// Zion's Caregivers — staff activity notifications (frontend-only)
// Persists recipient/designee + per-event toggles + channels in localStorage.
// Listens to global custom events fired by clock + form components.
import { supabase } from "@/integrations/supabase/client";

export const ZIONS_CLOCK_EVT = "focusos:clockEvent";
export const ZIONS_FORM_EVT = "focusos:formSubmitted";
export const ZIONS_NOTIF_LOG_EVT = "zions:notifLogChanged";

const SETTINGS_KEY = "zions:notifSettings:v1";
const LOG_KEY = "zions:notifLog:v1";

export type ZionsEventKind = "clockIn" | "clockOut" | "formSubmit";

export interface ZionsNotifSettings {
  primaryName: string;
  primaryEmail: string;
  designeeName: string;
  designeeEmail: string;
  events: Record<ZionsEventKind, boolean>;
  channels: { email: boolean; inApp: boolean };
}

const DEFAULTS: ZionsNotifSettings = {
  primaryName: "Devaner Hamler",
  primaryEmail: "", // owner fills in
  designeeName: "",
  designeeEmail: "",
  events: { clockIn: true, clockOut: true, formSubmit: true },
  channels: { email: true, inApp: true },
};

export function getZionsNotifSettings(): ZionsNotifSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULTS,
      ...parsed,
      events: { ...DEFAULTS.events, ...(parsed?.events ?? {}) },
      channels: { ...DEFAULTS.channels, ...(parsed?.channels ?? {}) },
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function setZionsNotifSettings(s: ZionsNotifSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export interface ZionsLogEntry {
  id: string;
  ts: string; // ISO
  kind: ZionsEventKind;
  title: string;
  detail?: string;
  read: boolean;
  emailedTo?: string[];
}

export function getZionsLog(): ZionsLogEntry[] {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeLog(entries: ZionsLogEntry[]) {
  localStorage.setItem(LOG_KEY, JSON.stringify(entries.slice(0, 100)));
  window.dispatchEvent(new CustomEvent(ZIONS_NOTIF_LOG_EVT));
}

export function markAllZionsRead() {
  writeLog(getZionsLog().map((e) => ({ ...e, read: true })));
}

export function clearZionsLog() {
  writeLog([]);
}

export function unreadZionsCount(): number {
  return getZionsLog().filter((e) => !e.read).length;
}

interface NotifyInput {
  kind: ZionsEventKind;
  title: string;
  detail?: string;
  staffName?: string;
  formTitle?: string;
  individualServed?: string;
  fieldsSummary?: Array<{ label: string; value: string }>;
}

export async function notifyZionsEvent(input: NotifyInput) {
  const s = getZionsNotifSettings();
  if (!s.events[input.kind]) return;

  const recipients = [s.primaryEmail, s.designeeEmail]
    .map((e) => e.trim())
    .filter((e) => /\S+@\S+\.\S+/.test(e));

  // In-app log
  if (s.channels.inApp) {
    const entry: ZionsLogEntry = {
      id: crypto.randomUUID(),
      ts: new Date().toISOString(),
      kind: input.kind,
      title: input.title,
      detail: input.detail,
      read: false,
      emailedTo: s.channels.email ? recipients : [],
    };
    writeLog([entry, ...getZionsLog()]);
  }

  // Email channel — uses existing form-submission-supervisor template
  if (s.channels.email && recipients.length > 0) {
    const submittedAt = new Date().toLocaleString();
    for (const email of recipients) {
      const idem = `zions-${input.kind}-${Date.now()}-${email}`;
      try {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "form-submission-supervisor",
            recipientEmail: email,
            idempotencyKey: idem,
            templateData: {
              supervisorName: email === s.primaryEmail ? s.primaryName : s.designeeName || "Designee",
              staffName: input.staffName || "Zion's caregiver",
              formTitle: input.formTitle || input.title,
              category:
                input.kind === "clockIn"
                  ? "Clock In"
                  : input.kind === "clockOut"
                  ? "Clock Out"
                  : "Form Submission",
              individualServed: input.individualServed,
              submittedAt,
              fieldsSummary: input.fieldsSummary,
            },
          },
        });
      } catch {
        /* swallow — in-app log still records */
      }
    }
  }
}
