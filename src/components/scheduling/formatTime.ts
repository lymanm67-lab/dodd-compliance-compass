// Convert "HH:MM" or "HH:MM:SS" 24h to 12h "h:MM AM/PM"
export function to12h(t: string): string {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const m = (mStr ?? "00").padStart(2, "0");
  if (isNaN(h)) return t;
  const period = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${period}`;
}

export function range12h(start: string, end: string): string {
  return `${to12h(start)} – ${to12h(end)}`;
}
