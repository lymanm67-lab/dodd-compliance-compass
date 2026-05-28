import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

const SERVICE_TYPES = [
  "Personal Care", "Homemaker", "Respite", "Adult Day Services",
  "Vocational Habilitation", "Non-Medical Transportation", "Home Health",
  "Community Inclusion", "Skilled Nursing", "Other"
];
const ADLS = ["Bathing", "Dressing", "Toileting", "Feeding", "Mobility", "Transfers", "Medication reminder", "Meal prep", "Light housekeeping"];
const MOODS = ["Happy", "Calm", "Anxious", "Agitated", "Sad", "Tired", "Energetic"];

interface Client { id: string; first_name: string; last_name: string }

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  note: any | null;
  onSaved: () => void;
}

export function ShiftNoteDialog({ open, onOpenChange, note, onSaved }: Props) {
  const [clients, setClients] = useState<Client[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    if (!open) return;
    supabase.from("evv_clients").select("id, first_name, last_name").eq("status", "active").order("last_name").then(({ data }) => setClients(data || []));
    setForm(note ? {
      ...note,
      goals_worked: note.goals_worked || [],
      adls_completed: note.adls_completed || [],
    } : {
      service_date: new Date().toISOString().slice(0, 10),
      service_type: "Personal Care",
      narrative: "",
      goals_worked: [],
      adls_completed: [],
      incident_flag: false,
      supervisor_review_status: "pending",
    });
  }, [open, note]);

  const update = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const toggleArr = (k: string, item: string) => {
    const arr = form[k] || [];
    update(k, arr.includes(item) ? arr.filter((x: string) => x !== item) : [...arr, item]);
  };

  const save = async () => {
    if (!form.narrative?.trim()) { toast.error("Narrative is required"); return; }
    if (form.narrative.length > 10000) { toast.error("Narrative too long"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Not signed in"); setSaving(false); return; }

    const payload: any = {
      user_id: user.id,
      client_id: form.client_id || null,
      service_date: form.service_date,
      service_type: form.service_type,
      shift_start: form.shift_start || null,
      shift_end: form.shift_end || null,
      caregiver_name: form.caregiver_name || null,
      location: form.location || null,
      narrative: form.narrative.trim(),
      goals_worked: form.goals_worked,
      adls_completed: form.adls_completed,
      mood: form.mood || null,
      incident_flag: !!form.incident_flag,
      incident_details: form.incident_flag ? (form.incident_details || null) : null,
      supervisor_review_status: form.supervisor_review_status || "pending",
    };

    const { error } = note?.id
      ? await supabase.from("shift_notes").update(payload).eq("id", note.id)
      : await supabase.from("shift_notes").insert(payload);

    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(note?.id ? "Shift note updated" : "Shift note saved");
    onSaved();
  };

  const remove = async () => {
    if (!note?.id || !confirm("Delete this shift note?")) return;
    const { error } = await supabase.from("shift_notes").delete().eq("id", note.id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); onSaved(); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{note?.id ? "Edit Shift Note" : "New Shift Note"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Individual *</Label>
              <Select value={form.client_id || ""} onValueChange={(v) => update("client_id", v)}>
                <SelectTrigger><SelectValue placeholder="Select individual" /></SelectTrigger>
                <SelectContent>
                  {clients.length === 0 && <SelectItem value="__none" disabled>No clients yet — add in EVV</SelectItem>}
                  {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.first_name} {c.last_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Service Type</Label>
              <Select value={form.service_type} onValueChange={(v) => update("service_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SERVICE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Service Date</Label>
              <Input type="date" value={form.service_date || ""} onChange={(e) => update("service_date", e.target.value)} />
            </div>
            <div>
              <Label>Caregiver Name</Label>
              <Input value={form.caregiver_name || ""} maxLength={200} onChange={(e) => update("caregiver_name", e.target.value)} />
            </div>
            <div>
              <Label>Shift Start (EVV)</Label>
              <Input type="datetime-local" value={form.shift_start ? new Date(form.shift_start).toISOString().slice(0,16) : ""} onChange={(e) => update("shift_start", e.target.value)} />
            </div>
            <div>
              <Label>Shift End (EVV)</Label>
              <Input type="datetime-local" value={form.shift_end ? new Date(form.shift_end).toISOString().slice(0,16) : ""} onChange={(e) => update("shift_end", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Location</Label>
              <Input value={form.location || ""} maxLength={300} placeholder="Home, community site, etc." onChange={(e) => update("location", e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Narrative * <span className="text-xs text-muted-foreground">(what happened during the shift)</span></Label>
            <Textarea
              value={form.narrative || ""}
              maxLength={10000}
              rows={5}
              onChange={(e) => update("narrative", e.target.value)}
              placeholder="Describe activities, observations, goals worked, individual's response..."
            />
            <p className="text-xs text-muted-foreground mt-1">{(form.narrative || "").length} / 10000</p>
          </div>

          <div>
            <Label className="mb-2 block">ADLs Completed</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ADLS.map(a => (
                <label key={a} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={form.adls_completed?.includes(a)} onCheckedChange={() => toggleArr("adls_completed", a)} />
                  {a}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Mood / Affect</Label>
              <Select value={form.mood || ""} onValueChange={(v) => update("mood", v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {MOODS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Supervisor Review</Label>
              <Select value={form.supervisor_review_status || "pending"} onValueChange={(v) => update("supervisor_review_status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border rounded-lg p-3 bg-muted/30">
            <div className="flex items-center justify-between">
              <Label htmlFor="incident" className="cursor-pointer">Incident occurred during this shift</Label>
              <Switch id="incident" checked={!!form.incident_flag} onCheckedChange={(v) => update("incident_flag", v)} />
            </div>
            {form.incident_flag && (
              <Textarea
                className="mt-2"
                value={form.incident_details || ""}
                maxLength={5000}
                rows={3}
                placeholder="Describe the incident. (You should also file an MUI report if required.)"
                onChange={(e) => update("incident_details", e.target.value)}
              />
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          {note?.id && (
            <Button variant="ghost" size="sm" onClick={remove} className="mr-auto text-destructive">
              <Trash2 className="h-4 w-4 mr-1" /> Delete
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Shift Note"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
