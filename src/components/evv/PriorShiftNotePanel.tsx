import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { ShiftNoteAckPanel } from "@/components/shift-notes/ShiftNoteAckPanel";

interface PriorNote {
  id: string;
  service_date: string;
  service_type: string | null;
  shift_start: string | null;
  shift_end: string | null;
  caregiver_name: string | null;
  narrative: string;
}

/**
 * Live-mode hand-off panel: shows the most recent shift note logged for the
 * selected client (by any teammate) so the current DSP can review and
 * acknowledge it before delivering care.
 */
export function PriorShiftNotePanel({ clientId }: { clientId: string }) {
  const [note, setNote] = useState<PriorNote | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    setNote(null);
    (async () => {
      const { data } = await supabase
        .from("shift_notes")
        .select("id, service_date, service_type, shift_start, shift_end, caregiver_name, narrative")
        .eq("client_id", clientId)
        .order("service_date", { ascending: false })
        .limit(1);
      if (cancelled) return;
      setNote((data && data[0] as PriorNote) || null);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (!loaded) return null;
  if (!note) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">
        No prior shift notes for this individual yet — you'll be the first caregiver on record.
      </div>
    );
  }

  const when = note.shift_start && note.shift_end
    ? `${format(new Date(note.service_date), "MMM d")} · ${note.shift_start}–${note.shift_end}`
    : format(new Date(note.service_date), "MMM d, yyyy");

  return (
    <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
        <MessageSquare className="h-3.5 w-3.5" /> Prior shift note — review before clock-in
      </div>
      <div className="rounded-md bg-white border border-indigo-100 p-2.5 text-xs space-y-1">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-semibold text-slate-900">
            {note.caregiver_name || "Teammate"}
          </span>
          <span className="text-slate-500">{when}</span>
        </div>
        <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{note.narrative}</p>
      </div>
      <ShiftNoteAckPanel noteId={note.id} demo={false} />
    </div>
  );
}
