import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Pill, Plus, Printer, AlertTriangle, Check, X, Pause, Clock } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { InlineLoadingState } from "@/components/AuthLoadingState";

type Status = "given" | "refused" | "held" | "missed";
interface Med {
  id: string; client_name: string; drug_name: string; dose: string; route: string;
  frequency: string | null; scheduled_times: string[]; is_prn: boolean; prn_reason: string | null;
  prescriber: string | null; active: boolean;
}
interface Admin {
  id: string; medication_id: string; admin_date: string; scheduled_time: string | null;
  status: Status; note: string | null; administered_by: string; prn_effect: string | null; recorded_at: string;
}

const STAFF_KEY = "emar_staff_profile";

export default function EMARPage() {
  const { user } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [meds, setMeds] = useState<Med[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<{ name: string; certExp: string }>(() => {
    try { return JSON.parse(localStorage.getItem(STAFF_KEY) || "") } catch { return { name: "", certExp: "" } }
  });
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ client_name: "", drug_name: "", dose: "", route: "oral", frequency: "", times: "08:00", is_prn: false, prn_reason: "", prescriber: "" });
  const [pending, setPending] = useState<{ med: Med; time: string | null; status: Status } | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => { localStorage.setItem(STAFF_KEY, JSON.stringify(staff)); }, [staff]);

  // Staff records: names + latest medication certification expiration
  const [staffList, setStaffList] = useState<{ id: string; name: string; certExp: string }[]>([]);
  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: profiles }, { data: creds }] = await Promise.all([
        supabase.from("employee_profiles").select("id, display_name").order("display_name"),
        supabase.from("employee_credentials").select("employee_profile_id, credential_type, credential_name, expiration_date"),
      ]);
      const isMed = (c: any) => /med|cat(egory)?\s*[123]/i.test(`${c.credential_type ?? ""} ${c.credential_name ?? ""}`);
      setStaffList((profiles ?? []).filter((p: any) => p.display_name).map((p: any) => {
        const exp = (creds ?? []).filter((c: any) => c.employee_profile_id === p.id && isMed(c) && c.expiration_date)
          .map((c: any) => c.expiration_date as string).sort().pop() ?? "";
        return { id: p.id, name: p.display_name, certExp: exp };
      }));
    })();
  }, [user]);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const [{ data: m }, { data: a }] = await Promise.all([
      supabase.from("emar_medications").select("*").eq("active", true).order("client_name"),
      supabase.from("emar_administrations").select("*").eq("admin_date", date),
    ]);
    setMeds((m as Med[]) ?? []);
    setAdmins((a as Admin[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [user, date]);

  const certExpired = !staff.certExp || staff.certExp < date;
  const byClient = useMemo(() => {
    const g = new Map<string, Med[]>();
    meds.forEach((m) => g.set(m.client_name, [...(g.get(m.client_name) ?? []), m]));
    return [...g.entries()];
  }, [meds]);

  const findAdmin = (medId: string, time: string | null) =>
    admins.find((a) => a.medication_id === medId && (a.scheduled_time ?? null) === time);

  const nowHM = new Date().toTimeString().slice(0, 5);
  const overdue = date === today
    ? meds.flatMap((m) => (m.is_prn ? [] : m.scheduled_times.filter((t) => t < nowHM && !findAdmin(m.id, t)).map((t) => ({ m, t }))))
    : [];

  const record = async (med: Med, time: string | null, status: Status, noteText: string) => {
    if (!user) return;
    if (!staff.name.trim()) return toast.error("Enter your name before recording.");
    if (certExpired) return toast.error("Your medication administration certification is expired or missing. Recording is blocked.");
    if (status !== "given" && !noteText.trim()) return toast.error("A note is required when a dose isn't given.");
    if (med.is_prn && !noteText.trim()) return toast.error("Enter the reason this PRN dose was given.");
    const { error } = await supabase.from("emar_administrations").insert({
      user_id: user.id, medication_id: med.id, admin_date: date, scheduled_time: time,
      status, note: noteText.trim() || null, administered_by: staff.name.trim(), med_cert_expiration: staff.certExp,
    });
    if (error) return toast.error("Couldn't save this entry.");
    toast.success(`${med.drug_name}: ${status}`);
    setPending(null); setNote("");
    load();
  };

  const addMed = async () => {
    if (!user) return;
    if (!form.client_name.trim() || !form.drug_name.trim() || !form.dose.trim()) return toast.error("Individual, medication and dose are required.");
    const times = form.is_prn ? [] : form.times.split(",").map((t) => t.trim()).filter((t) => /^\d{2}:\d{2}$/.test(t));
    if (!form.is_prn && !times.length) return toast.error("Add at least one time like 08:00.");
    const { error } = await supabase.from("emar_medications").insert({
      user_id: user.id, client_name: form.client_name.trim(), drug_name: form.drug_name.trim(), dose: form.dose.trim(),
      route: form.route, frequency: form.frequency || null, scheduled_times: times, is_prn: form.is_prn,
      prn_reason: form.prn_reason || null, prescriber: form.prescriber || null,
    });
    if (error) return toast.error("Couldn't add medication.");
    toast.success("Medication added.");
    setAddOpen(false);
    setForm({ ...form, drug_name: "", dose: "", prn_reason: "" });
    load();
  };

  const printMonth = async () => {
    const month = date.slice(0, 7);
    const { data } = await supabase.from("emar_administrations").select("*").gte("admin_date", `${month}-01`).lte("admin_date", `${month}-31`).order("admin_date");
    const rows = (data as Admin[]) ?? [];
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`Medication Administration Record — ${month}`, 14, 16);
    doc.setFontSize(9);
    let y = 26;
    const medMap = new Map(meds.map((m) => [m.id, m]));
    rows.forEach((r) => {
      const m = medMap.get(r.medication_id);
      const line = `${r.admin_date} ${r.scheduled_time ?? "PRN"} | ${m?.client_name ?? ""} | ${m?.drug_name ?? ""} ${m?.dose ?? ""} | ${r.status.toUpperCase()} | ${r.administered_by}${r.note ? " | " + r.note : ""}`;
      doc.splitTextToSize(line, 180).forEach((l: string) => {
        if (y > 285) { doc.addPage(); y = 16; }
        doc.text(l, 14, y); y += 5;
      });
    });
    if (!rows.length) doc.text("No entries recorded this month.", 14, y);
    doc.save(`MAR-${month}.pdf`);
  };

  const statusBtn = (med: Med, time: string | null) => {
    const a = findAdmin(med.id, time);
    if (a && !med.is_prn) {
      return (
        <Badge variant={a.status === "given" ? "default" : "destructive"} className="capitalize">
          {a.status} · {a.administered_by}
        </Badge>
      );
    }
    const open = (status: Status) => {
      if (status === "given" && !med.is_prn) return record(med, time, status, "");
      setPending({ med, time, status });
    };
    return (
      <div className="flex flex-wrap gap-1">
        <Button size="sm" onClick={() => open("given")} disabled={certExpired}><Check className="h-3 w-3 mr-1" />Given</Button>
        {!med.is_prn && (
          <>
            <Button size="sm" variant="outline" onClick={() => open("refused")} disabled={certExpired}><X className="h-3 w-3 mr-1" />Refused</Button>
            <Button size="sm" variant="outline" onClick={() => open("held")} disabled={certExpired}><Pause className="h-3 w-3 mr-1" />Held</Button>
            <Button size="sm" variant="outline" onClick={() => open("missed")} disabled={certExpired}><Clock className="h-3 w-3 mr-1" />Missed</Button>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6 max-w-6xl">
      <PageHeader
        title="eMAR & Med Pass"
        subtitle="Electronic medication administration record built for Ohio DODD rules (OAC 5123-6)."
        icon={Pill}
        phase="operate"
        actions={
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={printMonth}><Printer className="h-4 w-4 mr-1" />Monthly MAR</Button>
            <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4 mr-1" />Add medication</Button>
          </div>
        }
      />

      <Card>
        <CardHeader><CardTitle className="text-lg">Who is passing meds?</CardTitle>
          <CardDescription>Recording is blocked if your Category 1/2/3 medication certification is expired.</CardDescription></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1"><Label htmlFor="emar-staff">Staff member</Label>
            {staffList.length ? (
              <select id="emar-staff" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                value={staffList.find((s) => s.name === staff.name)?.id ?? ""}
                onChange={(e) => { const s = staffList.find((x) => x.id === e.target.value); setStaff(s ? { name: s.name, certExp: s.certExp } : { name: "", certExp: "" }); }}>
                <option value="">Select staff…</option>
                {staffList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            ) : (
              <Input id="emar-staff" value={staff.name} onChange={(e) => setStaff({ ...staff, name: e.target.value })} placeholder="No staff records yet — type name" />
            )}
          </div>
          <div className="space-y-1"><Label>Med certification expires</Label>
            <Input type="date" value={staff.certExp} readOnly={staffList.length > 0} onChange={(e) => setStaff({ ...staff, certExp: e.target.value })} />
            {staffList.length > 0 && <p className="text-xs text-muted-foreground">From staff credentials. Update it in HR.</p>}
          </div>
          <div className="space-y-1"><Label>Med pass date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          {certExpired && (
            <p className="sm:col-span-3 flex items-center gap-2 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4" /> Certification missing or expired — renew before passing medications.
            </p>
          )}
        </CardContent>
      </Card>

      {overdue.length > 0 && (
        <Card className="border-destructive">
          <CardContent className="pt-6 space-y-1">
            <p className="font-semibold text-foreground flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" />{overdue.length} dose(s) past due</p>
            {overdue.map(({ m, t }) => <p key={m.id + t} className="text-sm text-foreground">{t} — {m.client_name}: {m.drug_name} {m.dose}</p>)}
            <p className="text-xs text-muted-foreground pt-1">A missed or wrong dose may require an MUI. <Link className="underline text-primary" to="/incident-reporting">Open incident reporting</Link></p>
          </CardContent>
        </Card>
      )}

      {loading ? <InlineLoadingState message="Loading med pass…" /> : byClient.length === 0 ? (
        <Card><CardContent className="pt-6 text-sm text-muted-foreground">No active medications yet. Add one to start the med pass.</CardContent></Card>
      ) : byClient.map(([client, list]) => (
        <Card key={client}>
          <CardHeader><CardTitle className="text-lg">{client}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {list.map((m) => (
              <div key={m.id} className="border-b border-border pb-3 last:border-0">
                <p className="font-medium text-foreground">{m.drug_name} {m.dose} <span className="text-muted-foreground text-sm">· {m.route}{m.prescriber ? ` · Dr. ${m.prescriber}` : ""}</span> {m.is_prn && <Badge variant="secondary">PRN</Badge>}</p>
                {m.is_prn ? (
                  <div className="mt-2 space-y-1">
                    {m.prn_reason && <p className="text-xs text-muted-foreground">Use for: {m.prn_reason}</p>}
                    {admins.filter((a) => a.medication_id === m.id).map((a) => <p key={a.id} className="text-xs text-foreground">Given {new Date(a.recorded_at).toLocaleTimeString()} by {a.administered_by} — {a.note}</p>)}
                    {statusBtn(m, null)}
                  </div>
                ) : (
                  <div className="mt-2 space-y-2">
                    {m.scheduled_times.map((t) => (
                      <div key={t} className="flex items-center gap-3 flex-wrap"><span className="text-sm font-mono text-foreground w-14">{t}</span>{statusBtn(m, t)}</div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <Dialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{pending?.med.is_prn ? "Reason for PRN dose" : `Why was this dose ${pending?.status}?`}</DialogTitle></DialogHeader>
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Required note" maxLength={1000} />
          <DialogFooter><Button onClick={() => pending && record(pending.med, pending.time, pending.status, note)}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add medication order</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label>Individual</Label><Input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Medication</Label><Input value={form.drug_name} onChange={(e) => setForm({ ...form, drug_name: e.target.value })} /></div>
              <div><Label>Dose</Label><Input value={form.dose} onChange={(e) => setForm({ ...form, dose: e.target.value })} placeholder="10 mg" /></div>
              <div><Label>Route</Label><Input value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })} /></div>
              <div><Label>Prescriber</Label><Input value={form.prescriber} onChange={(e) => setForm({ ...form, prescriber: e.target.value })} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm text-foreground"><Checkbox checked={form.is_prn} onCheckedChange={(v) => setForm({ ...form, is_prn: !!v })} />PRN (as needed)</label>
            {form.is_prn
              ? <div><Label>PRN reason</Label><Input value={form.prn_reason} onChange={(e) => setForm({ ...form, prn_reason: e.target.value })} /></div>
              : <div><Label>Scheduled times (comma separated)</Label><Input value={form.times} onChange={(e) => setForm({ ...form, times: e.target.value })} placeholder="08:00, 20:00" /></div>}
          </div>
          <DialogFooter><Button onClick={addMed}>Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
