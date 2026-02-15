import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWorkerRuns, WorkerRun, WeeklyMetric } from "@/hooks/useWorkerRuns";
import { useDigitalLaborTasks } from "@/hooks/useDigitalLaborTasks";
import { useDigitalLaborDigests } from "@/hooks/useDigitalLaborDigests";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_TASKS, DEMO_DIGEST, DEMO_RUNS, DEMO_METRICS } from "@/data/demoDigitalLaborData";
import { BarChart3, Loader2, TrendingUp, TrendingDown, Download, Clock, AlertTriangle, CheckCircle2, Target, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { exportEvidencePacketPDF } from "@/lib/evidencePacketPDF";

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  if (score >= 40) return "text-orange-600";
  return "text-red-600";
}

export function DigitalLaborEvaluation() {
  const { isDemoMode } = useDemo();
  const { runs, metrics, loading } = useWorkerRuns();
  const { tasks } = useDigitalLaborTasks();
  const { latestDigest } = useDigitalLaborDigests();

  const effectiveTasks = isDemoMode ? DEMO_TASKS : tasks;
  const effectiveDigest = isDemoMode ? DEMO_DIGEST : latestDigest;
  const effectiveRuns = isDemoMode ? DEMO_RUNS : runs;
  const effectiveMetrics = isDemoMode ? DEMO_METRICS : metrics;

  // Compute current metrics from effective data
  const highRiskOpen = effectiveTasks.filter(t => (t.status === "open" || t.status === "escalated") && (t.severity === "critical" || t.severity === "high"));
  const resolvedThisWeek = effectiveTasks.filter(t => {
    if (t.status !== "resolved") return false;
    const resolved = new Date(t.created_at);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return resolved >= weekAgo;
  });
  const escalated = effectiveTasks.filter(t => t.status === "escalated");
  const totalTasks = effectiveTasks.length;
  const resolvedTasks = effectiveTasks.filter(t => t.status === "resolved").length;
  const closureRate = totalTasks > 0 ? Math.round((resolvedTasks / totalTasks) * 100) : 0;

  const handleExportCSV = (type: "digest" | "evidence") => {
    if (!effectiveDigest) { toast.error("No scan data to export. Run a scan first."); return; }

    let csv = "";
    if (type === "digest") {
      const risks = effectiveDigest.risk_areas || [];
      csv = "Severity,Finding,Source,Rule Reference,Confidence,Draft Fix\n";
      csv += risks.map((r: any) =>
        `"${r.severity}","${(r.finding || "").replace(/"/g, '""')}","${r.source || ""}","${r.ruleReference || ""}","${r.confidence || ""}","${(r.draftFix || "").replace(/"/g, '""')}"`
      ).join("\n");
    } else {
      const evidence = effectiveDigest.missing_evidence || [];
      csv = "Item,Source,Priority,Rule Reference,Suggested Action\n";
      csv += evidence.map((e: any) =>
        `"${(e.item || "").replace(/"/g, '""')}","${e.source || ""}","${e.priority || ""}","${e.ruleReference || ""}","${(e.suggestedAction || "").replace(/"/g, '""')}"`
      ).join("\n");
    }

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${type === "digest" ? "risk-digest" : "missing-evidence"}-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${type === "digest" ? "Risk Digest" : "Missing Evidence"} CSV exported`);
  };

  if (!isDemoMode && loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Current Scoreboard */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            Worker Scoreboard — Current Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="text-center p-3 rounded-lg border">
              <div className={cn("text-2xl font-bold", getScoreColor(effectiveDigest?.ready_score || 0))}>
                {effectiveDigest?.ready_score ?? "—"}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">Ready Score</p>
            </div>
            <div className="text-center p-3 rounded-lg border">
              <div className="text-2xl font-bold text-green-600">{resolvedThisWeek.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Gaps Closed (7d)</p>
            </div>
            <div className="text-center p-3 rounded-lg border">
              <div className={cn("text-2xl font-bold", highRiskOpen.length > 0 ? "text-red-600" : "text-green-600")}>
                {highRiskOpen.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Unresolved High Risk</p>
            </div>
            <div className="text-center p-3 rounded-lg border">
              <div className="text-2xl font-bold text-primary">{closureRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">Closure Rate</p>
            </div>
            <div className="text-center p-3 rounded-lg border">
              <div className={cn("text-2xl font-bold", escalated.length > 0 ? "text-orange-600" : "text-green-600")}>
                {escalated.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Escalations</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Actions */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
             <div>
              <p className="font-medium text-sm">Export Reports</p>
              <p className="text-xs text-muted-foreground">Download as branded PDF or CSV</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" className="gap-1.5" onClick={() => effectiveDigest && exportEvidencePacketPDF(effectiveDigest)}>
                <FileText className="h-3.5 w-3.5" /> Evidence Packet PDF
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => handleExportCSV("digest")}>
                <Download className="h-3.5 w-3.5" /> Risk Digest CSV
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => handleExportCSV("evidence")}>
                <Download className="h-3.5 w-3.5" /> Evidence CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Run History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Recent Runs ({effectiveRuns.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {effectiveRuns.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No runs recorded yet. Runs will appear here after scanning.</p>
          ) : (
            <div className="space-y-2">
              {effectiveRuns.map(run => (
                <div key={run.id} className="flex items-center gap-3 p-3 rounded-lg border text-sm">
                  <Badge variant="outline" className={cn("text-xs shrink-0",
                    run.status === "completed" ? "bg-green-500/10 text-green-600" :
                    run.status === "failed" ? "bg-red-500/10 text-red-600" :
                    "bg-yellow-500/10 text-yellow-600"
                  )}>
                    {run.status}
                  </Badge>
                  <Badge variant="outline" className="text-xs shrink-0">{run.trigger_type}</Badge>
                  <div className="flex-1 flex items-center gap-2">
                    <span className={cn("font-medium", getScoreColor(run.ready_score))}>{run.ready_score}%</span>
                    <span className="text-muted-foreground">·</span>
                    <span>{run.findings_count} findings</span>
                    <span className="text-muted-foreground">·</span>
                    <span>{run.tasks_created} tasks</span>
                    {run.escalations_count > 0 && (
                      <>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-orange-600">{run.escalations_count} escalated</span>
                      </>
                    )}
                  </div>
                  {run.duration_ms && (
                    <span className="text-xs text-muted-foreground shrink-0">{(run.duration_ms / 1000).toFixed(1)}s</span>
                  )}
                  <span className="text-xs text-muted-foreground shrink-0">
                    {format(new Date(run.started_at), "MMM d, h:mm a")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Metrics Trend */}
      {effectiveMetrics.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Weekly Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="text-left py-2 pr-3">Week</th>
                    <th className="text-center py-2 px-2">Score</th>
                    <th className="text-center py-2 px-2">Evidence %</th>
                    <th className="text-center py-2 px-2">Closed</th>
                    <th className="text-center py-2 px-2">High Risk</th>
                    <th className="text-center py-2 px-2">Escalations</th>
                    <th className="text-center py-2 px-2">Hrs Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {effectiveMetrics.map(m => (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="py-2 pr-3">{format(new Date(m.week_start), "MMM d")}</td>
                      <td className={cn("text-center py-2 px-2 font-medium", getScoreColor(m.ready_score))}>{m.ready_score}%</td>
                      <td className="text-center py-2 px-2">{m.evidence_present_pct}%</td>
                      <td className="text-center py-2 px-2">{m.gaps_closed}</td>
                      <td className={cn("text-center py-2 px-2", m.unresolved_high_risk > 0 ? "text-red-600 font-medium" : "")}>{m.unresolved_high_risk}</td>
                      <td className="text-center py-2 px-2">{m.escalation_count}</td>
                      <td className="text-center py-2 px-2">{m.estimated_hours_saved}h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
