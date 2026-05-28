import { useMemo } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, Smile, AlertTriangle, ListChecks } from "lucide-react";

/**
 * Structured Shift Notes for an active EVV visit.
 * Quick-pick chips append to the underlying notes string so the
 * final string sent to evv_visits.visit_notes captures both
 * structured tags and free-text observations.
 */
const TASKS = [
  "Personal care",
  "Meal prep",
  "Medication reminder",
  "Light housekeeping",
  "Transportation",
  "Community outing",
  "Behavioral support",
  "Skill building",
];

const MOODS = ["Calm", "Engaged", "Tired", "Anxious", "Agitated", "Happy"];

const CONCERNS = [
  "Skin issue",
  "Fall / near-fall",
  "Med refusal",
  "Behavior incident",
  "Equipment issue",
  "Family concern",
];

function toggleTag(notes: string, prefix: string, tag: string): string {
  const line = `${prefix}: ${tag}`;
  const lines = notes.split("\n").filter(Boolean);
  const idx = lines.findIndex((l) => l.trim() === line);
  if (idx >= 0) {
    lines.splice(idx, 1);
  } else {
    lines.unshift(line);
  }
  return lines.join("\n");
}

function hasTag(notes: string, prefix: string, tag: string): boolean {
  return notes.split("\n").some((l) => l.trim() === `${prefix}: ${tag}`);
}

export function ShiftNotesSection({
  notes,
  onChange,
}: {
  notes: string;
  onChange: (next: string) => void;
}) {
  const wordCount = useMemo(
    () => notes.trim().split(/\s+/).filter(Boolean).length,
    [notes]
  );

  const Chip = ({
    label,
    active,
    onClick,
    tone,
  }: {
    label: string;
    active: boolean;
    onClick: () => void;
    tone: "emerald" | "sky" | "amber";
  }) => {
    const toneMap = {
      emerald: active
        ? "bg-emerald-600 text-white border-emerald-600"
        : "bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50",
      sky: active
        ? "bg-sky-600 text-white border-sky-600"
        : "bg-white text-sky-800 border-sky-300 hover:bg-sky-50",
      amber: active
        ? "bg-amber-600 text-white border-amber-600"
        : "bg-white text-amber-800 border-amber-300 hover:bg-amber-50",
    } as const;
    return (
      <button
        type="button"
        onClick={onClick}
        className={`text-xs px-2.5 py-1 rounded-full border transition ${toneMap[tone]}`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="rounded-xl border bg-white p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-slate-700" />
          <h4 className="text-sm font-semibold text-slate-900">Shift Notes</h4>
        </div>
        <Badge variant="outline" className="text-[10px]">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </Badge>
      </div>

      {/* Tasks completed */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <ListChecks className="h-3.5 w-3.5 text-emerald-600" />
          Tasks completed
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TASKS.map((t) => (
            <Chip
              key={t}
              label={t}
              tone="emerald"
              active={hasTag(notes, "Task", t)}
              onClick={() => onChange(toggleTag(notes, "Task", t))}
            />
          ))}
        </div>
      </div>

      {/* Client mood */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <Smile className="h-3.5 w-3.5 text-sky-600" />
          Client mood / engagement
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MOODS.map((m) => (
            <Chip
              key={m}
              label={m}
              tone="sky"
              active={hasTag(notes, "Mood", m)}
              onClick={() => onChange(toggleTag(notes, "Mood", m))}
            />
          ))}
        </div>
      </div>

      {/* Concerns / follow-ups */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
          Concerns / follow-up
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CONCERNS.map((c) => (
            <Chip
              key={c}
              label={c}
              tone="amber"
              active={hasTag(notes, "Concern", c)}
              onClick={() => onChange(toggleTag(notes, "Concern", c))}
            />
          ))}
        </div>
      </div>

      {/* Free-text narrative */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-700">
          Narrative (what happened during the shift)
        </label>
        <Textarea
          value={notes}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Describe activities, observations, and anything QA or the next caregiver should know..."
          rows={5}
          className="text-sm"
        />
        <p className="text-[11px] text-slate-500">
          Saved with the visit on Clock Out. Chips above auto-append tagged lines.
        </p>
      </div>
    </div>
  );
}
