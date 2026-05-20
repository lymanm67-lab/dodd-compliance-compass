import { useMemo, useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { useMUIIncidents, MUIIncident } from "@/hooks/useMUIIncidents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { AlertTriangle, Plus, Download, Pencil, Trash2, FileWarning, Clock, CheckCircle2, FileCheck } from "lucide-react";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { toast } from "sonner";

const CATEGORIES = [
  "Death","Exploitation","Misappropriation","Neglect","Physical Abuse","Sexual Abuse",
  "Verbal Abuse","Significant Injury","Law Enforcement","Missing Individual",
  "Rights Violation","Unapproved Behavioral Support",
];
const SEVERITIES = ["critical","high","medium","low"];
const STATUSES = ["open","reported","investigating","closed"];

// Ohio MUI investigation deadlines (days from occurrence)
const INVESTIGATION_DAYS: Record<string, number> = {
  "Death": 30, "Exploitation": 45, "Misappropriation": 45, "Neglect": 45,
  "Physical Abuse": 45, "Sexual Abuse": 45, "Verbal Abuse": 30,
  "Significant Injury": 30, "Law Enforcement": 30, "Missing Individual": 30,
  "Rights Violation": 30, "Unapproved Behavioral Support": 30,
};

const emptyForm = (): any => ({
  category: "Significant Injury",
  severity: "high",
  status: "open",
  occurred_at: new Date().toISOString().slice(0, 16),
  individual_name: "",
  location: "",
  description: "",
  action_taken: "",
  investigator_notes: "",
  dodd_case_number: "",
  reported_to_board: false,
  reported_at: null,
  closed_at: null,
});

export function MUIIncidentLog() {
  const { incidents, loading, stats, create, update, remove } = useMUIIncidents();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MUIIncident | null>(null);
  const [form, setForm] = useState<any>(emptyForm());

  const filtered = useMemo(() => incidents.filter(i => {
    if (statusFilter !== "all" && i.status !== statusFilter) return false;
    if (categoryFilter !== "all" && i.category !== categoryFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      if (!`${i.category} ${i.individual_name ?? ""} ${i.location ?? ""} ${i.description ?? ""}`.toLowerCase().includes(s)) return false;
    }
    return true;
  }), [incidents, statusFilter, categoryFilter, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (i: MUIIncident) => {
    setEditing(i);
    setForm({
      ...i,
      occurred_at: i.occurred_at?.slice(0, 16),
      reported_at: i.reported_at?.slice(0, 16) ?? null,
      closed_at: i.closed_at?.slice(0, 16) ?? null,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.category || !form.occurred_at) {
      toast.error("Category and occurrence date are required");
      return;
    }
    const occurred = new Date(form.occurred_at);
    const investigationDays = INVESTIGATION_DAYS[form.category] ?? 30;
    const due = new Date(occurred.getTime() + investigationDays * 86400000);

    const payload: any = {
      ...form,
      occurred_at: occurred.toISOString(),
      reported_at: form.reported_at ? new Date(form.reported_at).toISOString() : null,
      closed_at: form.status === "closed"
        ? (form.closed_at ? new Date(form.closed_at).toISOString() : new Date().toISOString())
        : null,
      investigation_due_at: due.toISOString(),
    };

    const ok = editing ? await update(editing.id, payload) : await create(payload);
    if (ok) setDialogOpen(false);
  };

  const exportCSV = () => {
    const headers = ["Occurred","Category","Severity","Status","Individual","Location","Description","Action Taken","Reported At","Investigation Due","DODD Case #","Closed At"];
    const rows = filtered.map(i => [
      i.occurred_at, i.category, i.severity, i.status,
      i.individual_name ?? "", i.location ?? "",
      i.description ?? "", i.action_taken ?? "",
      i.reported_at ?? "", i.investigation_due_at ?? "",
      i.dodd_case_number ?? "", i.closed_at ?? "",
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `mui-incidents-${new Date().toISOString().slice(0,10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  if (loading) return <AuthLoadingState message="Loading incident log…" />;

  const sevColor = (s: string) => ({
    critical: "bg-red-500/10 text-red-700 border-red-300",
    high: "bg-orange-500/10 text-orange-700 border-orange-300",
    medium: "bg-yellow-500/10 text-yellow-700 border-yellow-300",
    low: "bg-blue-500/10 text-blue-700 border-blue-300",
  }[s] ?? "");

  const statusColor = (s: string) => ({
    open: "bg-red-500/10 text-red-700 border-red-300",
    reported: "bg-amber-500/10 text-amber-700 border-amber-300",
    investigating: "bg-blue-500/10 text-blue-700 border-blue-300",
    closed: "bg-green-500/10 text-green-700 border-green-300",
  }[s] ?? "");

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard icon={FileWarning} label="Total" value={stats.total} color="text-slate-700" />
        <StatCard icon={AlertTriangle} label="Open" value={stats.open} color="text-red-600" />
        <StatCard icon={Clock} label="Investigating" value={stats.investigating} color="text-blue-600" />
        <StatCard icon={AlertTriangle} label="Overdue" value={stats.overdue} color="text-orange-600" />
        <StatCard icon={CheckCircle2} label="Closed" value={stats.closed} color="text-green-600" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Input placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} className="w-44" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={exportCSV} disabled={!filtered.length}>
          <Download className="w-4 h-4 mr-1" /> Export CSV
        </Button>
        <div className="flex-1" />
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Log Incident</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Incident" : "Log MUI Incident"}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category *</Label>
                <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Severity</Label>
                <Select value={form.severity} onValueChange={v => setForm({ ...form, severity: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SEVERITIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Occurred At *</Label>
                <Input type="datetime-local" value={form.occurred_at} onChange={e => setForm({ ...form, occurred_at: e.target.value })} />
              </div>
              <div>
                <Label>Individual</Label>
                <Input value={form.individual_name ?? ""} onChange={e => setForm({ ...form, individual_name: e.target.value })} />
              </div>
              <div>
                <Label>Location</Label>
                <Input value={form.location ?? ""} onChange={e => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Description</Label>
                <Textarea rows={3} value={form.description ?? ""} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Action Taken</Label>
                <Textarea rows={3} value={form.action_taken ?? ""} onChange={e => setForm({ ...form, action_taken: e.target.value })} />
              </div>
              <div>
                <Label>Reported At (DODD/Board)</Label>
                <Input type="datetime-local" value={form.reported_at ?? ""} onChange={e => setForm({ ...form, reported_at: e.target.value })} />
              </div>
              <div>
                <Label>DODD Case #</Label>
                <Input value={form.dodd_case_number ?? ""} onChange={e => setForm({ ...form, dodd_case_number: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Investigator Notes</Label>
                <Textarea rows={3} value={form.investigator_notes ?? ""} onChange={e => setForm({ ...form, investigator_notes: e.target.value })} />
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <Switch checked={!!form.reported_to_board} onCheckedChange={v => setForm({ ...form, reported_to_board: v })} />
                <Label>Reported to County Board</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit}>{editing ? "Save Changes" : "Log Incident"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="p-3">Occurred</th>
                <th className="p-3">Category</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Status</th>
                <th className="p-3">Individual</th>
                <th className="p-3">Investigation Due</th>
                <th className="p-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">
                  No incidents. Click "Log Incident" to start.
                </td></tr>
              )}
              {filtered.map(i => {
                const due = i.investigation_due_at ? new Date(i.investigation_due_at) : null;
                const overdue = due && i.status !== "closed" && due.getTime() < Date.now();
                return (
                  <tr key={i.id} className="border-t hover:bg-muted/30">
                    <td className="p-3">{format(new Date(i.occurred_at), "MMM d, yyyy h:mm a")}</td>
                    <td className="p-3 font-medium">{i.category}</td>
                    <td className="p-3"><Badge variant="outline" className={sevColor(i.severity)}>{i.severity}</Badge></td>
                    <td className="p-3"><Badge variant="outline" className={statusColor(i.status)}>{i.status}</Badge></td>
                    <td className="p-3">{i.individual_name ?? "—"}</td>
                    <td className="p-3">
                      {due ? (
                        <span className={overdue ? "text-red-600 font-semibold" : ""}>
                          {format(due, "MMM d")} {overdue ? "(overdue)" : `(${formatDistanceToNow(due)})`}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="p-3 text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(i)}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => confirm("Delete?") && remove(i.id)}>
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <Card>
      <CardContent className="p-3 flex items-center gap-3">
        <Icon className={`w-5 h-5 ${color}`} />
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-xl font-bold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}
