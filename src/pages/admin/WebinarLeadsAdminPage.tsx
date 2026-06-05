import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";
import { Loader2, Download, Users, BarChart3, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AdminOnly } from "@/components/AdminOnly";
import { supabase } from "@/integrations/supabase/client";
import {
  LEAD_STAGES, PROVIDER_TYPES, BIGGEST_CONCERNS,
} from "@/config/pauseWebinar";

interface Lead {
  id: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  provider_type: string;
  current_status: string;
  county: string | null;
  currently_certified: boolean;
  planned_to_apply: boolean;
  biggest_concern: string | null;
  wants_readiness_call: boolean;
  lead_stage: string;
  attended: boolean;
  admin_notes: string | null;
  follow_up_status: string | null;
  appointment_at: string | null;
  appointment_topic: string | null;
  appointment_notes: string | null;
  appointment_status: string | null;
}

function exportCSV(rows: Lead[]) {
  const headers = [
    "Created", "First", "Last", "Email", "Phone", "Provider Type",
    "Current Status", "County", "Certified", "Planned", "Concern",
    "Wants Call", "Appointment At", "Appointment Topic", "Appointment Status",
    "Appointment Notes", "Stage", "Attended", "Follow-up", "Notes",
  ];
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    headers.join(","),
    ...rows.map((r) => [
      r.created_at, r.first_name, r.last_name, r.email, r.phone,
      r.provider_type, r.current_status, r.county,
      r.currently_certified, r.planned_to_apply, r.biggest_concern,
      r.wants_readiness_call, r.appointment_at, r.appointment_topic,
      r.appointment_status, r.appointment_notes,
      r.lead_stage, r.attended,
      r.follow_up_status, r.admin_notes,
    ].map(escape).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `webinar-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminInner() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [callFilter, setCallFilter] = useState<string>("all");

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("pause_webinar_registrations")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setLeads((data as Lead[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (search) {
        const s = search.toLowerCase();
        if (![l.first_name, l.last_name, l.email, l.county].some((v) => v?.toLowerCase().includes(s))) return false;
      }
      if (providerFilter !== "all" && l.provider_type !== providerFilter) return false;
      if (stageFilter !== "all" && l.lead_stage !== stageFilter) return false;
      if (callFilter === "yes" && !l.wants_readiness_call) return false;
      if (callFilter === "no" && l.wants_readiness_call) return false;
      return true;
    });
  }, [leads, search, providerFilter, stageFilter, callFilter]);

  const stats = useMemo(() => {
    const total = leads.length;
    const calls = leads.filter((l) => l.wants_readiness_call).length;
    const certified = leads.filter((l) => l.currently_certified).length;
    const byStage: Record<string, number> = {};
    LEAD_STAGES.forEach((s) => (byStage[s.value] = 0));
    leads.forEach((l) => { byStage[l.lead_stage] = (byStage[l.lead_stage] ?? 0) + 1; });
    const byProvider: Record<string, number> = {};
    leads.forEach((l) => { byProvider[l.provider_type] = (byProvider[l.provider_type] ?? 0) + 1; });
    const byConcern: Record<string, number> = {};
    leads.forEach((l) => { if (l.biggest_concern) byConcern[l.biggest_concern] = (byConcern[l.biggest_concern] ?? 0) + 1; });
    return { total, calls, certified, byStage, byProvider, byConcern };
  }, [leads]);

  const updateLead = async (id: string, patch: Partial<Lead>) => {
    setLeads((arr) => arr.map((l) => l.id === id ? { ...l, ...patch } : l));
    const { error } = await supabase
      .from("pause_webinar_registrations")
      .update(patch)
      .eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Helmet><title>Webinar Leads · Admin | FocusOS</title><meta name="robots" content="noindex" /></Helmet>

      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">DODD Pause Webinar Leads</h1>
            <p className="text-muted-foreground">Manage registrations, stages, and follow-up.</p>
          </div>
        </div>
        <Button onClick={() => exportCSV(filtered)} variant="outline">
          <Download className="h-4 w-4 mr-2" /> Export CSV ({filtered.length})
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Total registrations</div>
          <div className="text-3xl font-bold">{stats.total}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Wants readiness call</div>
          <div className="text-3xl font-bold flex items-center gap-2">{stats.calls}<Phone className="h-5 w-5 text-emerald-600" /></div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Currently certified</div>
          <div className="text-3xl font-bold">{stats.certified}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Converted</div>
          <div className="text-3xl font-bold">{stats.byStage.converted ?? 0}</div>
        </CardContent></Card>
      </div>

      {/* Breakdowns */}
      <div className="grid md:grid-cols-3 gap-3 mb-6">
        <Card><CardContent className="p-4">
          <div className="text-sm font-bold mb-2 flex items-center gap-2"><BarChart3 className="h-4 w-4" /> By provider type</div>
          <ul className="text-sm space-y-1">
            {PROVIDER_TYPES.map((p) => (
              <li key={p} className="flex justify-between"><span className="text-muted-foreground">{p}</span><span className="font-semibold">{stats.byProvider[p] ?? 0}</span></li>
            ))}
          </ul>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-sm font-bold mb-2">By stage</div>
          <ul className="text-sm space-y-1">
            {LEAD_STAGES.map((s) => (
              <li key={s.value} className="flex justify-between"><span className="text-muted-foreground">{s.label}</span><span className="font-semibold">{stats.byStage[s.value] ?? 0}</span></li>
            ))}
          </ul>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-sm font-bold mb-2">Biggest concerns</div>
          <ul className="text-sm space-y-1">
            {BIGGEST_CONCERNS.map((c) => (
              <li key={c} className="flex justify-between"><span className="text-muted-foreground">{c}</span><span className="font-semibold">{stats.byConcern[c] ?? 0}</span></li>
            ))}
          </ul>
        </CardContent></Card>
      </div>

      {/* Filters */}
      <Card className="mb-4"><CardContent className="p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input placeholder="Search name, email, county…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={providerFilter} onValueChange={setProviderFilter}>
          <SelectTrigger><SelectValue placeholder="Provider type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All provider types</SelectItem>
            {PROVIDER_TYPES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={stageFilter} onValueChange={setStageFilter}>
          <SelectTrigger><SelectValue placeholder="Stage" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stages</SelectItem>
            {LEAD_STAGES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={callFilter} onValueChange={setCallFilter}>
          <SelectTrigger><SelectValue placeholder="Wants call" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="yes">Wants readiness call</SelectItem>
            <SelectItem value="no">No call requested</SelectItem>
          </SelectContent>
        </Select>
      </CardContent></Card>

      {/* Leads list */}
      {loading ? (
        <div className="text-center py-10"><Loader2 className="h-5 w-5 animate-spin inline" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground border-b">
              <tr>
                <th className="p-2">Name</th>
                <th className="p-2">Email / Phone</th>
                <th className="p-2">Provider</th>
                <th className="p-2">Status</th>
                <th className="p-2">County</th>
                <th className="p-2">Appointment</th>
                <th className="p-2">Concern</th>
                <th className="p-2">Stage</th>
                <th className="p-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b align-top">
                  <td className="p-2">
                    <div className="font-medium">{l.first_name} {l.last_name}</div>
                    <div className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleDateString()}</div>
                  </td>
                  <td className="p-2">
                    <div>{l.email}</div>
                    <div className="text-xs text-muted-foreground">{l.phone}</div>
                    {l.wants_readiness_call && <span className="inline-block mt-1 text-xs bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">Wants call</span>}
                  </td>
                  <td className="p-2">{l.provider_type}</td>
                  <td className="p-2 text-xs">{l.current_status}{l.currently_certified ? " ✓" : ""}</td>
                  <td className="p-2 text-xs">{l.county ?? "—"}</td>
                  <td className="p-2 text-xs">
                    {l.appointment_at ? (
                      <div className="space-y-1">
                        <div className="font-semibold text-slate-900">
                          {new Date(l.appointment_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                        </div>
                        {l.appointment_topic && <div className="text-muted-foreground">{l.appointment_topic}</div>}
                        {l.appointment_status && l.appointment_status !== "none" && (
                          <span className="inline-block text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded uppercase tracking-wide">
                            {l.appointment_status}
                          </span>
                        )}
                        {l.appointment_notes && (
                          <div className="text-[11px] text-muted-foreground italic line-clamp-2">{l.appointment_notes}</div>
                        )}
                      </div>
                    ) : "—"}
                  </td>
                  <td className="p-2 text-xs">{l.biggest_concern ?? "—"}</td>
                  <td className="p-2">
                    <Select value={l.lead_stage} onValueChange={(v) => updateLead(l.id, { lead_stage: v })}>
                      <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {LEAD_STAGES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-2 min-w-[200px]">
                    <Textarea
                      className="text-xs h-16"
                      placeholder="Internal notes…"
                      defaultValue={l.admin_notes ?? ""}
                      onBlur={(e) => {
                        const v = e.target.value;
                        if (v !== (l.admin_notes ?? "")) updateLead(l.id, { admin_notes: v });
                      }}
                    />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No leads match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function WebinarLeadsAdminPage() {
  return (
    <AdminOnly
      fallback={
        <div className="max-w-md mx-auto py-20 px-4 text-center">
          <h1 className="text-2xl font-bold mb-2">Admin access required</h1>
          <p className="text-muted-foreground">Sign in with an admin account.</p>
        </div>
      }
    >
      <AdminInner />
    </AdminOnly>
  );
}
