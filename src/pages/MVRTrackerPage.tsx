import { useEffect, useMemo, useState } from "react";
import { Car, Plus, Trash2, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";

interface DriverRecord {
  id: string;
  driverName: string;
  licenseNumber: string;
  state: string;
  licenseExpiry: string; // YYYY-MM-DD
  lastMVRDate: string;   // YYYY-MM-DD
  points: number;
  violations: string;
  notes: string;
}

const STORAGE_KEY = "mvr_tracker_records_v1";

function loadRecords(): DriverRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecords(records: DriverRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function daysBetween(dateStr: string): number {
  if (!dateStr) return 0;
  const ms = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

function nextMVRDue(lastMVRDate: string): { date: string; daysLeft: number } {
  if (!lastMVRDate) return { date: "", daysLeft: 0 };
  const next = new Date(lastMVRDate);
  next.setFullYear(next.getFullYear() + 1);
  const iso = next.toISOString().slice(0, 10);
  return { date: iso, daysLeft: daysBetween(iso) };
}

function statusFor(record: DriverRecord): { label: string; tone: "ok" | "warn" | "bad"; icon: typeof CheckCircle2 } {
  const licDays = daysBetween(record.licenseExpiry);
  const mvr = nextMVRDue(record.lastMVRDate);
  if (licDays <= 0 || mvr.daysLeft <= 0) return { label: "Expired", tone: "bad", icon: AlertTriangle };
  if (licDays <= 30 || mvr.daysLeft <= 30) return { label: "Expiring Soon", tone: "warn", icon: Clock };
  return { label: "Valid", tone: "ok", icon: CheckCircle2 };
}

const blank: Omit<DriverRecord, "id"> = {
  driverName: "",
  licenseNumber: "",
  state: "OH",
  licenseExpiry: "",
  lastMVRDate: "",
  points: 0,
  violations: "",
  notes: "",
};

export default function MVRTrackerPage() {
  const [records, setRecords] = useState<DriverRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<DriverRecord, "id">>(blank);

  useEffect(() => {
    setRecords(loadRecords());
  }, []);

  const stats = useMemo(() => {
    let valid = 0, warn = 0, bad = 0;
    records.forEach((r) => {
      const s = statusFor(r);
      if (s.tone === "ok") valid++;
      else if (s.tone === "warn") warn++;
      else bad++;
    });
    return { total: records.length, valid, warn, bad };
  }, [records]);

  function addRecord() {
    if (!form.driverName.trim() || !form.licenseNumber.trim() || !form.licenseExpiry || !form.lastMVRDate) {
      toast.error("Driver name, license #, expiry, and last MVR date are required");
      return;
    }
    const next = [...records, { ...form, id: crypto.randomUUID() }];
    setRecords(next);
    saveRecords(next);
    setForm(blank);
    setOpen(false);
    toast.success("Driver added");
  }

  function removeRecord(id: string) {
    const next = records.filter((r) => r.id !== id);
    setRecords(next);
    saveRecords(next);
    toast.success("Driver removed");
  }

  return (
    <div className="container max-w-7xl mx-auto px-4 py-8 space-y-6">
      <PageHeader
        title="MVR / Driver Abstract Tracker"
        subtitle="Track driver's license validity and Motor Vehicle Record (driver's abstract) checks. DODD requires current MVRs within the last 12 months for all transporting staff."
        icon={Car}
        phase="sustain"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-1" /> Add Driver
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Driver MVR Record</DialogTitle>
              </DialogHeader>
              <div className="grid gap-3">
                <div>
                  <Label>Driver Name *</Label>
                  <Input value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>License # *</Label>
                    <Input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input maxLength={2} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>License Expiry *</Label>
                    <Input type="date" value={form.licenseExpiry} onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })} />
                  </div>
                  <div>
                    <Label>Last MVR Pull Date *</Label>
                    <Input type="date" value={form.lastMVRDate} onChange={(e) => setForm({ ...form, lastMVRDate: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Points</Label>
                    <Input type="number" min={0} value={form.points} onChange={(e) => setForm({ ...form, points: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label>Violations</Label>
                    <Input placeholder="None" value={form.violations} onChange={(e) => setForm({ ...form, violations: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={addRecord}>Save Driver</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Total Drivers</div><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Valid</div><div className="text-2xl font-bold text-emerald-600">{stats.valid}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Expiring Soon</div><div className="text-2xl font-bold text-amber-600">{stats.warn}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Expired</div><div className="text-2xl font-bold text-rose-600">{stats.bad}</div></CardContent></Card>
      </div>

      {/* Driver list */}
      <Card>
        <CardHeader>
          <CardTitle>Drivers</CardTitle>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Car className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>No drivers added yet. Click <strong>Add Driver</strong> to start tracking MVRs.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 pr-3">Driver</th>
                    <th className="py-2 pr-3">License</th>
                    <th className="py-2 pr-3">License Expiry</th>
                    <th className="py-2 pr-3">Last MVR</th>
                    <th className="py-2 pr-3">Next MVR Due</th>
                    <th className="py-2 pr-3">Points</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => {
                    const s = statusFor(r);
                    const mvr = nextMVRDue(r.lastMVRDate);
                    const Icon = s.icon;
                    return (
                      <tr key={r.id} className="border-b last:border-0">
                        <td className="py-2 pr-3 font-medium">{r.driverName}</td>
                        <td className="py-2 pr-3">{r.licenseNumber} <span className="text-muted-foreground">({r.state})</span></td>
                        <td className="py-2 pr-3">{r.licenseExpiry}</td>
                        <td className="py-2 pr-3">{r.lastMVRDate}</td>
                        <td className="py-2 pr-3">{mvr.date} <span className="text-xs text-muted-foreground">({mvr.daysLeft}d)</span></td>
                        <td className="py-2 pr-3">{r.points}</td>
                        <td className="py-2 pr-3">
                          <Badge variant={s.tone === "ok" ? "secondary" : "destructive"} className={s.tone === "warn" ? "bg-amber-100 text-amber-900 hover:bg-amber-100" : s.tone === "ok" ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-100" : ""}>
                            <Icon className="h-3 w-3 mr-1" />{s.label}
                          </Badge>
                        </td>
                        <td className="py-2 text-right">
                          <Button size="icon" variant="ghost" onClick={() => removeRecord(r.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* How-to */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">How to pull a driver's abstract (MVR) — step by step</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-5">
          {/* Ohio */}
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <h3 className="font-semibold text-foreground">Option 1 — Ohio BMV (online, official)</h3>
              <Button asChild size="sm" variant="outline">
                <a href="https://bmvonline.dps.ohio.gov/bmvonline/recordrequest/index" target="_blank" rel="noopener noreferrer">
                  Open Ohio BMV Record Request →
                </a>
              </Button>
            </div>
            <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
              <li>Click the button above to open the Ohio BMV Certified Record Request portal.</li>
              <li>Accept the R.C. 4501.27 Terms &amp; Conditions (you must keep the record for 5 years — required anyway for DODD).</li>
              <li>Choose <strong>Requester type:</strong> "Employer / Prospective Employer" (driver must sign DPS-0301 consent first — keep on file).</li>
              <li>Select <strong>Record Type: 3-year</strong> ($5) or <strong>5-year unabridged</strong> ($8). Most agencies use 3-year.</li>
              <li>Enter the driver's <strong>license number, DOB, and full name</strong> exactly as on their license.</li>
              <li>Select reason: <strong>"Employment"</strong> (permitted use under DPPA).</li>
              <li>Pay by credit/debit card. PDF is emailed within minutes.</li>
              <li>Save the PDF, then return here and click <strong>Add Driver</strong> — set "Last MVR Pull Date" to today.</li>
            </ol>
          </div>

          {/* Deputy Registrar */}
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <h3 className="font-semibold text-foreground">Option 2 — In person at a Deputy Registrar (Ohio)</h3>
              <Button asChild size="sm" variant="outline">
                <a href="https://services.dps.ohio.gov/BMVOnlineFinalLocator/" target="_blank" rel="noopener noreferrer">
                  Find a Deputy Registrar →
                </a>
              </Button>
            </div>
            <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
              <li>Driver visits any Deputy Registrar with their license + payment ($5 / $8).</li>
              <li>Request a "Certified 3-Year Driving Record" (BMV 1173).</li>
              <li>Bring printed copy back to the office; scan and upload to the personnel file.</li>
            </ol>
          </div>

          {/* Multi-state / bulk */}
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <h3 className="font-semibold text-foreground">Option 3 — Multi-state / bulk MVR services</h3>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href="https://sambasafety.com/products/mvr/" target="_blank" rel="noopener noreferrer">SambaSafety →</a>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href="https://checkr.com/screenings/motor-vehicle-records" target="_blank" rel="noopener noreferrer">Checkr →</a>
                </Button>
              </div>
            </div>
            <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
              <li>Best if you have 5+ drivers or drivers licensed in multiple states.</li>
              <li>Create an account, upload signed driver consent (FCRA-compliant).</li>
              <li>Run individual or batch MVR pulls — typically $5–$15 per state per driver.</li>
              <li>Set up <strong>continuous monitoring</strong> so you're alerted on new violations between annual pulls.</li>
            </ol>
          </div>

          {/* Other states */}
          <div>
            <h3 className="font-semibold text-foreground mb-2">Other state DMV/BMV portals</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-muted-foreground">
              <li>• <a className="underline text-primary" href="https://www.in.gov/bmv/licenses-permits-ids/driving-records/" target="_blank" rel="noopener noreferrer">Indiana BMV</a></li>
              <li>• <a className="underline text-primary" href="https://drive.ky.gov/driver-licensing/Pages/Driving-History-Record.aspx" target="_blank" rel="noopener noreferrer">Kentucky DOT</a></li>
              <li>• <a className="underline text-primary" href="https://www.michigan.gov/sos/license-id/driving-records" target="_blank" rel="noopener noreferrer">Michigan SOS</a></li>
              <li>• <a className="underline text-primary" href="https://www.dmv.pa.gov/Driver-Services/Driver-Records/Pages/Request-Driver-Record.aspx" target="_blank" rel="noopener noreferrer">Pennsylvania DMV</a></li>
              <li>• <a className="underline text-primary" href="https://transportation.wv.gov/DMV/DMVFormSearch/DMV-DRR-1.pdf" target="_blank" rel="noopener noreferrer">West Virginia DMV</a></li>
            </ul>
          </div>

          {/* Compliance reminder */}
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
            <div className="flex gap-2">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold">DODD / OAC 5123-2-09 requirement</p>
                <p>Pull a fresh MVR <strong>at hire</strong> and at least <strong>every 12 months</strong> for every staff member who transports individuals. Disqualify drivers with suspended licenses, DUI/OVI in the last 6 years, or 6+ active points. Keep the signed driver consent + MVR PDF in the personnel file for 6 years after separation.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
