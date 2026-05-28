import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle2, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import type { DemoAck } from "@/data/demoSharedShiftNotes";

interface Ack {
  id: string;
  user_id?: string;
  user_name?: string;
  initials: string;
  acknowledged_at: string;
}

interface Props {
  noteId: string;
  demo: boolean;
  /** Demo-only seed acknowledgments */
  seedAcks?: DemoAck[];
}

export function ShiftNoteAckPanel({ noteId, demo, seedAcks }: Props) {
  const [acks, setAcks] = useState<Ack[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [initials, setInitials] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    if (demo) {
      setAcks((seedAcks || []).map((a) => ({ ...a })));
      setLoaded(true);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (cancelled) return;
      setCurrentUserId(userData.user?.id ?? null);
      const { data, error } = await supabase
        .from("shift_note_acknowledgments")
        .select("id, user_id, initials, acknowledged_at")
        .eq("shift_note_id", noteId)
        .order("acknowledged_at", { ascending: true });
      if (cancelled) return;
      if (!error && data) setAcks(data as Ack[]);
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [noteId, demo, seedAcks]);

  const alreadyAcked = demo
    ? false
    : !!currentUserId && acks.some((a) => a.user_id === currentUserId);

  const submit = async () => {
    const trimmed = initials.trim().toUpperCase();
    if (!trimmed) return toast.error("Initials required");
    if (trimmed.length > 10) return toast.error("Initials too long");
    if (!confirmed) return toast.error("Please check the acknowledgment box");

    if (demo) {
      setAcks((prev) => [
        ...prev,
        {
          id: `demo-ack-${Date.now()}`,
          user_name: "You (demo)",
          initials: trimmed,
          acknowledged_at: new Date().toISOString(),
        },
      ]);
      setOpen(false);
      setInitials("");
      setConfirmed(false);
      toast.success("Demo acknowledgment recorded");
      return;
    }

    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setSaving(false);
      return toast.error("Not signed in");
    }
    const { data, error } = await supabase
      .from("shift_note_acknowledgments")
      .insert({
        shift_note_id: noteId,
        user_id: userData.user.id,
        initials: trimmed,
      })
      .select("id, user_id, initials, acknowledged_at")
      .single();
    setSaving(false);
    if (error) return toast.error(error.message);
    setAcks((prev) => [...prev, data as Ack]);
    setOpen(false);
    setInitials("");
    setConfirmed(false);
    toast.success("Acknowledgment recorded");
  };

  return (
    <div
      className="mt-3 rounded-lg border border-sky-200 bg-sky-50/60 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-900">
          <ShieldCheck className="h-3.5 w-3.5" />
          Hand-off acknowledgments
          <span className="text-sky-700 font-normal">({acks.length})</span>
        </div>
        {!alreadyAcked && !open && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
          >
            <UserCheck className="h-3.5 w-3.5 mr-1" /> Acknowledge
          </Button>
        )}
        {alreadyAcked && (
          <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> You acknowledged
          </span>
        )}
      </div>

      {loaded && acks.length > 0 && (
        <ul className="mt-2 space-y-1">
          {acks.map((a) => (
            <li key={a.id} className="text-xs text-slate-700 flex items-center gap-2">
              <span className="inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded bg-white border border-sky-200 font-semibold text-sky-800">
                {a.initials}
              </span>
              <span className="text-slate-800">{a.user_name || "Teammate"}</span>
              <span className="text-slate-500">
                · {format(new Date(a.acknowledged_at), "MMM d, h:mm a")}
              </span>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div className="mt-3 space-y-2 border-t border-sky-200 pt-3">
          <label className="text-xs font-medium text-slate-700 block">
            Your initials
            <Input
              autoFocus
              value={initials}
              maxLength={10}
              onChange={(e) => setInitials(e.target.value.toUpperCase())}
              placeholder="e.g. JL"
              className="mt-1 h-8 text-sm uppercase"
              onClick={(e) => e.stopPropagation()}
            />
          </label>
          <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
            <Checkbox
              checked={confirmed}
              onCheckedChange={(v) => setConfirmed(!!v)}
              className="mt-0.5"
            />
            <span>I have read and understood this shift note.</span>
          </label>
          <div className="flex gap-2 pt-1">
            <Button size="sm" onClick={submit} disabled={saving} className="h-7 text-xs">
              {saving ? "Saving…" : "Submit acknowledgment"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => {
                setOpen(false);
                setInitials("");
                setConfirmed(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
