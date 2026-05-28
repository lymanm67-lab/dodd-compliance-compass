import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Save, CalendarDays, Info, Clock, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { AddEmployeeDialog } from "@/components/zions/AddEmployeeDialog";
import { UploadRosterButton, type ParsedEmployee } from "@/components/employees/UploadRosterButton";
import { addEmployee } from "@/lib/zions/portalRoster";
import { getEmployees, type PortalEmployee } from "@/lib/zions/portalRoster";

const LS_KEY = "zions_employee_schedule_v1";
const LS_KEY_DEMO = "zions_employee_schedule_demo_v1";
const DEMO_FLAG = "zions_schedule_demo_mode";

type Visit = {
  id: string;
  start: string;
  end: string;
  clientName: string;
  service: "HPC" | "Transport" | "MAR" | "HPC + MAR" | "Day Program" | "Other";
  address: string;
  county: string;
  authNumber?: string;
  notes?: string;
  employeeId?: string;
};

const blank = (): Visit => ({
  id: crypto.randomUUID(),
  start: "",
  end: "",
  clientName: "",
  service: "HPC",
  address: "",
  county: "Franklin",
  authNumber: "",
  notes: "",
  employeeId: "",
});

const demoVisits = (): Visit[] => [
  { id: crypto.randomUUID(), start: "09:00", end: "12:00", clientName: "J. Doe",   service: "HPC",        address: "123 Main St, Columbus", county: "Franklin", authNumber: "OH-1029384", notes: "Hygiene + meal prep" },
  { id: crypto.randomUUID(), start: "13:00", end: "14:30", clientName: "M. Smith", service: "Transport",  address: "Pickup home → Day Program", county: "Franklin", authNumber: "OH-2048571", notes: "Round trip NMT" },
  { id: crypto.randomUUID(), start: "15:00", end: "17:00", clientName: "R. Jones", service: "HPC + MAR",  address: "456 Oak Ave, Columbus", county: "Franklin", authNumber: "OH-3072910", notes: "PM meds at 16:00" },
];


const today = () => new Date().toISOString().slice(0, 10);

