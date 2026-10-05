import { useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, Download, AlertTriangle, CheckCircle2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { OHIO_COUNTIES } from "@/constants/ohioCounties";

const ALL_COLUMNS = [
  "IndividualName",
  "MedicaidID",
  "ServiceCode",
  "Modifier",
  "ServiceDateStart",
  "ServiceDateEnd",
  "Units",
  "UnitRate",
  "BilledAmount",
  "AuthorizationNumber",
  "ClaimNumber",
  "Status",
] as const;
type Col = (typeof ALL_COLUMNS)[number];

interface ClaimRow {
  id: string;
  client_id: string | null;
  service_code: string;
  service_date_start: string;
  service_date_end: string;
  units: number;
  unit_rate: number;
  billed_amount: number;
  authorization_number: string | null;
  claim_number: string | null;
  status: string | null;
  prior_auth_required: boolean | null;
}
interface Client { id: string; first_name: string; last_name: string; medicaid_id: string | null }
interface Issue { claimId: string; who: string; message: string }

const csvEscape = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function download(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function CountyBoardExportPage() {
  const { user } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = today.slice(0, 8) + "01";
  const [county, setCounty] = useState("Franklin");
  const [start, setStart] = useState(monthStart);
  const [end, setEnd] = useState(today);
  const [clientFilter, setClientFilter] = useState("all");
  const [columns, setColumns] = useState<Col[]>([...ALL_COLUMNS]);
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    const { data } = await supabase
      .from("county_board_exports")
      .select("id, county_board, period_start, period_end, row_count, issue_count, created_at, csv_content")
      .order("created_at", { ascending: false })
      .limit(20);
    setHistory(data ?? []);
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const [{ data: c }, { data: cl }] = await Promise.all([
        supabase.from("evv_clients").select("id, first_name, last_name, medicaid_id").eq("user_id", user.id),
        supabase
          .from("billing_claims")
          .select("id, client_id, service_code, service_date_start, service_date_end, units, unit_rate, billed_amount, authorization_number, claim_number, status, prior_auth_required")
          .eq("user_id", user.id)
          .gte("service_date_start", start)
          .lte("service_date_start", end)
          .order("service_date_start"),
      ]);
      setClients((c as Client[]) ?? []);
      setClaims((cl as ClaimRow[]) ?? []);
      setLoading(false);
    })();
  }, [user, start, end]);

  useEffect(() => { if (user) loadHistory(); }, [user]);

  // Load saved column format for this county
  useEffect(() => {
    if (!user) return;
    supabase
      .from("county_board_export_formats")
      .select("columns")
      .eq("county_board", county)
      .maybeSingle()
      .then(({ data }) => setColumns((data?.columns as Col[]) ?? [...ALL_COLUMNS]));
  }, [user, county]);

  const clientMap = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients]);
  const rows = useMemo(
    () => claims.filter((r) => clientFilter === "all" || r.client_id === clientFilter),
    [claims, clientFilter],
  );

  const issues = useMemo<Issue[]>(() => {
    const out: Issue[] = [];
    const seen = new Map<string, string>();
    for (const r of rows) {
      const c = r.client_id ? clientMap.get(r.client_id) : undefined;
      const who = c ? `${c.first_name} ${c.last_name} (${r.service_date_start})` : `Claim ${r.service_date_start}`;
      if (!c) out.push({ claimId: r.id, who, message: "Claim is not linked to an individual." });
      else if (!c.medicaid_id) out.push({ claimId: r.id, who, message: "Individual is missing a Medicaid ID." });
      if (!r.service_code?.trim()) out.push({ claimId: r.id, who, message: "Missing service code." });
      if (!r.units || r.units <= 0) out.push({ claimId: r.id, who, message: "Units must be greater than zero." });
      if ((r.prior_auth_required ?? true) && !r.authorization_number)
        out.push({ claimId: r.id, who, message: "No authorization number — county board will reject units without one." });
      const key = `${r.client_id}|${r.service_code}|${r.service_date_start}`;
      if (seen.has(key)) out.push({ claimId: r.id, who, message: "Duplicate/overlapping service on the same date and code." });
      else seen.set(key, r.id);
    }
    return out;
  }, [rows, clientMap]);

  const buildCsv = () => {
    const val = (r: ClaimRow, col: Col) => {
      const c = r.client_id ? clientMap.get(r.client_id) : undefined;
      const [code, mod] = (r.service_code || "").split(/[-\s:]/);
      switch (col) {
        case "IndividualName": return c ? `${c.last_name}, ${c.first_name}` : "";
        case "MedicaidID": return c?.medicaid_id ?? "";
        case "ServiceCode": return code ?? "";
        case "Modifier": return mod ?? "";
        case "ServiceDateStart": return r.service_date_start;
        case "ServiceDateEnd": return r.service_date_end;
        case "Units": return r.units;
        case "UnitRate": return r.unit_rate;
        case "BilledAmount": return r.billed_amount;
        case "AuthorizationNumber": return r.authorization_number ?? "";
        case "ClaimNumber": return r.claim_number ?? "";
        case "Status": return r.status ?? "";
      }
    };
    return [columns.join(","), ...rows.map((r) => columns.map((col) => csvEscape(val(r, col))).join(","))].join("\r\n") + "\r\n";
  };

  const handleExport = async () => {
    if (!user) return;
    if (!rows.length) return toast.error("No claims in this date range.");
    const csv = buildCsv();
    download(`${county.toLowerCase()}-county-board-${start}_to_${end}.csv`, csv);
    const { error } = await supabase.from("county_board_exports").insert({
      user_id: user.id, county_board: county, period_start: start, period_end: end,
      row_count: rows.length, issue_count: issues.length, csv_content: csv,
    });
    if (error) toast.error("Downloaded, but couldn't save to history.");
    else toast.success(`Exported ${rows.length} rows${issues.length ? ` with ${issues.length} issues to review` : ""}.`);
    loadHistory();
  };

  const saveFormat = async () => {
    if (!user) return;
    const { error } = await supabase
      .from("county_board_export_formats")
      .upsert({ user_id: user.id, county_board: county, columns, updated_at: new Date().toISOString() }, { onConflict: "user_id,county_board" });
    error ? toast.error("Couldn't save format.") : toast.success(`Saved column format for ${county} County.`);
  };

  const toggleCol = (c: Col) =>
    setColumns((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  return (
    <div className="container mx-auto px-4 py-6 space-y-6 max-w-6xl">
      <PageHeader
        title="County Board Export"
        subtitle="Build Gatekeeper-ready utilization files from your claims, with a pre-check that catches rejections before you upload."
        icon={FileSpreadsheet}
        phase="sustain"
      />

      <Card>
        <CardHeader><CardTitle className="text-lg">1. Choose what to export</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label>County board</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground" value={county} onChange={(e) => setCounty(e.target.value)}>
              {OHIO_COUNTIES.map((c: any) => {
                const name = typeof c === "string" ? c : c.name;
                return <option key={name} value={name}>{name}</option>;
              })}
            </select>
          </div>
          <div className="space-y-1"><Label>From</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div className="space-y-1"><Label>To</Label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
          <div className="space-y-1">
            <Label>Individual</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground" value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
              <option value="all">All individuals</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.last_name}, {c.first_name}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-lg">2. Column layout</CardTitle>
            <CardDescription>Match the order your county board asks for. Saved per county.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={saveFormat}><Save className="h-4 w-4 mr-1" />Save format</Button>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {ALL_COLUMNS.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm text-foreground">
              <Checkbox checked={columns.includes(c)} onCheckedChange={() => toggleCol(c)} />{c}
            </label>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-lg">3. Pre-check & export</CardTitle>
            <CardDescription>{loading ? "" : `${rows.length} claims in range`}</CardDescription>
          </div>
          <Button onClick={handleExport} disabled={loading || !rows.length}><Download className="h-4 w-4 mr-1" />Download CSV</Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <InlineLoadingState message="Checking claims…" />
          ) : issues.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {rows.length ? "No problems found — ready to upload." : "No claims found for this period."}
            </div>
          ) : (
            <ul className="space-y-2">
              {issues.map((i, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-foreground">
                  <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive shrink-0" />
                  <span><strong>{i.who}:</strong> {i.message}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Export history</CardTitle></CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No exports yet.</p>
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <div key={h.id} className="flex items-center justify-between gap-2 flex-wrap border-b border-border pb-2 text-sm text-foreground">
                  <span>{h.county_board} · {h.period_start} → {h.period_end} · {h.row_count} rows</span>
                  <div className="flex items-center gap-2">
                    {h.issue_count > 0 && <Badge variant="destructive">{h.issue_count} issues</Badge>}
                    <Button size="sm" variant="ghost" onClick={() => download(`${h.county_board.toLowerCase()}-county-board-${h.period_start}_to_${h.period_end}.csv`, h.csv_content)}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
