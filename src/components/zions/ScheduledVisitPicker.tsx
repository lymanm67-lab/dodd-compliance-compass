import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarClock } from "lucide-react";
import { getScheduledVisits, type ScheduledVisit } from "@/lib/zions/schedule";

type Props = {
  onPick: (visit: ScheduledVisit) => void;
  hint?: string;
};

/**
 * Compact picker that lets a DSP pre-fill a Log Visit form
 * from a visit already entered on the Schedule step.
 */
export function ScheduledVisitPicker({ onPick, hint = "Prefills client, time, and address from today's Schedule." }: Props) {
  const [visits, setVisits] = useState<ScheduledVisit[]>([]);

  useEffect(() => {
    const refresh = () => setVisits(getScheduledVisits());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("zions-schedule-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("zions-schedule-updated", refresh);
    };
  }, []);

  if (visits.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-100 flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-violet-500" />
        No scheduled visits yet — add one on the <b>Schedule</b> step to auto-fill this form.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-violet-200 bg-violet-50/60 p-3 space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-violet-700">
        <CalendarClock className="h-4 w-4" /> Use a scheduled visit
      </div>
      <Select
        onValueChange={(id) => {
          const v = visits.find((x) => x.id === id);
          if (v) onPick(v);
        }}
      >
        <SelectTrigger className="h-9 bg-white text-slate-900 placeholder:text-slate-600 [&>span]:text-slate-700">
          <SelectValue placeholder={`Pick from ${visits.length} scheduled visit${visits.length === 1 ? "" : "s"}…`} />
        </SelectTrigger>
        <SelectContent>
          {visits.map((v) => (
            <SelectItem key={v.id} value={v.id}>
              {(v.start || "--:--")}–{(v.end || "--:--")} · {v.clientName || "Unnamed"} · {v.service}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-[11px] text-slate-600">{hint}</p>
    </div>
  );
}
