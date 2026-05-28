import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  DollarSign, FileText, CalendarDays, Banknote, Plus, Trash2, Download,
  Briefcase, Save, CheckCircle2, UserCircle, Eye,
} from "lucide-react";
import { toast } from "sonner";

const LS_STUBS = "zions_paystubs_v1";
const LS_PTO = "zions_pto_requests_v1";
const LS_DD = "zions_direct_deposit_v1";

interface PayStub {
  id: string;
  period_start: string;
  period_end: string;
  pay_date: string;
  hours: number;
  rate: number;
  gross: number;
  taxes: number;
  net: number;
  notes?: string;
}

interface PTORequest {
  id: string;
  start_date: string;
  end_date: string;
  hours: number;
  type: "PTO" | "Sick" | "Unpaid";
  reason?: string;
  status: "Pending" | "Approved" | "Denied";
  submitted_at: string;
}

interface DirectDeposit {
  account_holder: string;
  bank_name: string;
  routing: string;
  account: string;
  account_type: "checking" | "savings";
  updated_at?: string;
}

export function ZionsPayDocumentsForm({
  demo = false,
  employee = null,
  onContinue,
}: { demo?: boolean; employee?: import("@/hooks/useAgencyEmployees").AgencyEmployee | null; onContinue?: () => void }) {
  // -------- Pay stubs --------
  const [stubs, setStubs] = useState<PayStub[]>(() => {
    if (demo) return demoStubs();
    try { const r = localStorage.getItem(LS_STUBS); if (r) return JSON.parse(r); } catch { /* ignore */ }
    return [];
  });

  const [newStub, setNewStub] = useState<Omit<PayStub, "id" | "gross" | "net">>(() => {
    if (demo) {
      const today = new Date();
      const end = new Date(today.getTime() - 1 * 86400000);
      const start = new Date(end.getTime() - 13 * 86400000);
      const pay = new Date(end.getTime() + 5 * 86400000);
      return {
        period_start: start.toISOString().slice(0, 10),
        period_end: end.toISOString().slice(0, 10),
        pay_date: pay.toISOString().slice(0, 10),
        hours: 30,
        rate: 18,
        taxes: 97.20,
        notes: "Includes $25 mileage reimbursement",
      };
    }
    return {
      period_start: "",
      period_end: "",
      pay_date: "",
      hours: 0,
      rate: 18,
      taxes: 0,
      notes: "",
    };
  });

  useEffect(() => {
    if (demo) return;
    try { localStorage.setItem(LS_STUBS, JSON.stringify(stubs)); } catch { /* ignore */ }
  }, [stubs, demo]);

  const addStub = () => {
    if (!newStub.period_start || !newStub.period_end || !newStub.pay_date) {
      toast.error("Enter the pay period and pay date.");
      return;
    }
    if (newStub.hours <= 0 || newStub.rate <= 0) {
      toast.error("Hours and rate must be greater than zero.");
      return;
    }
    const gross = +(newStub.hours * newStub.rate).toFixed(2);
    const taxes = +newStub.taxes.toFixed(2);
    const net = +(gross - taxes).toFixed(2);
    setStubs(s => [{
      id: crypto.randomUUID(),
      ...newStub,
      gross,
      net,
    }, ...s]);
    setNewStub({ period_start: "", period_end: "", pay_date: "", hours: 0, rate: newStub.rate, taxes: 0, notes: "" });
    toast.success("Pay stub added.");
  };

  const removeStub = (id: string) => setStubs(s => s.filter(x => x.id !== id));

  const downloadStub = (st: PayStub) => {
    const lines = [
      "ZION'S CAREGIVERS LLC — PAY STUB",
      "----------------------------------",
      `Pay period:   ${st.period_start} → ${st.period_end}`,
      `Pay date:     ${st.pay_date}`,
      `Hours:        ${st.hours}`,
      `Rate:         $${st.rate.toFixed(2)}/hr`,
      `Gross pay:    $${st.gross.toFixed(2)}`,
      `Taxes/Deds:   $${st.taxes.toFixed(2)}`,
      `Net pay:      $${st.net.toFixed(2)}`,
      st.notes ? `Notes:        ${st.notes}` : "",
    ].filter(Boolean).join("\n");
    const blob = new Blob([lines], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paystub-${st.pay_date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ytdGross = stubs.reduce((sum, s) => sum + s.gross, 0);
  const ytdNet = stubs.reduce((sum, s) => sum + s.net, 0);
  const ytdHours = stubs.reduce((sum, s) => sum + s.hours, 0);

  // -------- PTO --------
  const [pto, setPto] = useState<PTORequest[]>(() => {
    if (demo) return demoPTO();
    try { const r = localStorage.getItem(LS_PTO); if (r) return JSON.parse(r); } catch { /* ignore */ }
    return [];
  });
  const [ptoForm, setPtoForm] = useState<Omit<PTORequest, "id" | "status" | "submitted_at">>(() => {
    if (demo) {
      const start = new Date(Date.now() + 21 * 86400000);
      const end = new Date(Date.now() + 22 * 86400000);
      return {
        start_date: start.toISOString().slice(0, 10),
        end_date: end.toISOString().slice(0, 10),
        hours: 16,
        type: "PTO",
        reason: "Family wedding out of state",
      };
    }
    return {
      start_date: "",
      end_date: "",
      hours: 8,
      type: "PTO",
      reason: "",
    };
  });

  useEffect(() => {
    if (demo) return;
    try { localStorage.setItem(LS_PTO, JSON.stringify(pto)); } catch { /* ignore */ }
  }, [pto, demo]);

  const submitPto = () => {
    if (!ptoForm.start_date || !ptoForm.end_date) { toast.error("Choose start and end dates."); return; }
    if (ptoForm.hours <= 0) { toast.error("Enter hours requested."); return; }
    setPto(p => [{
      id: crypto.randomUUID(),
      ...ptoForm,
      status: "Pending",
      submitted_at: new Date().toISOString(),
    }, ...p]);
    setPtoForm({ start_date: "", end_date: "", hours: 8, type: "PTO", reason: "" });
    toast.success("Time-off request submitted.");
  };
  const removePto = (id: string) => setPto(p => p.filter(x => x.id !== id));

  const ptoUsed = pto.filter(p => p.type === "PTO" && p.status !== "Denied").reduce((s, p) => s + p.hours, 0);
  const ptoBalance = Math.max(0, 40 - ptoUsed);

  // -------- Direct deposit --------
  const [dd, setDd] = useState<DirectDeposit>(() => {
    if (demo) return demoDD();
    try { const r = localStorage.getItem(LS_DD); if (r) return JSON.parse(r); } catch { /* ignore */ }
    return { account_holder: "", bank_name: "", routing: "", account: "", account_type: "checking" };
  });

  const saveDd = () => {
    if (!dd.account_holder.trim() || !dd.bank_name.trim()) { toast.error("Account holder and bank are required."); return; }
    if (!/^\d{9}$/.test(dd.routing)) { toast.error("Routing number must be 9 digits."); return; }
    if (!/^\d{4,17}$/.test(dd.account)) { toast.error("Account number must be 4–17 digits."); return; }
    const updated = { ...dd, updated_at: new Date().toISOString() };
    setDd(updated);
    if (!demo) try { localStorage.setItem(LS_DD, JSON.stringify(updated)); } catch { /* ignore */ }
    toast.success("Direct deposit saved.");
  };

  const maskAccount = (a: string) => a ? `••••${a.slice(-4)}` : "—";

  const latestStub = stubs[0];

  return (
    <div className="space-y-4">
      {/* Active caregiver context + Employee Record link */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-sm text-slate-700">
          {employee ? (
            <span>Pay & documents for <strong>{employee.first_name} {employee.last_name}</strong>{employee.position ? ` · ${employee.position}` : ""}</span>
          ) : (
            <span className="text-slate-500">Select a caregiver above to view their pay records.</span>
          )}
        </div>
        <Button asChild variant="outline" size="sm" className="gap-1">
          <Link to="/employee-records"><UserCircle className="h-4 w-4" /> Employee Record</Link>
        </Button>
      </div>


      {/* YTD summary */}
      <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-background">
        <CardContent className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Metric label="YTD Gross" value={`$${ytdGross.toFixed(2)}`} icon={<DollarSign className="h-4 w-4 text-emerald-600" />} />
          <Metric label="YTD Net" value={`$${ytdNet.toFixed(2)}`} icon={<Banknote className="h-4 w-4 text-emerald-600" />} />
          <Metric label="YTD Hours" value={ytdHours.toFixed(1)} icon={<CalendarDays className="h-4 w-4 text-emerald-600" />} />
          <Metric label="PTO Balance" value={`${ptoBalance} hrs`} icon={<Briefcase className="h-4 w-4 text-emerald-600" />} />
        </CardContent>
      </Card>

      {/* Latest pay stub preview */}
      {latestStub && (
        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-background">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-600" />
                <span className="font-semibold text-foreground">Latest Pay Stub</span>
              </div>
              <Badge className="bg-emerald-600 hover:bg-emerald-600">Net ${latestStub.net.toFixed(2)}</Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div><p className="text-muted-foreground text-xs">Period</p><p className="font-medium text-foreground">{latestStub.period_start} → {latestStub.period_end}</p></div>
              <div><p className="text-muted-foreground text-xs">Pay Date</p><p className="font-medium text-foreground">{latestStub.pay_date}</p></div>
              <div><p className="text-muted-foreground text-xs">Hours / Rate</p><p className="font-medium text-foreground">{latestStub.hours} hrs @ ${latestStub.rate.toFixed(2)}/hr</p></div>
              <div><p className="text-muted-foreground text-xs">Gross / Taxes</p><p className="font-medium text-foreground">${latestStub.gross.toFixed(2)} / ${latestStub.taxes.toFixed(2)}</p></div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="outline" onClick={() => downloadStub(latestStub)} className="gap-1">
                <Download className="h-3.5 w-3.5" /> Download
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="stubs">
        <TabsList className="grid grid-cols-3 w-full h-auto">
          <TabsTrigger value="stubs" className="flex-col py-2 gap-1">
            <FileText className="h-4 w-4 text-emerald-600" />
            <span className="text-xs">Pay Stubs</span>
          </TabsTrigger>
          <TabsTrigger value="pto" className="flex-col py-2 gap-1">
            <Briefcase className="h-4 w-4 text-emerald-600" />
            <span className="text-xs">Time Off</span>
          </TabsTrigger>
          <TabsTrigger value="deposit" className="flex-col py-2 gap-1">
            <Banknote className="h-4 w-4 text-emerald-600" />
            <span className="text-xs">Direct Deposit</span>
          </TabsTrigger>
        </TabsList>

        {/* PAY STUBS */}
        <TabsContent value="stubs" className="mt-4 space-y-4">
          <Card className="border-emerald-200">
            <CardHeader className="pb-3">
              <CardTitle className="font-semibold tracking-tight text-base flex items-center gap-2 text-slate-100">
                <Plus className="h-4 w-4 text-emerald-600" /> Add a pay stub
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field label="Period start">
                  <Input type="date" value={newStub.period_start} onChange={e => setNewStub(s => ({ ...s, period_start: e.target.value }))} />
                </Field>
                <Field label="Period end">
                  <Input type="date" value={newStub.period_end} onChange={e => setNewStub(s => ({ ...s, period_end: e.target.value }))} />
                </Field>
                <Field label="Pay date">
                  <Input type="date" value={newStub.pay_date} onChange={e => setNewStub(s => ({ ...s, pay_date: e.target.value }))} />
                </Field>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Field label="Hours">
                  <Input type="number" min={0} step="0.25" value={newStub.hours || ""} onChange={e => setNewStub(s => ({ ...s, hours: parseFloat(e.target.value) || 0 }))} />
                </Field>
                <Field label="Rate ($/hr)">
                  <Input type="number" min={0} step="0.01" value={newStub.rate || ""} onChange={e => setNewStub(s => ({ ...s, rate: parseFloat(e.target.value) || 0 }))} />
                </Field>
                <Field label="Taxes / Deductions">
                  <Input type="number" min={0} step="0.01" value={newStub.taxes || ""} onChange={e => setNewStub(s => ({ ...s, taxes: parseFloat(e.target.value) || 0 }))} />
                </Field>
              </div>
              <Field label="Notes (optional)">
                <Textarea rows={2} value={newStub.notes} onChange={e => setNewStub(s => ({ ...s, notes: e.target.value }))} placeholder="Bonus, mileage reimbursement, etc." />
              </Field>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-foreground">
                  Gross: <strong>${(newStub.hours * newStub.rate).toFixed(2)}</strong> ·
                  Net: <strong>${Math.max(0, newStub.hours * newStub.rate - newStub.taxes).toFixed(2)}</strong>
                </p>
                <Button onClick={addStub} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Plus className="h-4 w-4 mr-1" /> Add stub
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {stubs.length === 0 && (
              <p className="text-sm text-foreground italic">No pay stubs yet. Add one above — entries are saved on this device.</p>
            )}
            {stubs.map(st => (
              <div key={st.id} className="rounded-lg border border-border bg-card p-3">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-foreground">
                      {st.period_start} → {st.period_end}
                    </div>
                    <p className="text-xs text-foreground">
                      Paid {st.pay_date} · {st.hours} hrs @ ${st.rate.toFixed(2)}/hr
                    </p>
                    {st.notes && <p className="text-xs text-muted-foreground italic mt-1 break-words">{st.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className="bg-emerald-600 hover:bg-emerald-600">Net ${st.net.toFixed(2)}</Badge>
                    <Button size="sm" variant="outline" onClick={() => downloadStub(st)} className="gap-1 h-8 px-2">
                      <Download className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Download</span>
                    </Button>
                    <button onClick={() => removeStub(st.id)} className="text-muted-foreground hover:text-red-600" aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-foreground">
                  <span>Gross <strong className="text-foreground">${st.gross.toFixed(2)}</strong></span>
                  <span>Taxes <strong className="text-foreground">${st.taxes.toFixed(2)}</strong></span>
                  <span>Net <strong className="text-foreground">${st.net.toFixed(2)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* PTO */}
        <TabsContent value="pto" className="mt-4 space-y-4">
          <Card className="border-emerald-200">
            <CardHeader className="pb-3">
              <CardTitle className="font-semibold tracking-tight text-base flex items-center gap-2 text-slate-100">
                <Briefcase className="h-4 w-4 text-emerald-600" /> Request time off
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Start date">
                  <Input type="date" value={ptoForm.start_date} onChange={e => setPtoForm(f => ({ ...f, start_date: e.target.value }))} />
                </Field>
                <Field label="End date">
                  <Input type="date" value={ptoForm.end_date} onChange={e => setPtoForm(f => ({ ...f, end_date: e.target.value }))} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Hours">
                  <Input type="number" min={0} step="0.5" value={ptoForm.hours || ""} onChange={e => setPtoForm(f => ({ ...f, hours: parseFloat(e.target.value) || 0 }))} />
                </Field>
                <Field label="Type">
                  <select
                    value={ptoForm.type}
                    onChange={e => setPtoForm(f => ({ ...f, type: e.target.value as PTORequest["type"] }))}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="PTO">PTO (paid)</option>
                    <option value="Sick">Sick</option>
                    <option value="Unpaid">Unpaid leave</option>
                  </select>
                </Field>
              </div>
              <Field label="Reason (optional)">
                <Textarea rows={2} value={ptoForm.reason} onChange={e => setPtoForm(f => ({ ...f, reason: e.target.value }))} placeholder="Family event, medical, etc." />
              </Field>
              <Button onClick={submitPto} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Save className="h-4 w-4 mr-1" /> Submit request
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {pto.length === 0 && (
              <p className="text-sm text-foreground italic">No time-off requests yet.</p>
            )}
            {pto.map(p => (
              <div key={p.id} className="rounded-lg border border-border bg-card p-3">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-foreground">
                      {p.start_date} → {p.end_date} · {p.hours} hrs
                    </div>
                    <p className="text-xs text-foreground">{p.type} · submitted {new Date(p.submitted_at).toLocaleDateString()}</p>
                    {p.reason && <p className="text-xs text-muted-foreground italic mt-1 break-words">{p.reason}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={
                      p.status === "Approved" ? "bg-emerald-600 hover:bg-emerald-600"
                      : p.status === "Denied" ? "bg-red-600 hover:bg-red-600"
                      : "bg-amber-500 hover:bg-amber-500"
                    }>{p.status}</Badge>
                    <button onClick={() => removePto(p.id)} className="text-muted-foreground hover:text-red-600" aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* DIRECT DEPOSIT */}
        <TabsContent value="deposit" className="mt-4 space-y-4">
          <Card className="border-emerald-200">
            <CardHeader className="pb-3">
              <CardTitle className="font-semibold tracking-tight text-base flex items-center gap-2 text-slate-100">
                <Banknote className="h-4 w-4 text-emerald-600" /> Direct deposit details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Account holder name">
                  <Input value={dd.account_holder} onChange={e => setDd(d => ({ ...d, account_holder: e.target.value }))} placeholder="Jane Doe" />
                </Field>
                <Field label="Bank name">
                  <Input value={dd.bank_name} onChange={e => setDd(d => ({ ...d, bank_name: e.target.value }))} placeholder="Huntington Bank" />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Routing number (9 digits)">
                  <Input inputMode="numeric" maxLength={9} value={dd.routing} onChange={e => setDd(d => ({ ...d, routing: e.target.value.replace(/\D/g, "") }))} placeholder="041000124" />
                </Field>
                <Field label="Account number">
                  <Input inputMode="numeric" maxLength={17} value={dd.account} onChange={e => setDd(d => ({ ...d, account: e.target.value.replace(/\D/g, "") }))} placeholder="••••••••" />
                </Field>
              </div>
              <Field label="Account type">
                <div className="flex gap-2">
                  {(["checking", "savings"] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDd(d => ({ ...d, account_type: t }))}
                      className={`flex-1 rounded-md border px-3 py-2 text-sm capitalize ${
                        dd.account_type === t
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900 font-medium"
                          : "border-border bg-card text-foreground"
                      }`}
                    >
                      {dd.account_type === t && <CheckCircle2 className="h-3.5 w-3.5 inline mr-1 text-emerald-600" />}
                      {t}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-foreground">
                  On file: <strong>{dd.bank_name || "—"}</strong> · {maskAccount(dd.account)} ({dd.account_type})
                  {dd.updated_at && <> · updated {new Date(dd.updated_at).toLocaleDateString()}</>}
                </p>
                <Button onClick={saveDd} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Save className="h-4 w-4 mr-1" /> Save
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Saved locally on this device. To sync to payroll, an admin must connect the Direct Deposit database connector.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {onContinue && (
        <div className="flex justify-end">
          <Button variant="outline" onClick={onContinue}>Restart walkthrough</Button>
        </div>
      )}
    </div>
  );
}

/* ---------- helpers ---------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs font-medium text-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-emerald-100 bg-card p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</div>
      <div className="text-base font-bold text-foreground mt-0.5">{value}</div>
    </div>
  );
}

function demoStubs(): PayStub[] {
  const today = new Date();
  const mk = (daysAgo: number, hours: number, rate: number) => {
    const end = new Date(today.getTime() - daysAgo * 86400000);
    const start = new Date(end.getTime() - 13 * 86400000);
    const gross = +(hours * rate).toFixed(2);
    const taxes = +(gross * 0.18).toFixed(2);
    return {
      id: crypto.randomUUID(),
      period_start: start.toISOString().slice(0, 10),
      period_end: end.toISOString().slice(0, 10),
      pay_date: new Date(end.getTime() + 5 * 86400000).toISOString().slice(0, 10),
      hours, rate, gross, taxes, net: +(gross - taxes).toFixed(2),
    };
  };
  return [mk(7, 28.5, 18), mk(21, 32, 18), mk(35, 30, 18)];
}

function demoPTO(): PTORequest[] {
  return [
    {
      id: crypto.randomUUID(),
      start_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      end_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      hours: 16,
      type: "PTO",
      reason: "Family event",
      status: "Pending",
      submitted_at: new Date().toISOString(),
    },
  ];
}

function demoDD(): DirectDeposit {
  return {
    account_holder: "Jamie Davis",
    bank_name: "Huntington Bank",
    routing: "044000024",
    account: "1234567890",
    account_type: "checking",
    updated_at: new Date(Date.now() - 30 * 86400000).toISOString(),
  };
}
