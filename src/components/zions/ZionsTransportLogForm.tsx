import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Save, Car, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ScanFormButton } from "./ScanFormButton";
import { supabase } from "@/integrations/supabase/client";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";
import { useAuth } from "@/hooks/useAuth";
import { applyDefaults, getFormDefaults, saveFormDefaults } from "@/lib/zions/formDefaults";

const TRANSPORT_STICKY = ["plate", "driver_initials", "origin"] as const;


interface Passenger { key: number; name: string; medicaid_number?: string; }

export function ZionsTransportLogForm({ demo = false }: { demo?: boolean } = {}) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => {
    const base = demo ? {
      trip_date: new Date().toISOString().slice(0, 10),
      plate: "HWZ-4821",
      origin: "123 Main St, Columbus OH",
      destination: "Franklin Co. Day Program, 450 W Broad St",
      odometer_start: "48210.5",
      odometer_end: "48224.1",
      driver_initials: "JD",
      notes: "",
    } : {
      trip_date: new Date().toISOString().slice(0, 10),
      plate: "",
      origin: "",
      destination: "",
      odometer_start: "",
      odometer_end: "",
      driver_initials: "",
      notes: "",
    };
    return demo ? base : applyDefaults(base, getFormDefaults(undefined, "transport"));
  });
  const [passengers, setPassengers] = useState<Passenger[]>(() => demo ? [
    { key: 1, name: ZIONS_AGENCY.individuals[0].name, medicaid_number: "123456789" },
  ] : [
    { key: 1, name: ZIONS_AGENCY.individuals[0].name, medicaid_number: "" },
  ]);

  const [saving, setSaving] = useState(false);

  const miles = useMemo(() => {
    const a = parseFloat(form.odometer_start), b = parseFloat(form.odometer_end);
    return isFinite(a) && isFinite(b) && b >= a ? +(b - a).toFixed(1) : 0;
  }, [form.odometer_start, form.odometer_end]);

  const onScan = (p: any) => {
    const t = Array.isArray(p?.trips) && p.trips[0];
    if (!t) return;
    setForm(f => ({
      ...f,
      trip_date: t.date || f.trip_date,
      plate: t.plate || f.plate,
      origin: t.origin || f.origin,
      destination: t.destination || f.destination,
      odometer_start: t.odometer_start?.toString() ?? f.odometer_start,
      odometer_end: t.odometer_end?.toString() ?? f.odometer_end,
      driver_initials: t.driver_initials || f.driver_initials,
    }));
    if (Array.isArray(p.passenger_key) && p.passenger_key.length) setPassengers(p.passenger_key);
  };

  const addPassenger = () => setPassengers(ps => [...ps, { key: ps.length + 1, name: "", medicaid_number: "" }]);
  const removePassenger = (k: number) => setPassengers(ps => ps.filter(p => p.key !== k).map((p, i) => ({ ...p, key: i + 1 })));

  const save = async () => {
    if (!user) { toast.error("Sign in first."); return; }
    if (!form.origin || !form.destination) { toast.error("Origin and destination required."); return; }
    setSaving(true);
    const { error } = await supabase.from("zions_transport_logs").insert({
      ...form,
      odometer_start: form.odometer_start ? +form.odometer_start : null,
      odometer_end: form.odometer_end ? +form.odometer_end : null,
      miles,
      passengers: passengers as any,
      user_id: user.id,
    });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Trip logged.");
    saveFormDefaults(user.id, "transport", form, TRANSPORT_STICKY as any);
    setForm(f => ({ ...f, origin: "", destination: "", odometer_start: "", odometer_end: "", notes: "" }));

  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-900"><Car className="h-5 w-5 text-sky-600" /> Transportation Log</CardTitle>
        <ScanFormButton formType="transport" onParsed={onScan} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Date</Label><Input type="date" value={form.trip_date} onChange={e => setForm({...form, trip_date: e.target.value})} /></div>
          <div><Label>Plate</Label><Input value={form.plate} onChange={e => setForm({...form, plate: e.target.value})} /></div>
          <div className="col-span-2"><Label>Origin</Label><Input value={form.origin} onChange={e => setForm({...form, origin: e.target.value})} /></div>
          <div className="col-span-2"><Label>Destination</Label><Input value={form.destination} onChange={e => setForm({...form, destination: e.target.value})} /></div>
          <div><Label>Odometer Start</Label><Input type="number" step="0.1" value={form.odometer_start} onChange={e => setForm({...form, odometer_start: e.target.value})} /></div>
          <div><Label>Odometer End</Label><Input type="number" step="0.1" value={form.odometer_end} onChange={e => setForm({...form, odometer_end: e.target.value})} /></div>
        </div>
        <div className="rounded-lg bg-sky-50 p-3 text-sm text-sky-800">Total miles: <b>{miles}</b></div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Passengers</Label>
            <Button type="button" size="sm" variant="ghost" onClick={addPassenger}><Plus className="h-3 w-3 mr-1" />Add</Button>
          </div>
          {passengers.map(p => (
            <div key={p.key} className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 items-center">
              <Badge variant="secondary">#{p.key}</Badge>
              <Input placeholder="Name" value={p.name} onChange={e => setPassengers(ps => ps.map(x => x.key === p.key ? {...x, name: e.target.value} : x))} />
              <Input placeholder="Medicaid #" value={p.medicaid_number || ""} onChange={e => setPassengers(ps => ps.map(x => x.key === p.key ? {...x, medicaid_number: e.target.value} : x))} />
              <Button type="button" size="icon" variant="ghost" onClick={() => removePassenger(p.key)}><X className="h-3 w-3" /></Button>
            </div>
          ))}
        </div>
        <div><Label>Driver Initials</Label><Input maxLength={5} value={form.driver_initials} onChange={e => setForm({...form, driver_initials: e.target.value.toUpperCase()})} /></div>
        <div><Label>Trip Notes</Label><Textarea placeholder="Record any observations: traffic delays, passenger incidents, vehicle issues, route changes…" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} /></div>
        <Button onClick={save} disabled={saving} className="w-full bg-sky-600 hover:bg-sky-700"><Save className="h-4 w-4 mr-2" />Save Trip</Button>
      </CardContent>
    </Card>
  );
}