export function ZionsScheduleForm({
  demo = false,
  onContinue,
}: { demo?: boolean; onContinue?: () => void }) {
  const [date, setDate] = useState<string>(today());
  const [employees, setEmployees] = useState<PortalEmployee[]>(() => getEmployees());
  const [visits, setVisits] = useState<Visit[]>(() => {
    if (demo) return demoVisits();
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.visits?.length) return parsed.visits;
      }
    } catch {}
    return [blank()];
  });

  useEffect(() => {
    try {
      if (demo) {
        localStorage.setItem(DEMO_FLAG, "1");
        localStorage.setItem(LS_KEY_DEMO, JSON.stringify({ date, visits }));
      } else {
        localStorage.removeItem(DEMO_FLAG);
        localStorage.setItem(LS_KEY, JSON.stringify({ date, visits }));
      }
      // notify same-tab listeners (storage event doesn't fire in same tab)
      window.dispatchEvent(new Event("zions-schedule-updated"));
    } catch {}
  }, [date, visits, demo]);

  const refreshEmployees = () => setEmployees(getEmployees());

  const update = (id: string, patch: Partial<Visit>) =>
    setVisits((vs) => vs.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  const remove = (id: string) => setVisits((vs) => vs.filter((v) => v.id !== id));
  const add = () => setVisits((vs) => [...vs, blank()]);


  const save = () => {
    if (demo) {
      toast.info("Demo mode — schedule not persisted");
    } else {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({ date, visits }));
        toast.success("Schedule saved");
      } catch {
        toast.error("Could not save schedule");
      }
    }
    onContinue?.();
  };

  const totalHrs = visits.reduce((acc, v) => {
    if (!v.start || !v.end) return acc;
    const [sh, sm] = v.start.split(":").map(Number);
    const [eh, em] = v.end.split(":").map(Number);
    const mins = (eh * 60 + em) - (sh * 60 + sm);
    return acc + Math.max(0, mins) / 60;
  }, 0);

  return (
    <Card className="border-violet-100">
      <CardContent className="p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-violet-500/10 p-2 text-violet-600"><CalendarDays className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold tracking-tight flex items-center gap-2 text-base text-slate-100">Today's Schedule</div>
              <p className="text-xs text-slate-200">Add or edit each authorized visit for the day.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sched-date" className="text-xs text-slate-600">Date</Label>
            <Input id="sched-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 w-[150px]" />
            <Badge variant="secondary" className="bg-violet-100 text-violet-700">{visits.length} visit{visits.length === 1 ? "" : "s"} · {totalHrs.toFixed(1)} hr</Badge>
          </div>
        </div>

        {/* How to use Today's Schedule */}
        <div className="rounded-lg border border-violet-200 bg-violet-50/60 p-3 text-xs text-slate-200">
          <div className="flex items-center gap-2 font-semibold text-violet-800 mb-1.5">
            <Info className="h-3.5 w-3.5" /> How to use Today's Schedule
          </div>
          <ol className="list-decimal list-inside space-y-1">
            <li><strong>Plan your day</strong> — add every authorized visit with start/end times, client, service type, and address.</li>
            <li><strong>Save once</strong> — this becomes the single source of truth for Clock In and Log Visit.</li>
            <li><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3 inline text-sky-600" /> <strong>Clock In</strong></span> — pick a scheduled visit from the dropdown to auto-fill client, service, and address. Then verify with GPS or telephony.</li>
            <li><span className="inline-flex items-center gap-1"><ClipboardList className="h-3 w-3 inline text-emerald-600" /> <strong>Log Visit</strong></span> — pick a scheduled visit to pre-fill client, time, and address. Just add your notes, MAR, or mileage.</li>
          </ol>
          <p className="text-[11px] text-slate-600 mt-1.5">
            Schedule is the plan. Clock In and Log Visit are the execution. You never re-enter the same client twice.
          </p>
        </div>

        <div className="space-y-3">
          {visits.map((v, idx) => (
            <div key={v.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-slate-600">Visit #{idx + 1}</div>
                <Button type="button" variant="ghost" size="sm" className="h-7 text-rose-600 hover:text-rose-700" onClick={() => remove(v.id)} disabled={visits.length === 1}>
                  <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <Label className="text-xs">Start</Label>
                  <Input type="time" value={v.start} onChange={(e) => update(v.id, { start: e.target.value })} className="h-9" />
                </div>
                <div>
                  <Label className="text-xs">End</Label>
                  <Input type="time" value={v.end} onChange={(e) => update(v.id, { end: e.target.value })} className="h-9" />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Client name</Label>
                  <Input value={v.clientName} onChange={(e) => update(v.id, { clientName: e.target.value })} placeholder="Initials or full name" className="h-9" />
                </div>
                <div>
                  <Label className="text-xs">Service</Label>
                  <Select value={v.service} onValueChange={(val) => update(v.id, { service: val as Visit["service"] })}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HPC">HPC</SelectItem>
                      <SelectItem value="Transport">Transport (NMT)</SelectItem>
                      <SelectItem value="MAR">MAR / TAR</SelectItem>
                      <SelectItem value="HPC + MAR">HPC + MAR</SelectItem>
                      <SelectItem value="Day Program">Day Program</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">County</Label>
                  <Input value={v.county} onChange={(e) => update(v.id, { county: e.target.value })} className="h-9" />
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Authorization #</Label>
                  <Input value={v.authNumber ?? ""} onChange={(e) => update(v.id, { authNumber: e.target.value })} placeholder="OH-XXXXXXX" className="h-9" />
                </div>
                <div className="col-span-2 md:col-span-4">
                  <Label className="text-xs">Assigned employee</Label>
                  <Select
                    value={v.employeeId || "__unassigned__"}
                    onValueChange={(val) => update(v.id, { employeeId: val === "__unassigned__" ? "" : val })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__unassigned__">Unassigned</SelectItem>
                      {employees.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.name}{e.role ? ` · ${e.role}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {employees.length === 0 && (
                    <p className="text-[11px] text-slate-300 mt-1">
                      No employees yet — use <strong>Add employee</strong> below to build your roster.
                    </p>
                  )}
                </div>
                <div className="col-span-2 md:col-span-4">
                  <Label className="text-xs">Address / Location</Label>
                  <Input value={v.address} onChange={(e) => update(v.id, { address: e.target.value })} placeholder="Street, city" className="h-9" />
                </div>

                <div className="col-span-2 md:col-span-4">
                  <Label className="text-xs">Notes</Label>
                  <Input value={v.notes ?? ""} onChange={(e) => update(v.id, { notes: e.target.value })} placeholder="Tasks, meds, special instructions" className="h-9" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 justify-between">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={add}>
              <Plus className="h-4 w-4 mr-1" /> Add visit
            </Button>
            <AddEmployeeDialog onAdded={refreshEmployees} />
            <UploadRosterButton
              size="sm"
              label="Upload roster"
              onImport={(rows: ParsedEmployee[]) => {
                rows.forEach((r) => {
                  const fullName = `${r.firstName} ${r.lastName}`.trim();
                  if (fullName) addEmployee(fullName, r.position || r.role);
                });
                refreshEmployees();
              }}
            />
          </div>
          <Button type="button" onClick={save} className="bg-violet-600 hover:bg-violet-700">
            <Save className="h-4 w-4 mr-1" /> Save & continue to Clock In
          </Button>
        </div>

      </CardContent>
    </Card>
  );
}

export default ZionsScheduleForm;
