import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import {
  DollarSign, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle2, XCircle, Clock, BarChart3, Volume2, VolumeX,
  FileDown, Target
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { stopSpeaking } from "@/lib/speechUtils";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
  isDemo?: boolean;
  mcoName?: string;
}

interface AppealRecord {
  id: string;
  claimId: string;
  originalAmount: number;
  status: "draft" | "submitted" | "under_review" | "won" | "lost";
  createdAt: string;
}

const CHART_COLORS = ["#22c55e", "#ef4444", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899"];

// Demo data for Revenue Recovery
const DEMO_CLAIMS: Claim[] = [
  { id: "d1", serviceDate: "2026-01-05", submittedDate: "2026-01-10", clientName: "Maria Santos", serviceType: "T2021", amount: 480, units: 8, status: "paid", evvMatched: true, isDemo: true, mcoName: "CareSource" },
  { id: "d2", serviceDate: "2026-01-06", submittedDate: "2026-01-10", clientName: "James Wilson", serviceType: "T1019", amount: 360, units: 6, status: "paid", evvMatched: true, isDemo: true, mcoName: "CareSource" },
  { id: "d3", serviceDate: "2026-01-07", submittedDate: "2026-01-12", clientName: "Sarah Chen", serviceType: "T2021", amount: 540, units: 9, status: "denied", denialReason: "Missing documentation", evvMatched: true, isDemo: true, mcoName: "Molina" },
  { id: "d4", serviceDate: "2026-01-08", submittedDate: "2026-01-12", clientName: "Robert Kim", serviceType: "T1019", amount: 420, units: 7, status: "denied", denialReason: "EVV Mismatch", evvMatched: false, isDemo: true, mcoName: "UHC" },
  { id: "d5", serviceDate: "2026-01-10", submittedDate: "2026-01-15", clientName: "Lisa Brown", serviceType: "T2021", amount: 600, units: 10, status: "paid", evvMatched: true, isDemo: true, mcoName: "CareSource" },
  { id: "d6", serviceDate: "2026-01-12", submittedDate: "2026-01-17", clientName: "David Park", serviceType: "T1019", amount: 300, units: 5, status: "denied", denialReason: "Prior Authorization", evvMatched: true, isDemo: true, mcoName: "Buckeye" },
  { id: "d7", serviceDate: "2026-01-14", submittedDate: "2026-01-19", clientName: "Emma Lee", serviceType: "H2015", amount: 720, units: 12, status: "paid", evvMatched: true, isDemo: true, mcoName: "Molina" },
  { id: "d8", serviceDate: "2026-01-15", submittedDate: "2026-01-20", clientName: "Maria Santos", serviceType: "T2021", amount: 480, units: 8, status: "suspended", evvMatched: true, isDemo: true, mcoName: "CareSource" },
  { id: "d9", serviceDate: "2026-01-18", submittedDate: "2026-01-23", clientName: "James Wilson", serviceType: "T1019", amount: 360, units: 6, status: "paid", evvMatched: true, isDemo: true, mcoName: "UHC" },
  { id: "d10", serviceDate: "2026-01-20", submittedDate: "2026-01-25", clientName: "Sarah Chen", serviceType: "T2021", amount: 540, units: 9, status: "denied", denialReason: "Service not covered", evvMatched: true, isDemo: true, mcoName: "Molina" },
  { id: "d11", serviceDate: "2026-01-22", submittedDate: "2026-01-27", clientName: "Alex Torres", serviceType: "H2015", amount: 660, units: 11, status: "paid", evvMatched: true, isDemo: true, mcoName: "Buckeye" },
  { id: "d12", serviceDate: "2026-01-25", submittedDate: "2026-01-30", clientName: "Robert Kim", serviceType: "T1019", amount: 420, units: 7, status: "denied", denialReason: "Duplicate claim", evvMatched: true, isDemo: true, mcoName: "UHC" },
];

const DEMO_APPEALS: AppealRecord[] = [
  { id: "a1", claimId: "d3", originalAmount: 540, status: "won", createdAt: "2026-01-20" },
  { id: "a2", claimId: "d4", originalAmount: 420, status: "submitted", createdAt: "2026-01-22" },
  { id: "a3", claimId: "d6", originalAmount: 300, status: "lost", createdAt: "2026-01-25" },
  { id: "a4", claimId: "d10", originalAmount: 540, status: "under_review", createdAt: "2026-01-30" },
];

function TTSButton({ text, label }: { text: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const handleToggle = () => {
    if (playing) { stopSpeaking(); setPlaying(false); }
    else {
      stopSpeaking(); setPlaying(true);
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92; u.pitch = 1.02;
      u.onend = () => setPlaying(false);
      u.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(u);
    }
  };
  return (
    <Button variant="ghost" size="sm" onClick={handleToggle} className="gap-1.5 text-xs h-7 px-2">
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {playing ? "Stop" : label}
    </Button>
  );
}

export function RevenueRecoveryDashboard() {
  const { isDemoMode } = useDemo();
  const [storedClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [storedAppeals] = useLocalStorage<AppealRecord[]>("claim-appeals", []);

  const claims = isDemoMode ? DEMO_CLAIMS : storedClaims;
  const appeals = isDemoMode ? DEMO_APPEALS : storedAppeals;

  const metrics = useMemo(() => {
    const totalBilled = claims.reduce((s, c) => s + c.amount, 0);
    const paid = claims.filter(c => c.status === "paid");
    const denied = claims.filter(c => c.status === "denied");
    const suspended = claims.filter(c => c.status === "suspended");
    const pending = claims.filter(c => c.status === "pending");

    const totalPaid = paid.reduce((s, c) => s + c.amount, 0);
    const totalDenied = denied.reduce((s, c) => s + c.amount, 0);
    const totalSuspended = suspended.reduce((s, c) => s + c.amount, 0);
    const totalPending = pending.reduce((s, c) => s + c.amount, 0);

    const recovered = appeals.filter(a => a.status === "won").reduce((s, a) => s + a.originalAmount, 0);
    const writtenOff = appeals.filter(a => a.status === "lost").reduce((s, a) => s + a.originalAmount, 0);
    const inAppeal = appeals.filter(a => ["submitted", "under_review"].includes(a.status)).reduce((s, a) => s + a.originalAmount, 0);
    const atRisk = totalDenied + totalSuspended - recovered - writtenOff - inAppeal;

    const denialRate = claims.length > 0 ? Math.round((denied.length / claims.length) * 100) : 0;
    const collectionRate = totalBilled > 0 ? Math.round(((totalPaid + recovered) / totalBilled) * 100) : 0;
    const appealWinRate = appeals.filter(a => ["won", "lost"].includes(a.status)).length > 0
      ? Math.round((appeals.filter(a => a.status === "won").length / appeals.filter(a => ["won", "lost"].includes(a.status)).length) * 100)
      : 0;

    // By MCO
    const mcoMap = new Map<string, { billed: number; paid: number; denied: number; recovered: number }>();
    claims.forEach(c => {
      const mco = (c as any).mcoName || "Unknown";
      const entry = mcoMap.get(mco) || { billed: 0, paid: 0, denied: 0, recovered: 0 };
      entry.billed += c.amount;
      if (c.status === "paid") entry.paid += c.amount;
      if (c.status === "denied") entry.denied += c.amount;
      mcoMap.set(mco, entry);
    });
    appeals.filter(a => a.status === "won").forEach(a => {
      const claim = claims.find(c => c.id === a.claimId);
      if (claim) {
        const mco = (claim as any).mcoName || "Unknown";
        const entry = mcoMap.get(mco);
        if (entry) entry.recovered += a.originalAmount;
      }
    });
    const byMCO = Array.from(mcoMap.entries()).map(([name, data]) => ({ name, ...data }));

    // By denial reason
    const reasonMap = new Map<string, { count: number; amount: number }>();
    denied.forEach(c => {
      const reason = c.denialReason || "Unknown";
      const entry = reasonMap.get(reason) || { count: 0, amount: 0 };
      entry.count += 1;
      entry.amount += c.amount;
      reasonMap.set(reason, entry);
    });
    const byReason = Array.from(reasonMap.entries())
      .map(([reason, data]) => ({ reason, ...data }))
      .sort((a, b) => b.amount - a.amount);

    return {
      totalBilled, totalPaid, totalDenied, totalSuspended, totalPending,
      recovered, writtenOff, inAppeal, atRisk: Math.max(0, atRisk),
      denialRate, collectionRate, appealWinRate,
      byMCO, byReason,
    };
  }, [claims, appeals]);

  const statusPieData = [
    { name: "Collected", value: metrics.totalPaid + metrics.recovered },
    { name: "Denied (Unresolved)", value: Math.max(0, metrics.atRisk) },
    { name: "In Appeal", value: metrics.inAppeal },
    { name: "Written Off", value: metrics.writtenOff },
    { name: "Pending", value: metrics.totalPending + metrics.totalSuspended },
  ].filter(d => d.value > 0);

  const ttsScript = `Your Revenue Recovery Dashboard shows $${metrics.totalBilled.toLocaleString()} total billed. Of that, $${metrics.totalPaid.toLocaleString()} has been collected, $${metrics.totalDenied.toLocaleString()} was denied, and $${metrics.recovered.toLocaleString()} has been recovered through appeals. Your denial rate is ${metrics.denialRate}% and appeal win rate is ${metrics.appealWinRate}%. Currently $${metrics.atRisk.toLocaleString()} remains at risk — these are denied claims without active appeals.`;

  const handleExportPDF = () => {
    const mcoRows = metrics.byMCO.map(m => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: 500;">${m.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${m.billed.toLocaleString()}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; color: #16a34a;">$${m.paid.toLocaleString()}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; color: #dc2626;">$${m.denied.toLocaleString()}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; color: #2563eb;">$${m.recovered.toLocaleString()}</td>
      </tr>
    `).join("");

    const html = `<html><head><title>Revenue Recovery Report</title>
      <style>body{font-family:'Segoe UI',Arial,sans-serif;padding:30px;color:#333;max-width:900px;margin:0 auto;}
      ${getPDFHeaderStyles()}
      .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:20px 0;}
      .stat{border:1px solid #e5e7eb;border-radius:8px;padding:12px;text-align:center;}
      .stat-val{font-size:20pt;font-weight:700;}
      .stat-lbl{font-size:9pt;color:#666;margin-top:2px;}
      table{width:100%;border-collapse:collapse;margin:15px 0;}
      th{padding:10px 8px;text-align:left;background:${PDF_BRANDING.primaryColor};color:white;font-size:9pt;}
      th:not(:first-child){text-align:right;}
      .section{font-size:13pt;color:${PDF_BRANDING.primaryColor};font-weight:700;margin:25px 0 10px;border-bottom:2px solid ${PDF_BRANDING.accentColor};padding-bottom:5px;}
      </style></head><body>
      ${getPDFHeader("Revenue Recovery Report", "Billing Performance & Denial Recovery Analysis")}
      <div class="stats">
        <div class="stat"><div class="stat-val" style="color:#16a34a;">$${(metrics.totalPaid + metrics.recovered).toLocaleString()}</div><div class="stat-lbl">Total Collected</div></div>
        <div class="stat"><div class="stat-val" style="color:#dc2626;">$${metrics.totalDenied.toLocaleString()}</div><div class="stat-lbl">Total Denied</div></div>
        <div class="stat"><div class="stat-val" style="color:#2563eb;">$${metrics.recovered.toLocaleString()}</div><div class="stat-lbl">Recovered</div></div>
        <div class="stat"><div class="stat-val" style="color:#f59e0b;">$${metrics.atRisk.toLocaleString()}</div><div class="stat-lbl">At Risk</div></div>
      </div>
      <div class="section">Revenue by MCO</div>
      <table><thead><tr><th>MCO</th><th style="text-align:right;">Billed</th><th style="text-align:right;">Paid</th><th style="text-align:right;">Denied</th><th style="text-align:right;">Recovered</th></tr></thead><tbody>${mcoRows}</tbody></table>
      <div class="section">Denial Reasons</div>
      <table><thead><tr><th>Reason</th><th style="text-align:right;">Count</th><th style="text-align:right;">Amount</th></tr></thead><tbody>
      ${metrics.byReason.map(r => `<tr><td style="padding:8px;border-bottom:1px solid #eee;">${r.reason}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${r.count}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right;color:#dc2626;">$${r.amount.toLocaleString()}</td></tr>`).join("")}
      </tbody></table>
      ${getPDFFooter()}</body></html>`;

    openPrintableContent(html, { title: "Revenue Recovery Report", onError: (e) => toast.error(`Export failed: ${e}`) });
    toast.success("Report opened for print/PDF");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              <CardTitle className="text-base">Revenue Recovery Dashboard</CardTitle>
              {isDemoMode && <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300">Demo</Badge>}
            </div>
            <div className="flex items-center gap-1">
              <TTSButton text={ttsScript} label="Listen" />
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleExportPDF}>
                <FileDown className="h-3 w-3" /> PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            <div className="border rounded-lg p-2.5 text-center">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-emerald-600">${(metrics.totalPaid + metrics.recovered).toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Total Collected</p>
            </div>
            <div className="border rounded-lg p-2.5 text-center">
              <XCircle className="h-4 w-4 text-red-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-red-600">${metrics.totalDenied.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Total Denied</p>
            </div>
            <div className="border rounded-lg p-2.5 text-center">
              <TrendingUp className="h-4 w-4 text-blue-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-blue-600">${metrics.recovered.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">Recovered</p>
            </div>
            <div className="border rounded-lg p-2.5 text-center">
              <AlertTriangle className="h-4 w-4 text-amber-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-amber-600">${metrics.atRisk.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">At Risk</p>
            </div>
          </div>

          {/* Rate Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-muted/30 rounded-lg p-2 text-center">
              <p className="text-sm font-bold">{metrics.collectionRate}%</p>
              <p className="text-[10px] text-muted-foreground">Collection Rate</p>
            </div>
            <div className="bg-muted/30 rounded-lg p-2 text-center">
              <p className={`text-sm font-bold ${metrics.denialRate > 10 ? "text-red-600" : metrics.denialRate > 5 ? "text-amber-600" : "text-emerald-600"}`}>
                {metrics.denialRate}%
              </p>
              <p className="text-[10px] text-muted-foreground">Denial Rate</p>
            </div>
            <div className="bg-muted/30 rounded-lg p-2 text-center">
              <p className="text-sm font-bold text-blue-600">{metrics.appealWinRate}%</p>
              <p className="text-[10px] text-muted-foreground">Appeal Win Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="mco">
        <TabsList className="h-8">
          <TabsTrigger value="mco" className="text-xs h-7 gap-1">
            <BarChart3 className="h-3 w-3" /> By MCO
          </TabsTrigger>
          <TabsTrigger value="status" className="text-xs h-7 gap-1">
            <Target className="h-3 w-3" /> Status
          </TabsTrigger>
          <TabsTrigger value="reasons" className="text-xs h-7 gap-1">
            <AlertTriangle className="h-3 w-3" /> Denials
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mco" className="mt-3">
          <Card>
            <CardContent className="pt-4 pb-2">
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.byMCO} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, ""]} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="paid" fill="#22c55e" name="Paid" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="denied" fill="#ef4444" name="Denied" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="recovered" fill="#3b82f6" name="Recovered" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status" className="mt-3">
          <Card>
            <CardContent className="pt-4 pb-2">
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusPieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, value }) => `${name}: $${(value / 1000).toFixed(1)}k`}
                      labelLine={{ strokeWidth: 1 }}
                      dataKey="value"
                    >
                      {statusPieData.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, ""]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reasons" className="mt-3">
          <Card>
            <CardContent className="pt-4 pb-2">
              {metrics.byReason.length === 0 ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No denials to display</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {metrics.byReason.map((r, idx) => {
                    const pct = metrics.totalDenied > 0 ? Math.round((r.amount / metrics.totalDenied) * 100) : 0;
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="text-xs font-medium w-36 truncate">{r.reason}</span>
                        <div className="flex-1 bg-muted rounded-full h-4 relative overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-400"
                            style={{ width: `${pct}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">
                            {pct}%
                          </span>
                        </div>
                        <span className="text-xs font-bold text-red-600 w-20 text-right">${r.amount.toLocaleString()}</span>
                        <Badge variant="outline" className="text-[10px]">{r.count}x</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recovery Pipeline */}
      <Card>
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-sm">Recovery Pipeline</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "Denied (No Appeal)", amount: metrics.atRisk, color: "text-red-600", icon: XCircle },
              { label: "In Appeal", amount: metrics.inAppeal, color: "text-amber-600", icon: Clock },
              { label: "Recovered", amount: metrics.recovered, color: "text-emerald-600", icon: CheckCircle2 },
              { label: "Written Off", amount: metrics.writtenOff, color: "text-muted-foreground", icon: TrendingDown },
            ].map((stage, idx) => (
              <div key={idx} className="border rounded-lg p-2 text-center relative">
                <stage.icon className={`h-4 w-4 mx-auto mb-1 ${stage.color}`} />
                <p className={`text-sm font-bold ${stage.color}`}>${stage.amount.toLocaleString()}</p>
                <p className="text-[10px] text-muted-foreground">{stage.label}</p>
                {idx < 3 && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 text-muted-foreground/30">→</div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
