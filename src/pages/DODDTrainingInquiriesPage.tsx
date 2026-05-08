import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Loader2, Download, ArrowLeft, RefreshCw, Search, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type Lead = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  agency_name: string | null;
  job_title: string | null;
  description: string | null;
  concern: string | null;
  budget: string | null;
  created_at: string;
};

type Inquiry = {
  id: string;
  lead_id: string;
  status: string;
  internal_notes: string | null;
  follow_up_at: string | null;
  last_contacted_at: string | null;
  updated_at: string;
};

type Row = Lead & { inquiry?: Inquiry };

const STATUSES = [
  { value: "new", label: "New", color: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  { value: "contacted", label: "Contacted", color: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300" },
  { value: "qualified", label: "Qualified", color: "bg-violet-500/15 text-violet-700 dark:text-violet-300" },
  { value: "proposal_sent", label: "Proposal Sent", color: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { value: "scheduled", label: "Scheduled", color: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300" },
  { value: "training_in_progress", label: "Training In Progress", color: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300" },
  { value: "completed", label: "Completed", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  { value: "on_hold", label: "On Hold", color: "bg-slate-500/15 text-slate-700 dark:text-slate-300" },
  { value: "not_a_fit", label: "Not a Fit", color: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
  { value: "closed", label: "Closed", color: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300" },
] as const;

function statusMeta(s: string) {
  return STATUSES.find((x) => x.value === s) ?? STATUSES[0];
}

function parseDescription(desc: string | null): Record<string, string> {
  if (!desc) return {};
  const out: Record<string, string> = {};
  for (const line of desc.split("\n")) {
    const idx = line.indexOf(":");
    if (idx > 0) out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return out;
}

export default function DODDTrainingInquiriesPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Row | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");

  async function load() {
    setLoading(true);
    try {
      // Filter leads to DODD training inquiries via description marker
      const { data: leads, error } = await supabase
        .from("leads")
        .select("*")
        .or(
          "description.ilike.%DODD%,description.ilike.%dodd_training%,description.ilike.%Service interest%"
        )
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;

      const ddoLeads = (leads ?? []).filter((l: any) =>
        (l.description ?? "").toLowerCase().includes("dodd") ||
        (l.description ?? "").toLowerCase().includes("service interest")
      );

      const ids = ddoLeads.map((l: any) => l.id);
      let inquiries: Inquiry[] = [];
      if (ids.length) {
        const { data: inqs, error: inqErr } = await supabase
          .from("dodd_training_inquiries")
          .select("*")
          .in("lead_id", ids);
        if (inqErr) throw inqErr;
        inquiries = (inqs ?? []) as Inquiry[];
      }
      const byLead = new Map(inquiries.map((i) => [i.lead_id, i]));
      setRows(
        ddoLeads.map((l: any) => ({ ...(l as Lead), inquiry: byLead.get(l.id) }))
      );
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const status = r.inquiry?.status ?? "new";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        r.first_name,
        r.last_name,
        r.email,
        r.agency_name,
        r.phone,
        r.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, search, statusFilter]);

  async function setStatus(row: Row, newStatus: string) {
    setSavingStatus(true);
    try {
      const { data, error } = await supabase
        .from("dodd_training_inquiries")
        .upsert(
          {
            lead_id: row.id,
            status: newStatus,
            internal_notes: row.inquiry?.internal_notes ?? null,
            last_contacted_at:
              newStatus === "contacted" ? new Date().toISOString() : row.inquiry?.last_contacted_at ?? null,
          },
          { onConflict: "lead_id" }
        )
        .select()
        .single();
      if (error) throw error;
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, inquiry: data as Inquiry } : r))
      );
      if (selected?.id === row.id) {
        setSelected({ ...row, inquiry: data as Inquiry });
      }
      toast.success("Status updated");
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Failed to update status");
    } finally {
      setSavingStatus(false);
    }
  }

  async function saveNotes() {
    if (!selected) return;
    try {
      const { data, error } = await supabase
        .from("dodd_training_inquiries")
        .upsert(
          {
            lead_id: selected.id,
            status: selected.inquiry?.status ?? "new",
            internal_notes: notesDraft,
          },
          { onConflict: "lead_id" }
        )
        .select()
        .single();
      if (error) throw error;
      const updated = { ...selected, inquiry: data as Inquiry };
      setSelected(updated);
      setRows((prev) => prev.map((r) => (r.id === selected.id ? updated : r)));
      toast.success("Notes saved");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to save notes");
    }
  }

  function exportCsv() {
    const headers = [
      "Submitted",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Agency",
      "Job Title",
      "Status",
      "Last Contacted",
      "Internal Notes",
      "Description",
    ];
    const escape = (v: any) => {
      const s = v == null ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [headers.join(",")];
    for (const r of filtered) {
      lines.push(
        [
          r.created_at,
          r.first_name,
          r.last_name,
          r.email,
          r.phone,
          r.agency_name,
          r.job_title,
          r.inquiry?.status ?? "new",
          r.inquiry?.last_contacted_at ?? "",
          r.inquiry?.internal_notes ?? "",
          (r.description ?? "").replace(/\n/g, " | "),
        ]
          .map(escape)
          .join(",")
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dodd-training-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} inquiries`);
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length };
    for (const s of STATUSES) c[s.value] = 0;
    for (const r of rows) c[r.inquiry?.status ?? "new"] = (c[r.inquiry?.status ?? "new"] ?? 0) + 1;
    return c;
  }, [rows]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <Link
            to="/admin"
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to admin
          </Link>
          <h1 className="text-3xl font-bold">DODD Training Inquiries</h1>
          <p className="text-muted-foreground text-sm">
            Inquiries submitted from /dodd-compliance-training. Track status, follow-ups, and
            export for CRM.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="h-4 w-4 mr-1" /> Refresh
          </Button>
          <Button size="sm" onClick={exportCsv} disabled={!filtered.length}>
            <Download className="h-4 w-4 mr-1" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mb-4">
        <button
          onClick={() => setStatusFilter("all")}
          className={`p-3 rounded-lg border text-left transition ${
            statusFilter === "all" ? "border-primary bg-primary/5" : "border-border"
          }`}
        >
          <div className="text-2xl font-bold">{counts.all}</div>
          <div className="text-xs text-muted-foreground">All</div>
        </button>
        {STATUSES.slice(0, 5).map((s) => (
          <button
            key={s.value}
            onClick={() => setStatusFilter(s.value)}
            className={`p-3 rounded-lg border text-left transition ${
              statusFilter === s.value ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <div className="text-2xl font-bold">{counts[s.value] ?? 0}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <CardTitle className="text-base">Inquiries</CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-8 w-64"
                  placeholder="Search name, agency, email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 flex items-center justify-center text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading inquiries...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm">
              No inquiries match the current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium">Submitted</th>
                    <th className="text-left px-4 py-2 font-medium">Name</th>
                    <th className="text-left px-4 py-2 font-medium">Agency</th>
                    <th className="text-left px-4 py-2 font-medium">Contact</th>
                    <th className="text-left px-4 py-2 font-medium">Status</th>
                    <th className="text-left px-4 py-2 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const status = r.inquiry?.status ?? "new";
                    const meta = statusMeta(status);
                    return (
                      <tr key={r.id} className="border-t hover:bg-muted/30">
                        <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">
                          {format(new Date(r.created_at), "MMM d, yyyy")}
                        </td>
                        <td className="px-4 py-2">
                          {[r.first_name, r.last_name].filter(Boolean).join(" ") || "—"}
                        </td>
                        <td className="px-4 py-2">{r.agency_name || "—"}</td>
                        <td className="px-4 py-2 text-xs">
                          {r.email && (
                            <div className="flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {r.email}
                            </div>
                          )}
                          {r.phone && (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Phone className="h-3 w-3" /> {r.phone}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-2">
                          <Badge variant="outline" className={meta.color}>
                            {meta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-2 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected(r);
                              setNotesDraft(r.inquiry?.internal_notes ?? "");
                            }}
                          >
                            View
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

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>
                  {[selected.first_name, selected.last_name].filter(Boolean).join(" ") ||
                    "Inquiry"}
                </SheetTitle>
                <SheetDescription>
                  {selected.agency_name ?? "Agency not provided"} · Submitted{" "}
                  {format(new Date(selected.created_at), "PPp")}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-muted-foreground text-xs">Email</div>
                    <div>{selected.email ?? "—"}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Phone</div>
                    <div>{selected.phone ?? "—"}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Job title</div>
                    <div>{selected.job_title ?? "—"}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Budget</div>
                    <div>{selected.budget ?? "—"}</div>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">Status</div>
                  <Select
                    value={selected.inquiry?.status ?? "new"}
                    onValueChange={(v) => setStatus(selected, v)}
                    disabled={savingStatus}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">Submission detail</div>
                  <div className="rounded-md border p-3 bg-muted/20 text-sm space-y-1">
                    {Object.entries(parseDescription(selected.description)).map(([k, v]) => (
                      <div key={k} className="flex gap-2">
                        <span className="text-muted-foreground min-w-[140px]">{k}:</span>
                        <span className="flex-1">{v}</span>
                      </div>
                    ))}
                    {!selected.description && (
                      <div className="text-muted-foreground">No additional detail.</div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">Internal notes</div>
                  <Textarea
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    rows={6}
                    placeholder="Outreach notes, blockers, next steps..."
                  />
                  <div className="flex justify-end mt-2">
                    <Button size="sm" onClick={saveNotes}>
                      Save notes
                    </Button>
                  </div>
                </div>

                {selected.inquiry?.last_contacted_at && (
                  <div className="text-xs text-muted-foreground">
                    Last contacted{" "}
                    {format(new Date(selected.inquiry.last_contacted_at), "PPp")}
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
