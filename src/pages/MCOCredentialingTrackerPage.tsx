import { useState, useMemo, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldCheck, ExternalLink, AlertTriangle, Clock, CheckCircle2, Calendar as CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { format, differenceInDays, parseISO } from "date-fns";

type Status = "not_started" | "in_progress" | "submitted" | "approved" | "denied";

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

interface MCO {
  id: string;
  name: string;
  shortName: string;
  url: string;
  typicalDays: number; // typical credentialing turnaround
  payerId?: string;
}

interface MCOState {
  status: Status;
  applicationDate?: string; // ISO
  followUpDate?: string;    // ISO — deadline reminder
  notes: string;
  checklist: ChecklistItem[];
}

const MCOS: MCO[] = [
  { id: "caresource", name: "CareSource", shortName: "CareSource", url: "https://www.caresource.com/providers/ohio/contact/join-our-network/", typicalDays: 75, payerId: "31114" },
  { id: "buckeye", name: "Buckeye Health Plan", shortName: "Buckeye", url: "https://www.buckeyehealthplan.com/providers/become-a-provider.html", typicalDays: 90, payerId: "68069" },
  { id: "molina", name: "Molina Healthcare of Ohio", shortName: "Molina", url: "https://www.molinahealthcare.com/providers/oh/medicaid/forms/contracting.aspx", typicalDays: 105, payerId: "20149" },
  { id: "uhc", name: "UnitedHealthcare Community Plan", shortName: "UHC", url: "https://www.uhcprovider.com/en/resource-library/join-our-network.html", typicalDays: 75, payerId: "87726" },
  { id: "amerihealth", name: "AmeriHealth Caritas Ohio", shortName: "AmeriHealth", url: "https://www.amerihealthcaritasoh.com/provider/resources/join-our-network.aspx", typicalDays: 105, payerId: "35374" },
  { id: "anthem", name: "Anthem BCBS Medicaid", shortName: "Anthem", url: "https://providers.anthem.com/ohio-provider/join-our-network", typicalDays: 90, payerId: "0026-4" },
  { id: "aetna", name: "Aetna Better Health (OhioRISE)", shortName: "Aetna", url: "https://www.aetnabetterhealth.com/ohio/providers/join.html", typicalDays: 75, payerId: "128OH" },
];

const DEFAULT_CHECKLIST: Omit<ChecklistItem, "done">[] = [
  { id: "caqh", label: "CAQH ProView profile complete & re-attested" },
  { id: "w9", label: "W-9 submitted" },
  { id: "license", label: "APRN-CNP license + CTP copies attached" },
  { id: "dea", label: "DEA registration submitted (if applicable)" },
  { id: "malpractice", label: "Malpractice insurance certificate ($1M/$3M)" },
  { id: "medicaid_id", label: "Ohio Medicaid Provider ID (PNM) on file" },
  { id: "disclosure", label: "Disclosure of Ownership form signed" },
  { id: "contract_signed", label: "Provider contract signed & countersigned" },
  { id: "rate_negotiated", label: "Reimbursement rate negotiated (target 110%+ FFS)" },
  { id: "payer_id", label: "Payer ID added to clearinghouse" },
  { id: "test_claim", label: "Test claim submitted & accepted" },
];

const STORAGE_KEY = "focusos:mco-credentialing-tracker";

const STATUS_META: Record<Status, { label: string; color: string; icon: typeof Clock }> = {
  not_started: { label: "Not Started", color: "bg-slate-200 text-slate-800", icon: Clock },
  in_progress: { label: "In Progress", color: "bg-amber-200 text-amber-900", icon: Clock },
  submitted: { label: "Submitted", color: "bg-sky-200 text-sky-900", icon: Clock },
  approved: { label: "Approved", color: "bg-emerald-200 text-emerald-900", icon: CheckCircle2 },
  denied: { label: "Denied", color: "bg-rose-200 text-rose-900", icon: AlertTriangle },
};

function emptyState(): MCOState {
  return {
    status: "not_started",
    notes: "",
    checklist: DEFAULT_CHECKLIST.map((i) => ({ ...i, done: false })),
  };
}

function loadAll(): Record<string, MCOState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return Object.fromEntries(MCOS.map((m) => [m.id, emptyState()]));
}

