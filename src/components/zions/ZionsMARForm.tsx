import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Pill, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ScanFormButton } from "./ScanFormButton";
import { ScheduledVisitPicker } from "./ScheduledVisitPicker";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";
import { applyDefaults, getFormDefaults, saveFormDefaults } from "@/lib/zions/formDefaults";

const MAR_STICKY = [
  "individual_name", "dob", "gender", "diagnosis", "allergies",
  "physician_name", "physician_phone", "diet", "dietary_instructions",
] as const;


interface Med {
  medication: string;
  time_of_day: string;
  purpose: string;
  side_effects: string;
  daily_initials: Record<string, string>; // { "1": "JD", "2": "JD", ... }
}
interface PRN {
  date: string; hour: string; initials: string; medication: string; reason: string; result: string;
}
type VitalKey = "temperature" | "pulse" | "respiration" | "blood_pressure" | "weight";
type Vitals = Record<VitalKey, Record<string, string>>;

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const VITAL_ROWS: { key: VitalKey; label: string }[] = [
  { key: "temperature", label: "Temperature" },
  { key: "pulse", label: "Pulse" },
  { key: "respiration", label: "Respiration" },
  { key: "blood_pressure", label: "Blood Pressure" },
  { key: "weight", label: "Weight" },
];
const emptyVitals = (): Vitals => ({ temperature: {}, pulse: {}, respiration: {}, blood_pressure: {}, weight: {} });
const newMed = (): Med => ({ medication: "", time_of_day: "", purpose: "", side_effects: "", daily_initials: {} });

