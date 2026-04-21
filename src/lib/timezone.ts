// Timezone conversion utilities for coaching room and scheduling.
// Default behavior: render times in the viewer's local timezone, with optional
// helpers for EST (America/New_York) and CST (America/Chicago) display.

export const EST_TZ = "America/New_York";
export const CST_TZ = "America/Chicago";

export function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function getLocalTimezoneAbbr(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZoneName: "short",
      hour: "numeric",
    }).formatToParts(date);
    return parts.find((p) => p.type === "timeZoneName")?.value || "";
  } catch {
    return "";
  }
}

export function formatTimeInTz(
  date: Date | string,
  tz: string = getLocalTimezone(),
  opts: { showTz?: boolean; tzLabel?: string } = {},
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const showTz = opts.showTz ?? true;
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: tz,
  }).format(d);
  if (!showTz) return time;
  const label =
    opts.tzLabel ??
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "short",
      hour: "numeric",
    })
      .formatToParts(d)
      .find((p) => p.type === "timeZoneName")?.value ??
    "";
  return label ? `${time} ${label}` : time;
}

export function formatDateTimeInTz(
  date: Date | string,
  tz: string = getLocalTimezone(),
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: tz,
    timeZoneName: "short",
  }).format(d);
}

export function dateTimeInTz(
  dateStr: string,
  timeStr: string,
  tz: string = EST_TZ,
): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const utcGuess = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
  const tzString = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcGuess));
  const get = (t: string) => Number(tzString.find((p) => p.type === t)?.value);
  const asUtcOfTz = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  const offset = asUtcOfTz - utcGuess;
  return new Date(utcGuess - offset);
}

export function multiZoneLabel(date: Date | string): {
  local: string;
  est: string;
  cst: string;
  localTz: string;
} {
  const localTz = getLocalTimezone();
  return {
    local: formatTimeInTz(date, localTz),
    est: formatTimeInTz(date, EST_TZ),
    cst: formatTimeInTz(date, CST_TZ),
    localTz,
  };
}
