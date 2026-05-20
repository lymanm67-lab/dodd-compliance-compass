import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface StaffRow {
  id: string;
  name: string;
  role: string;
  email: string | null;
  phone: string | null;
  max_hours_per_week: number;
  availability: number[];
  preferred_locations: string[];
  certifications: string[];
  rating: number | null;
  active: boolean;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ROLES = ["DSP", "QIDP", "RN", "LPN", "Manager", "Driver", "Other"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: StaffRow | null;
  onSaved: () => void;
}

export default function StaffEditorDialog({ open, onOpenChange, staff, onSaved }: Props) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("DSP");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [maxHours, setMaxHours] = useState(40);
  const [availability, setAvailability] = useState<number[]>([1, 2, 3, 4, 5]);
  const [locations, setLocations] = useState("");
  const [certs, setCerts] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(staff?.name ?? "");
      setRole(staff?.role ?? "DSP");
      setEmail(staff?.email ?? "");
      setPhone(staff?.phone ?? "");
      setMaxHours(staff?.max_hours_per_week ?? 40);
      setAvailability(staff?.availability ?? [1, 2, 3, 4, 5]);
      setLocations((staff?.preferred_locations ?? []).join(", "));
      setCerts((staff?.certifications ?? []).join(", "));
    }
  }, [open, staff]);

  const toggleDay = (d: number) => {
    setAvailability(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d].sort());
  };

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Sign in to save staff"); setSaving(false); return; }

    const payload = {
      user_id: user.id,
      name: name.trim(),
      role,
      email: email.trim() || null,
      phone: phone.trim() || null,
      max_hours_per_week: maxHours,
      availability,
      preferred_locations: locations.split(",").map(s => s.trim()).filter(Boolean),
      certifications: certs.split(",").map(s => s.trim()).filter(Boolean),
    };

    const { error } = staff
      ? await supabase.from("schedule_staff").update(payload).eq("id", staff.id)
      : await supabase.from("schedule_staff").insert(payload);

    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(staff ? "Staff updated" : "Staff added");
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{staff ? "Edit Staff Member" : "Add Staff Member"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Full Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} />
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
              <Label>Max hours / week</Label>
              <Input type="number" min={0} max={168} value={maxHours} onChange={e => setMaxHours(Number(e.target.value))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Availability (click days)</Label>
            <div className="flex gap-1 mt-1">
              {DAY_NAMES.map((d, i) => (
                <Badge
                  key={d}
                  variant={availability.includes(i) ? "default" : "outline"}
                  className="cursor-pointer px-2 py-1"
                  onClick={() => toggleDay(i)}
                >
                  {d}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <Label>Preferred Locations (comma-separated)</Label>
            <Input value={locations} onChange={e => setLocations(e.target.value)} placeholder="Community Home A, Day Program" />
          </div>
          <div>
            <Label>Certifications (comma-separated)</Label>
            <Input value={certs} onChange={e => setCerts(e.target.value)} placeholder="CPR, First Aid, Med Admin" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
