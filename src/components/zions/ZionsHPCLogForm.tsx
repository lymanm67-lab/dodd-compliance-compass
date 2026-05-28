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
import { ScheduledVisitPicker } from "./ScheduledVisitPicker";
import { supabase } from "@/integrations/supabase/client";
import { ZIONS_AGENCY } from "@/lib/zions/agencyProfile";
import { useAuth } from "@/hooks/useAuth";
import { applyDefaults, getFormDefaults, saveFormDefaults } from "@/lib/zions/formDefaults";

const HPC_STICKY = [
  "individual_name",
  "individual_medicaid_number",
  "place_of_service",
  "isp_span",
  "ratio",
  "staff_initials",
] as const;


const DIRECT_CARE_NEEDS = [
  "Hygiene",
  "Medication Administration daily",
  "Cook and Clean daily",
  "Grocery Shopping monthly",
  "Transport into community weekly",
  "Transport to doctor appointments weekly",
  "Assist with money management weekly",
  "Other",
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
  const [form, setForm] = useState(() => {
    const base = demo ? {
      individual_name: ZIONS_AGENCY.individuals[0].name,
      individual_medicaid_number: "1234567890",
      place_of_service: "Individual's Home",
      isp_span: "01/01/2026 – 12/31/2026",
      service_date: new Date().toISOString().slice(0, 10),
      ratio: "1:1",
      supports_notes: "Personal care, meal prep, community outing per ISP. Individual engaged well, no behavioral incidents.",
      staff_initials: "JD",
      direct_care_needs: ["Hygiene", "Medication Administration daily"] as string[],
      direct_care_needs_other: "",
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
      direct_care_needs_other: "",
      shifts: [{ time_in: "", time_out: "" }] as { time_in: string; time_out: string }[],
    };
    return demo ? base : applyDefaults(base, getFormDefaults(undefined, "hpc"));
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
    // Accept either a flat shifts array or per-day rows (paper log = 31 daily columns).
    let scannedShifts: any[] = [];
    if (Array.isArray(p?.days)) {
      // Pick first day that has any time entries
      const firstDay = p.days.find((d: any) => Array.isArray(d?.shifts) && d.shifts.some((s: any) => s?.time_in || s?.time_out));
      if (firstDay) scannedShifts = firstDay.shifts.filter((s: any) => s?.time_in || s?.time_out);
    } else if (Array.isArray(p?.shifts)) {
      scannedShifts = p.shifts.filter((s: any) => s?.time_in || s?.time_out);
    }

    // Build service_date from {service_month, year, day} if present, otherwise from shift date
    let service_date = "";
    const day = p?.days?.find?.((d: any) => Array.isArray(d?.shifts) && d.shifts.some((s: any) => s?.time_in))?.day
      ?? scannedShifts[0]?.date?.slice(8, 10);
    if (p?.year && p?.service_month && day) {
      const m = String(p.service_month).padStart(2, "0");
      const d = String(day).padStart(2, "0");
      service_date = `${p.year}-${m}-${d}`;
    } else if (scannedShifts[0]?.date) {
      service_date = scannedShifts[0].date;
    }

    setForm(f => ({
      ...f,
      individual_name: p?.individual_name || f.individual_name,
      individual_medicaid_number: p?.individual_medicaid_number || f.individual_medicaid_number,
      place_of_service: p?.place_of_service || f.place_of_service,
      isp_span: p?.isp_span || f.isp_span,
      service_date: service_date || f.service_date,
      ratio: scannedShifts[0]?.ratio || p?.ratio || f.ratio,
      supports_notes: p?.supports_notes || f.supports_notes,
      staff_initials: p?.staff_initials || f.staff_initials,
      shifts: scannedShifts.length
        ? scannedShifts.map((s: any) => ({ time_in: s.time_in || "", time_out: s.time_out || "" }))
        : f.shifts,
    }));
    toast.success("Paper log fields imported — review and save.");
  };


  const save = async () => {
    if (!user) { toast.error("Sign in first."); return; }
    const validShifts = form.shifts.filter(s => s.time_in && s.time_out);
    if (!validShifts.length) { toast.error("Add at least one shift with time in and out."); return; }
    setSaving(true);
    const { shifts, direct_care_needs_other, ...base } = form;
    // Replace "Other" placeholder with the user-supplied description so it persists in direct_care_needs
    const finalNeeds = base.direct_care_needs.map(n =>
      n === "Other" && direct_care_needs_other?.trim()
        ? `Other: ${direct_care_needs_other.trim()}`
        : n
    );
    const rows = validShifts.map((s, i) => ({
      ...base,
      direct_care_needs: finalNeeds,
      time_in: s.time_in,
      time_out: s.time_out,
      shift_number: i + 1,
      units: calcUnits(s.time_in, s.time_out),
      user_id: user.id,
    }));

    const { error } = await supabase.from("zions_hpc_logs").insert(rows);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(`${rows.length} shift${rows.length > 1 ? "s" : ""} saved.`);
    saveFormDefaults(user.id, "hpc", form, HPC_STICKY as any);
    setForm(f => ({ ...f, shifts: [{ time_in: "", time_out: "" }], supports_notes: "" }));

  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-900"><FileSpreadsheet className="h-5 w-5 text-blue-600" /> HPC Service Delivery</CardTitle>
        <ScanFormButton formType="hpc" onParsed={onScan} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg bg-blue-50 p-3 text-xs text-slate-900 font-medium">
          <b>{ZIONS_AGENCY.name}</b> · Provider #{ZIONS_AGENCY.providerNumber} · {ZIONS_AGENCY.county} County
        </div>
        <ScheduledVisitPicker
          onPick={(v) => {
            setForm(f => ({
              ...f,
              individual_name: v.clientName || f.individual_name,
              place_of_service: v.address || f.place_of_service,
              shifts: (v.start || v.end)
                ? [{ time_in: v.start || "", time_out: v.end || "" }]
                : f.shifts,
            }));
            toast.success(`Prefilled from scheduled visit · ${v.clientName}`);
          }}
        />
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Individual</Label><Input value={form.individual_name} onChange={e => setForm({...form, individual_name: e.target.value})} /></div>
          <div><Label>Individual Medicaid #</Label><Input value={form.individual_medicaid_number} onChange={e => setForm({...form, individual_medicaid_number: e.target.value})} placeholder="e.g. 1234567890" /></div>
          <div className="col-span-2"><Label>Place of Service (Address)</Label>
            <Input
              value={form.place_of_service}
              onChange={e => setForm({...form, place_of_service: e.target.value})}
              placeholder="e.g. 50 Cotter Ave Apt 211, Akron OH 44305"
              list="hpc-pos-suggestions"
            />
            <datalist id="hpc-pos-suggestions">
              {PLACE_OF_SERVICE_OPTIONS.map(o => <option key={o} value={o} />)}
            </datalist>
          </div>

          <div><Label>ISP Span</Label><Input value={form.isp_span} onChange={e => setForm({...form, isp_span: e.target.value})} placeholder="MM/DD/YYYY – MM/DD/YYYY" /></div>
          <div><Label>Date</Label><Input type="date" value={form.service_date} onChange={e => setForm({...form, service_date: e.target.value})} /></div>
          <div><Label>Ratio</Label><Input value={form.ratio} onChange={e => setForm({...form, ratio: e.target.value})} /></div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Shifts (15-min increments)</Label>
            <Button type="button" size="sm" variant="outline" onClick={addShift} className="h-8">
              <Plus className="h-4 w-4 mr-1" /> Add shift
            </Button>
          </div>
          <div className="space-y-2">
            {form.shifts.map((s, idx) => (
              <div key={idx} className="grid grid-cols-[auto,1fr,1fr,auto,auto] items-end gap-2 rounded-lg border border-slate-200 bg-white p-2">
                <div className="text-xs font-semibold text-slate-700 pb-2 pl-1">#{idx + 1}</div>
                <div>
                  <Label className="text-xs text-slate-600">Time In</Label>
                  <Input type="time" step={900} value={s.time_in} onChange={e => updateShift(idx, { time_in: e.target.value })} />
                </div>
                <div>
                  <Label className="text-xs text-slate-600">Time Out</Label>
                  <Input type="time" step={900} value={s.time_out} onChange={e => updateShift(idx, { time_out: e.target.value })} />
                </div>
                <div className="text-xs text-slate-600 pb-2 whitespace-nowrap">{shiftUnits[idx]} u</div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-9 w-9 text-slate-500 hover:text-red-600"
                  disabled={form.shifts.length === 1}
                  onClick={() => removeShift(idx)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          Auto-calculated total: <b>{totalUnits} units</b> across {form.shifts.length} shift{form.shifts.length > 1 ? "s" : ""} (15-min increments)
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
          {form.direct_care_needs.includes("Other") && (
            <Input
              className="mt-2"
              value={form.direct_care_needs_other}
              onChange={e => setForm({...form, direct_care_needs_other: e.target.value})}
              placeholder="Describe other direct care needs…"
            />
          )}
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