export default function MCOCredentialingTrackerPage() {
  const [data, setData] = useState<Record<string, MCOState>>(loadAll);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const update = (mcoId: string, patch: Partial<MCOState>) => {
    setData((prev) => ({ ...prev, [mcoId]: { ...prev[mcoId], ...patch } }));
  };

  const toggleItem = (mcoId: string, itemId: string) => {
    setData((prev) => ({
      ...prev,
      [mcoId]: {
        ...prev[mcoId],
        checklist: prev[mcoId].checklist.map((c) =>
          c.id === itemId ? { ...c, done: !c.done } : c
        ),
      },
    }));
  };

  const resetAll = () => {
    if (confirm("Reset all MCO tracker data? This cannot be undone.")) {
      setData(Object.fromEntries(MCOS.map((m) => [m.id, emptyState()])));
      toast.success("Tracker reset");
    }
  };

  // Aggregate stats
  const stats = useMemo(() => {
    let approved = 0, inProgress = 0, notStarted = 0, denied = 0;
    let upcomingDeadlines: { mco: MCO; days: number; date: string }[] = [];

    MCOS.forEach((m) => {
      const s = data[m.id] ?? emptyState();
      if (s.status === "approved") approved++;
      else if (s.status === "denied") denied++;
      else if (s.status === "not_started") notStarted++;
      else inProgress++;

      if (s.followUpDate) {
        const days = differenceInDays(parseISO(s.followUpDate), new Date());
        if (days <= 14 && s.status !== "approved" && s.status !== "denied") {
          upcomingDeadlines.push({ mco: m, days, date: s.followUpDate });
        }
      }
    });

    upcomingDeadlines.sort((a, b) => a.days - b.days);
    return { approved, inProgress, notStarted, denied, upcomingDeadlines };
  }, [data]);

  const overallProgress = Math.round((stats.approved / MCOS.length) * 100);

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl space-y-6">
      <Helmet>
        <title>MCO Credentialing Tracker | FocusOS</title>
        <meta name="description" content="Track NP credentialing across all 7 Ohio Medicaid MCOs with checklists, status, and deadline reminders." />
      </Helmet>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30">
            <ShieldCheck className="h-8 w-8 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">MCO Credentialing Tracker</h1>
            <p className="text-foreground/80 mt-1">
              Track all 7 Ohio Medicaid MCO applications, checklists, and follow-up deadlines.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={resetAll}>Reset All</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <p className="text-xs text-emerald-900/70 font-medium">Approved</p>
            <p className="text-2xl font-bold text-emerald-900">{stats.approved}<span className="text-sm font-normal">/{MCOS.length}</span></p>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <p className="text-xs text-amber-900/70 font-medium">In Progress</p>
            <p className="text-2xl font-bold text-amber-900">{stats.inProgress}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="p-4">
            <p className="text-xs text-slate-700 font-medium">Not Started</p>
            <p className="text-2xl font-bold text-slate-900">{stats.notStarted}</p>
          </CardContent>
        </Card>
        <Card className="bg-rose-50 border-rose-200">
          <CardContent className="p-4">
            <p className="text-xs text-rose-900/70 font-medium">Denied</p>
            <p className="text-2xl font-bold text-rose-900">{stats.denied}</p>
          </CardContent>
        </Card>
        <Card className="bg-indigo-50 border-indigo-200">
          <CardContent className="p-4">
            <p className="text-xs text-indigo-900/70 font-medium">Network Coverage</p>
            <p className="text-2xl font-bold text-indigo-900">{overallProgress}%</p>
            <Progress value={overallProgress} className="mt-1 h-1.5" />
          </CardContent>
        </Card>
      </div>

      {/* Deadline Reminders */}
      {stats.upcomingDeadlines.length > 0 && (
        <Card variant="feature" className="border-amber-500/40">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Upcoming Follow-Up Deadlines (next 14 days)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.upcomingDeadlines.map(({ mco, days, date }) => (
              <div key={mco.id} className="flex items-center justify-between p-2 rounded border bg-background">
                <div>
                  <p className="font-medium text-sm">{mco.name}</p>
                  <p className="text-xs text-muted-foreground">Follow up by {format(parseISO(date), "PPP")}</p>
                </div>
                <Badge className={days < 0 ? "bg-rose-500 text-white" : days <= 3 ? "bg-amber-500 text-white" : "bg-sky-500 text-white"}>
                  {days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? "Today" : `${days}d left`}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* MCO Cards */}
      <div className="space-y-4">
        {MCOS.map((mco) => {
          const s = data[mco.id] ?? emptyState();
          const completed = s.checklist.filter((c) => c.done).length;
          const pct = Math.round((completed / s.checklist.length) * 100);
          const StatusIcon = STATUS_META[s.status].icon;

          return (
            <Card key={mco.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {mco.name}
                      <a href={mco.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </CardTitle>
                    <CardDescription>
                      Typical turnaround: {mco.typicalDays} days {mco.payerId && `· Payer ID: ${mco.payerId}`}
                    </CardDescription>
                  </div>
                  <Badge className={STATUS_META[s.status].color}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {STATUS_META[s.status].label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Controls */}
                <div className="grid md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Status</label>
                    <Select value={s.status} onValueChange={(v: Status) => update(mco.id, { status: v })}>
                      <SelectTrigger className="h-9 mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(STATUS_META).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <CalendarIcon className="h-3 w-3" /> Application Date
                    </label>
                    <Input
                      type="date"
                      value={s.applicationDate ?? ""}
                      onChange={(e) => {
                        const appDate = e.target.value;
                        const patch: Partial<MCOState> = { applicationDate: appDate };
                        if (appDate && !s.followUpDate) {
                          const followUp = new Date(appDate);
                          followUp.setDate(followUp.getDate() + mco.typicalDays);
                          patch.followUpDate = followUp.toISOString().slice(0, 10);
                        }
                        update(mco.id, patch);
                      }}
                      className="h-9 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <CalendarIcon className="h-3 w-3" /> Follow-Up Deadline
                    </label>
                    <Input
                      type="date"
                      value={s.followUpDate ?? ""}
                      onChange={(e) => update(mco.id, { followUpDate: e.target.value })}
                      className="h-9 mt-1"
                    />
                  </div>
                </div>

                {/* Checklist */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium">Checklist ({completed}/{s.checklist.length})</p>
                    <span className="text-xs text-muted-foreground">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-1.5 mb-3" />
                  <div className="grid md:grid-cols-2 gap-2">
                    {s.checklist.map((item) => (
                      <label key={item.id} className="flex items-center gap-2 p-2 rounded border hover:bg-muted/30 cursor-pointer">
                        <Checkbox checked={item.done} onCheckedChange={() => toggleItem(mco.id, item.id)} />
                        <span className={`text-sm ${item.done ? "line-through text-muted-foreground" : ""}`}>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Notes</label>
                  <Input
                    value={s.notes}
                    onChange={(e) => update(mco.id, { notes: e.target.value })}
                    placeholder="Rep contact, contract notes, etc."
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Data is saved locally to your device. For team-shared tracking, request the Cloud sync upgrade.
      </p>
    </div>
  );
}
