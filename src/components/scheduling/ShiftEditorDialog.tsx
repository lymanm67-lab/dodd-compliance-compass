import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import type { StaffRow } from "./StaffEditorDialog";

export interface ShiftRow {
  id: string;
  staff_id: string | null;
  staff_name: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  role: string;
  location: string | null;
  client_name: string | null;
  status: string;
  match_score: number | null;
  notes: string | null;
}

const ROLES = ["DSP", "QIDP", "RN", "LPN", "Manager", "Driver", "Other"];
const STATUSES = ["scheduled", "confirmed", "in-progress", "completed", "cancelled", "no-show"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shift: ShiftRow | null;
  defaultDate?: Date;
  staff: StaffRow[];
  onSaved: () => void;
}

export default function ShiftEditorDialog({ open, onOpenChange, shift, defaultDate, staff, onSaved }: Props) {
  const [staffId, setStaffId] = useState<string>("open");
  const [staffName, setStaffName] = useState("Open Shift");
  const [shiftDate, setShiftDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [role, setRole] = useState("DSP");
  const [location, setLocation] = useState("");
  const [clientName, setClientName] = useState("");
  const [status, setStatus] = useState("scheduled");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStaffId(shift?.staff_id ?? "open");
    setStaffName(shift?.staff_name ?? "Open Shift");
    setShiftDate(shift?.shift_date ?? format(defaultDate ?? new Date(), "yyyy-MM-dd"));
    setStartTime((shift?.start_time ?? "09:00").slice(0, 5));
    setEndTime((shift?.end_time ?? "17:00").slice(0, 5));
    setRole(shift?.role ?? "DSP");
    setLocation(shift?.location ?? "");
    setClientName(shift?.client_name ?? "");
    setStatus(shift?.status ?? "scheduled");
    setNotes(shift?.notes ?? "");
  }, [open, shift, defaultDate]);

  const handleStaffChange = (val: string) => {
    setStaffId(val);
    if (val === "open") {
      setStaffName("Open Shift");
    } else {
      const s = staff.find(x => x.id === val);
      if (s) { setStaffName(s.name); setRole(s.role); }
    }
  };

  const handleSave = async () => {
    if (endTime <= startTime) { toast.error("End time must be after start time"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Sign in to save shifts"); setSaving(false); return; }

    const payload = {
      user_id: user.id,
      staff_id: staffId === "open" ? null : staffId,
      staff_name: staffName,
      shift_date: shiftDate,
      start_time: startTime,
      end_time: endTime,
      role,
      location: location.trim() || null,
      client_name: clientName.trim() || null,
      status,
      notes: notes.trim() || null,
    };

    const { error } = shift
      ? await supabase.from("schedule_shifts").update(payload).eq("id", shift.id)
      : await supabase.from("schedule_shifts").insert(payload);

    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(shift ? "Shift updated" : "Shift created");
    onSaved();
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!shift) return;
    if (!confirm("Delete this shift?")) return;
    const { error } = await supabase.from("schedule_shifts").delete().eq("id", shift.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Shift deleted");
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{shift ? "Edit Shift" : "New Shift"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Assigned to</Label>
            <Select value={staffId} onValueChange={handleStaffChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="open">— Open Shift —</SelectItem>
                {staff.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.role})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Date</Label>
            <Input type="date" value={shiftDate} onChange={e => setShiftDate(e.target.value)} />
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Location</Label>
            <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Community Home A" />
          </div>
          <div>
            <Label>Client / Individual served</Label>
            <Input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Optional" />
          </div>
          <div>
            <Label>Notes</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" />
          </div>
        </div>
        <DialogFooter className="flex sm:justify-between">
          {shift ? (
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