export function ZionsMARForm({ demo = false }: { demo?: boolean } = {}) {
  const { user } = useAuth();
  const today = new Date();
  const [form, setForm] = useState(() => {
    const base = demo ? {
      individual_name: ZIONS_AGENCY.individuals[0].name,
      dob: "1995-06-14",
      gender: "M",
      diagnosis: "Autism Spectrum Disorder; Mild Intellectual Disability",
      allergies: "Penicillin, peanuts",
      physician_name: "Dr. Sarah Chen, MD",
      physician_phone: "(614) 555-0182",
      diet: "Regular, no nuts. Encourage hydration.",
      dietary_instructions: "Cut into bite-size pieces; upright positioning during meals.",
      month: today.getMonth() + 1,
      year: today.getFullYear(),
    } : {
      individual_name: ZIONS_AGENCY.individuals[0].name,
      dob: "", gender: "", diagnosis: "", allergies: "",
      physician_name: "", physician_phone: "", diet: "", dietary_instructions: "",
      month: today.getMonth() + 1, year: today.getFullYear(),
    };
    return demo ? base : applyDefaults(base, getFormDefaults(undefined, "mar"));
  });

  const [meds, setMeds] = useState<Med[]>(() => demo ? [
    { medication: "Risperidone 1mg", time_of_day: "8 AM, 8 PM", purpose: "Behavioral regulation", side_effects: "Drowsiness, weight gain", daily_initials: { "1": "JD", "2": "JD", "3": "JD" } },
    { medication: "Melatonin 5mg", time_of_day: "9 PM", purpose: "Sleep support", side_effects: "Vivid dreams", daily_initials: { "1": "JD", "2": "JD" } },
    { medication: "Multivitamin", time_of_day: "8 AM", purpose: "Nutritional support", side_effects: "None reported", daily_initials: {} },
  ] : [newMed()]);
  const [vitals, setVitals] = useState<Vitals>(emptyVitals);
  const [prn, setPrn] = useState<PRN[]>([]);
  const [saving, setSaving] = useState(false);

  const onScan = (p: any) => {
    setForm(f => ({
      ...f,
      individual_name: p.individual_name || f.individual_name,
      dob: p.dob || f.dob,
      gender: p.gender || f.gender,
      diagnosis: p.diagnosis || f.diagnosis,
      allergies: p.allergies || f.allergies,
      physician_name: p.physician_name || f.physician_name,
      physician_phone: p.physician_phone || f.physician_phone,
      diet: p.diet || f.diet,
      dietary_instructions: p.dietary_instructions || f.dietary_instructions,
      month: p.month || f.month,
      year: p.year || f.year,
    }));
    if (Array.isArray(p.medications) && p.medications.length) {
      setMeds(p.medications.map((m: any) => ({
        medication: m.medication || "",
        time_of_day: m.time_of_day || "",
        purpose: m.purpose || "",
        side_effects: m.side_effects || "",
        daily_initials: (m.daily_initials && typeof m.daily_initials === "object") ? m.daily_initials : {},
      })));
    }
    if (p.vitals && typeof p.vitals === "object") {
      const v = emptyVitals();
      for (const k of Object.keys(v) as VitalKey[]) {
        const src = p.vitals[k];
        if (src && typeof src === "object" && !Array.isArray(src)) v[k] = src;
        else if (Array.isArray(src)) src.forEach((val, i) => { if (val != null && val !== "") v[k][String(i + 1)] = String(val); });
      }
      setVitals(v);
    }
    if (Array.isArray(p.prn_entries)) {
      setPrn(p.prn_entries.map((e: any) => ({
        date: e.date || "", hour: e.hour || "", initials: e.initials || "",
        medication: e.medication || "", reason: e.reason || "", result: e.result || "",
      })));
    }
  };

  const save = async () => {
    if (!user) { toast.error("Sign in first."); return; }
    if (!form.individual_name) { toast.error("Individual name required."); return; }
    setSaving(true);
    const { data, error } = await supabase.from("zions_mar_records").insert({
      ...form, user_id: user.id, vitals: vitals as any, prn_entries: prn as any,
    }).select("id").single();
    if (error || !data) { setSaving(false); return toast.error(error?.message || "Save failed"); }
    const entries = meds.filter(m => m.medication.trim()).map(m => ({
      medication: m.medication, time_of_day: m.time_of_day, purpose: m.purpose,
      side_effects: m.side_effects, daily_initials: m.daily_initials as any,
      record_id: data.id, user_id: user.id,
    }));
    if (entries.length) {
      const { error: e2 } = await supabase.from("zions_mar_entries").insert(entries);
      if (e2) { setSaving(false); return toast.error(e2.message); }
    }
    setSaving(false);
    saveFormDefaults(user.id, "mar", form, MAR_STICKY as any);
    toast.success("MAR saved.");

  };

  const setMedDay = (i: number, day: number, val: string) =>
    setMeds(ms => ms.map((m, idx) => idx === i ? { ...m, daily_initials: { ...m.daily_initials, [day]: val } } : m));
  const setVital = (k: VitalKey, day: number, val: string) =>
    setVitals(v => ({ ...v, [k]: { ...v[k], [day]: val } }));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-200"><Pill className="h-5 w-5 text-rose-400" /> Medication / Treatment (MAR-TAR)</CardTitle>
        <ScanFormButton formType="mar" onParsed={onScan} />
      </CardHeader>
      <CardContent className="space-y-4">
        <ScheduledVisitPicker
          hint="Prefills the individual from today's Schedule. Med details still need to be entered."
          onPick={(v) => {
            setForm(f => ({ ...f, individual_name: v.clientName || f.individual_name }));
            toast.success(`Prefilled individual · ${v.clientName}`);
          }}
        />
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Label>Individual</Label><Input value={form.individual_name} onChange={e => setForm({...form, individual_name: e.target.value})} /></div>
          <div><Label>DOB</Label><Input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} /></div>
          <div><Label>Gender</Label><Input value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} /></div>
          <div><Label>Month</Label><Input type="number" min={1} max={12} value={form.month} onChange={e => setForm({...form, month: +e.target.value})} /></div>
          <div><Label>Year</Label><Input type="number" value={form.year} onChange={e => setForm({...form, year: +e.target.value})} /></div>
          <div className="col-span-2"><Label>Diagnosis</Label><Textarea rows={2} value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} /></div>
          <div className="col-span-2"><Label>Allergies</Label><Input value={form.allergies} onChange={e => setForm({...form, allergies: e.target.value})} /></div>
          <div><Label>Physician</Label><Input value={form.physician_name} onChange={e => setForm({...form, physician_name: e.target.value})} /></div>
          <div><Label>Phone</Label><Input value={form.physician_phone} onChange={e => setForm({...form, physician_phone: e.target.value})} /></div>
          <div className="col-span-2"><Label>Diet</Label><Input value={form.diet} onChange={e => setForm({...form, diet: e.target.value})} /></div>
          <div className="col-span-2"><Label>Special dietary instructions (texture, bite size, positioning, etc.)</Label>
            <Textarea rows={2} value={form.dietary_instructions} onChange={e => setForm({...form, dietary_instructions: e.target.value})} />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <Label className="text-base">Medications — daily initials grid (days 1–31)</Label>
            <Button type="button" size="sm" variant="ghost" onClick={() => setMeds(m => [...m, newMed()])}>
              <Plus className="h-3 w-3 mr-1" />Add med
            </Button>
          </div>
          {meds.map((m, i) => (
            <div key={i} className="rounded-lg border p-3 space-y-2 relative">
              {meds.length > 1 && (
                <Button type="button" size="icon" variant="ghost" className="absolute top-1 right-1 h-6 w-6"
                  onClick={() => setMeds(ms => ms.filter((_, idx) => idx !== i))}>
                  <X className="h-3 w-3" />
                </Button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Medication" value={m.medication} onChange={e => setMeds(ms => ms.map((x, idx) => idx === i ? {...x, medication: e.target.value} : x))} />
                <Input placeholder="Time (e.g. 8 AM)" value={m.time_of_day} onChange={e => setMeds(ms => ms.map((x, idx) => idx === i ? {...x, time_of_day: e.target.value} : x))} />
                <Input className="col-span-2" placeholder="Purpose" value={m.purpose} onChange={e => setMeds(ms => ms.map((x, idx) => idx === i ? {...x, purpose: e.target.value} : x))} />
                <Input className="col-span-2" placeholder="Common side effects" value={m.side_effects} onChange={e => setMeds(ms => ms.map((x, idx) => idx === i ? {...x, side_effects: e.target.value} : x))} />
              </div>
              <div className="overflow-x-auto">
                <div className="flex gap-1 min-w-max pt-1">
                  {DAYS.map(d => (
                    <div key={d} className="flex flex-col items-center">
                      <span className="text-[10px] text-muted-foreground">{d}</span>
                      <Input className="h-7 w-9 px-1 text-center text-xs"
                        value={m.daily_initials[d] || ""}
                        maxLength={3}
                        onChange={e => setMedDay(i, d, e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2 pt-2">
          <Label className="text-base">Vital Signs (days 1–31)</Label>
          <div className="overflow-x-auto rounded-lg border p-2">
            <table className="text-xs min-w-max">
              <thead>
                <tr>
                  <th className="text-left pr-2 font-medium">Day</th>
                  {DAYS.map(d => <th key={d} className="px-0.5 font-normal text-muted-foreground">{d}</th>)}
                </tr>
              </thead>
              <tbody>
                {VITAL_ROWS.map(({ key, label }) => (
                  <tr key={key}>
                    <td className="pr-2 font-medium whitespace-nowrap">{label}</td>
                    {DAYS.map(d => (
                      <td key={d} className="p-0.5">
                        <Input className="h-7 w-12 px-1 text-center text-xs"
                          value={vitals[key][d] || ""}
                          onChange={e => setVital(key, d, e.target.value)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <Label className="text-base">PRN / Not-Administered Log</Label>
            <Button type="button" size="sm" variant="ghost"
              onClick={() => setPrn(p => [...p, { date: "", hour: "", initials: "", medication: "", reason: "", result: "" }])}>
              <Plus className="h-3 w-3 mr-1" />Add row
            </Button>
          </div>
          {prn.length === 0 && <p className="text-xs text-muted-foreground">No PRN entries yet.</p>}
          {prn.map((row, i) => (
            <div key={i} className="grid grid-cols-12 gap-1 items-start">
              <Input className="col-span-2 h-8 text-xs" type="date" value={row.date}
                onChange={e => setPrn(p => p.map((r, idx) => idx === i ? { ...r, date: e.target.value } : r))} />
              <Input className="col-span-1 h-8 text-xs" placeholder="Hr" value={row.hour}
                onChange={e => setPrn(p => p.map((r, idx) => idx === i ? { ...r, hour: e.target.value } : r))} />
              <Input className="col-span-1 h-8 text-xs" placeholder="Init" value={row.initials}
                onChange={e => setPrn(p => p.map((r, idx) => idx === i ? { ...r, initials: e.target.value } : r))} />
              <Input className="col-span-2 h-8 text-xs" placeholder="Medication" value={row.medication}
                onChange={e => setPrn(p => p.map((r, idx) => idx === i ? { ...r, medication: e.target.value } : r))} />
              <Input className="col-span-3 h-8 text-xs" placeholder="Reason" value={row.reason}
                onChange={e => setPrn(p => p.map((r, idx) => idx === i ? { ...r, reason: e.target.value } : r))} />
              <Input className="col-span-2 h-8 text-xs" placeholder="Result" value={row.result}
                onChange={e => setPrn(p => p.map((r, idx) => idx === i ? { ...r, result: e.target.value } : r))} />
              <Button type="button" size="icon" variant="ghost" className="col-span-1 h-8 w-8"
                onClick={() => setPrn(p => p.filter((_, idx) => idx !== i))}><X className="h-3 w-3" /></Button>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-200">
          Legend: <b>S</b>=School · <b>H</b>=Home visit · <b>W</b>=Work · <b>P</b>=Program ·
          Put initials in the day box when administered, circle if not given (log in PRN section above).
        </p>
        <Button onClick={save} disabled={saving} className="w-full bg-rose-600 hover:bg-rose-700"><Save className="h-4 w-4 mr-2" />Save MAR</Button>
      </CardContent>
    </Card>
  );
}
