import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Pill, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ScanFormButton } from "./ScanFormButton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";

interface Med { medication: string; time_of_day: string; purpose: string; side_effects: string; }

export function ZionsMARForm({ demo = false }: { demo?: boolean } = {}) {
  const { user } = useAuth();
  const today = new Date();
  const [form, setForm] = useState(() => demo ? {
    individual_name: ZIONS_AGENCY.individuals[0].name,
    dob: "1995-06-14",
    gender: "M",
    diagnosis: "Autism Spectrum Disorder; Mild Intellectual Disability",
    allergies: "Penicillin, peanuts",
    physician_name: "Dr. Sarah Chen, MD",
    physician_phone: "(614) 555-0182",
    diet: "Regular, no nuts. Encourage hydration.",
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  } : {
    individual_name: ZIONS_AGENCY.individuals[0].name,
    dob: "",
    gender: "",
    diagnosis: "",
    allergies: "",
    physician_name: "",
    physician_phone: "",
    diet: "",
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  });
  const [meds, setMeds] = useState<Med[]>(() => demo ? [
    { medication: "Risperidone 1mg", time_of_day: "8 AM, 8 PM", purpose: "Behavioral regulation", side_effects: "Drowsiness, weight gain" },
    { medication: "Melatonin 5mg", time_of_day: "9 PM", purpose: "Sleep support", side_effects: "Vivid dreams" },
    { medication: "Multivitamin", time_of_day: "8 AM", purpose: "Nutritional support", side_effects: "None reported" },
  ] : [{ medication: "", time_of_day: "", purpose: "", side_effects: "" }]);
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
      month: p.month || f.month,
      year: p.year || f.year,
    }));
    if (Array.isArray(p.medications) && p.medications.length) {
      setMeds(p.medications.map((m: any) => ({
        medication: m.medication || "",
        time_of_day: m.time_of_day || "",
        purpose: m.purpose || "",
        side_effects: m.side_effects || "",
      })));
    }
  };

  const save = async () => {
    if (!user) { toast.error("Sign in first."); return; }
    if (!form.individual_name) { toast.error("Individual name required."); return; }
    setSaving(true);
    const { data, error } = await supabase.from("zions_mar_records").insert({
      ...form, user_id: user.id,
    }).select("id").single();
    if (error || !data) { setSaving(false); return toast.error(error?.message || "Save failed"); }
    const entries = meds.filter(m => m.medication.trim()).map(m => ({ ...m, record_id: data.id, user_id: user.id }));
    if (entries.length) {
      const { error: e2 } = await supabase.from("zions_mar_entries").insert(entries);
      if (e2) { setSaving(false); return toast.error(e2.message); }
    }
    setSaving(false);
    toast.success("MAR saved.");
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><Pill className="h-5 w-5 text-rose-600" /> Medication / Treatment (MAR-TAR)</CardTitle>
        <ScanFormButton formType="mar" onParsed={onScan} />
      </CardHeader>
      <CardContent className="space-y-4">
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
          <div className="col-span-2"><Label>Diet / Dietary instructions</Label><Input value={form.diet} onChange={e => setForm({...form, diet: e.target.value})} /></div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <Label className="text-base">Medications</Label>
            <Button type="button" size="sm" variant="ghost" onClick={() => setMeds(m => [...m, { medication: "", time_of_day: "", purpose: "", side_effects: "" }])}>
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
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-500">
          Legend: <b>S</b>=School · <b>H</b>=Home visit · <b>W</b>=Work · <b>P</b>=Program ·
          Put initials in the day box when administered, circle if not given (logged in PRN).
        </p>
        <Button onClick={save} disabled={saving} className="w-full bg-rose-600 hover:bg-rose-700"><Save className="h-4 w-4 mr-2" />Save MAR</Button>
      </CardContent>
    </Card>
  );
}
