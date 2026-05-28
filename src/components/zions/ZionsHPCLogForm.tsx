import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, FileSpreadsheet, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ScanFormButton } from "./ScanFormButton";
import { supabase } from "@/integrations/supabase/client";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";
import { useAuth } from "@/hooks/useAuth";

const DIRECT_CARE_NEEDS = [
  "Hygiene",
  "Medication Administration daily",
  "Cook and Clean daily",
  "Grocery Shopping monthly",
  "Transport into community weekly",
  "Transport to doctor appointments weekly",
  "Assist with money management weekly",
];

const PLACE_OF_SERVICE_OPTIONS = [
  "Individual's Home",
  "Family Home",
  "Community",
  "Day Program Site",
  "Medical Appointment",
  "Other",
];


function calcUnits(timeIn: string, timeOut: string) {
  if (!timeIn || !timeOut) return 0;
  const [h1, m1] = timeIn.split(":").map(Number);
  const [h2, m2] = timeOut.split(":").map(Number);
  const mins = (h2 * 60 + m2) - (h1 * 60 + m1);
  return mins > 0 ? +(mins / 15).toFixed(2) : 0; // HPC = 15-min units
}

export function ZionsHPCLogForm({ demo = false }: { demo?: boolean } = {}) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => demo ? {
    individual_name: ZIONS_AGENCY.individuals[0].name,
    individual_medicaid_number: "1234567890",
    place_of_service: "Individual's Home",
    isp_span: "01/01/2026 – 12/31/2026",
    service_date: new Date().toISOString().slice(0, 10),
    ratio: "1:1",
    supports_notes: "Personal care, meal prep, community outing per ISP. Individual engaged well, no behavioral incidents.",
    staff_initials: "JD",
    direct_care_needs: ["Hygiene", "Medication Administration daily"] as string[],
    shifts: [
      { time_in: "09:00", time_out: "12:00" },
      { time_in: "13:00", time_out: "15:30" },
    ] as { time_in: string; time_out: string }[],
  } : {
    individual_name: ZIONS_AGENCY.individuals[0].name,
    individual_medicaid_number: "",
    place_of_service: "",
    isp_span: "",
    service_date: new Date().toISOString().slice(0, 10),
    ratio: "1:1",
    supports_notes: "",
    staff_initials: "",
    direct_care_needs: [] as string[],
    shifts: [{ time_in: "", time_out: "" }] as { time_in: string; time_out: string }[],
  });

  const [saving, setSaving] = useState(false);
  const shiftUnits = useMemo(() => form.shifts.map(s => calcUnits(s.time_in, s.time_out)), [form.shifts]);
  const totalUnits = useMemo(() => +shiftUnits.reduce((a, b) => a + b, 0).toFixed(2), [shiftUnits]);

  const updateShift = (idx: number, patch: Partial<{ time_in: string; time_out: string }>) => {
    setForm(f => ({ ...f, shifts: f.shifts.map((s, i) => i === idx ? { ...s, ...patch } : s) }));
  };
  const addShift = () => setForm(f => ({ ...f, shifts: [...f.shifts, { time_in: "", time_out: "" }] }));
  const removeShift = (idx: number) => setForm(f => ({
    ...f,
    shifts: f.shifts.length === 1 ? f.shifts : f.shifts.filter((_, i) => i !== idx),
  }));



  const onScan = (p: any) => {
    const s = Array.isArray(p?.shifts) && p.shifts[0];
    if (!s) return;
    setForm(f => ({
      ...f,
      service_date: s.date || f.service_date,
      shift_number: s.shift_number || 1,
      time_in: s.time_in || "",
      time_out: s.time_out || "",
      ratio: s.ratio || f.ratio,
      individual_name: p.individual_name || f.individual_name,
    }));
  };

  const save = async () => {
    if (!user) { toast.error("Sign in first."); return; }
    if (!form.time_in || !form.time_out) { toast.error("Time in and out required."); return; }
    setSaving(true);
    const { error } = await supabase.from("zions_hpc_logs").insert({
      ...form, units, user_id: user.id,
    });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("HPC shift saved.");
    setForm(f => ({ ...f, time_in: "", time_out: "", supports_notes: "" }));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><FileSpreadsheet className="h-5 w-5 text-blue-600" /> HPC Service Delivery</CardTitle>
        <ScanFormButton formType="hpc" onParsed={onScan} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-blue-50 p-3 text-xs text-slate-900 font-medium">
          <b>{ZIONS_AGENCY.name}</b> · Provider #{ZIONS_AGENCY.providerNumber} · {ZIONS_AGENCY.county} County
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Individual</Label><Input value={form.individual_name} onChange={e => setForm({...form, individual_name: e.target.value})} /></div>
          <div><Label>Individual Medicaid #</Label><Input value={form.individual_medicaid_number} onChange={e => setForm({...form, individual_medicaid_number: e.target.value})} placeholder="e.g. 1234567890" /></div>
          <div><Label>Place of Service</Label>
            <Select value={form.place_of_service} onValueChange={v => setForm({...form, place_of_service: v})}>
              <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
              <SelectContent>{PLACE_OF_SERVICE_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>ISP Span</Label><Input value={form.isp_span} onChange={e => setForm({...form, isp_span: e.target.value})} placeholder="MM/DD/YYYY – MM/DD/YYYY" /></div>
          <div><Label>Date</Label><Input type="date" value={form.service_date} onChange={e => setForm({...form, service_date: e.target.value})} /></div>
          <div><Label>Shift #</Label>
            <Select value={String(form.shift_number)} onValueChange={v => setForm({...form, shift_number: +v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{[1,2,3,4].map(n => <SelectItem key={n} value={String(n)}>Shift {n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Ratio</Label><Input value={form.ratio} onChange={e => setForm({...form, ratio: e.target.value})} /></div>
          <div><Label>Time In</Label><Input type="time" value={form.time_in} onChange={e => setForm({...form, time_in: e.target.value})} /></div>
          <div><Label>Time Out</Label><Input type="time" value={form.time_out} onChange={e => setForm({...form, time_out: e.target.value})} /></div>
        </div>
        <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          Auto-calculated: <b>{units} units</b> (15-min increments)
        </div>
        <div>

          <Label>Direct Care Needs</Label>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-white p-3">
            {DIRECT_CARE_NEEDS.map(need => {
              const checked = form.direct_care_needs.includes(need);
              return (
                <label key={need} className="flex items-center gap-2 text-sm text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => setForm(f => ({
                      ...f,
                      direct_care_needs: checked
                        ? f.direct_care_needs.filter(n => n !== need)
                        : [...f.direct_care_needs, need],
                    }))}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  {need}
                </label>
              );
            })}
          </div>
        </div>
        <div><Label>Supports in Plan — Duration / Frequency</Label>
          <Textarea rows={3} value={form.supports_notes} onChange={e => setForm({...form, supports_notes: e.target.value})} />
        </div>
        <div><Label>Staff Initials</Label><Input maxLength={5} value={form.staff_initials} onChange={e => setForm({...form, staff_initials: e.target.value.toUpperCase()})} /></div>

        <Button onClick={save} disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700"><Save className="h-4 w-4 mr-2" />Save Shift</Button>
      </CardContent>
    </Card>
  );
}
