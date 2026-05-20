import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

export interface TemplateRow {
  id: string;
  name: string;
  role: string;
  start_time: string;
  end_time: string;
  location: string | null;
  days_of_week: number[];
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ROLES = ["DSP", "QIDP", "RN", "LPN", "Manager", "Driver", "Other"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TemplateRow | null;
  onSaved: () => void;
}

export default function TemplateEditorDialog({ open, onOpenChange, template, onSaved }: Props) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("DSP");
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("15:00");
  const [location, setLocation] = useState("");
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(template?.name ?? "");
    setRole(template?.role ?? "DSP");
    setStartTime((template?.start_time ?? "07:00").slice(0, 5));
    setEndTime((template?.end_time ?? "15:00").slice(0, 5));
    setLocation(template?.location ?? "");
    setDays(template?.days_of_week ?? [1, 2, 3, 4, 5]);
  }, [open, template]);

  const toggleDay = (d: number) => {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());
  };

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Template name required"); return; }
    if (endTime <= startTime) { toast.error("End time must be after start"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Sign in to save"); setSaving(false); return; }

    const payload = {
      user_id: user.id,
      name: name.trim(),
      role,
      start_time: startTime,
      end_time: endTime,
      location: location.trim() || null,
      days_of_week: days,
    };

    const { error } = template
      ? await supabase.from("schedule_shift_templates").update(payload).eq("id", template.id)
      : await supabase.from("schedule_shift_templates").insert(payload);

    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(template ? "Template updated" : "Template saved");
    onSaved();
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!template) return;
    if (!confirm("Delete this template?")) return;
    const { error } = await supabase.from("schedule_shift_templates").delete().eq("id", template.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Template deleted");
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{template ? "Edit Template" : "New Shift Template"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Template Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Morning DSP" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Location</Label>
              <Input value={location} onChange={e => setLocation(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Start</Label>
              <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
            <div>
              <Label>End</Label>
              <Input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Days of week (click to toggle)</Label>
            <div className="flex gap-1 mt-1">
              {DAY_NAMES.map((d, i) => (
                <Badge
                  key={d}
                  variant={days.includes(i) ? "default" : "outline"}
                  className="cursor-pointer px-2 py-1"
                  onClick={() => toggleDay(i)}
                >
                  {d}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter className="flex sm:justify-between">
          {template ? (
            <Button variant="outline" onClick={handleDelete} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-1" />Delete
            </Button>
          ) : <div />}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
