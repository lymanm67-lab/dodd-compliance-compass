import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, ScanLine, AlertTriangle, CheckCircle2, Clock, TrendingUp, ShieldAlert, FileSearch, GraduationCap, FileText, Receipt, CalendarCheck, HeartPulse, Info } from "lucide-react";
import { useAuditReadiness } from "@/hooks/useAuditReadiness";
import { useDigitalLaborDigests } from "@/hooks/useDigitalLaborDigests";
import { useDigitalLaborTasks } from "@/hooks/useDigitalLaborTasks";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_DIGEST, DEMO_TASKS } from "@/data/demoDigitalLaborData";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const severityConfig: Record<string, { color: string; label: string }> = {
  critical: { color: "bg-red-500/10 text-red-600 border-red-200", label: "Critical" },
  high: { color: "bg-orange-500/10 text-orange-600 border-orange-200", label: "High" },
  medium: { color: "bg-yellow-500/10 text-yellow-600 border-yellow-200", label: "Medium" },
  low: { color: "bg-blue-500/10 text-blue-600 border-blue-200", label: "Low" },
  info: { color: "bg-muted text-muted-foreground border-border", label: "Info" },
};

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  if (score >= 40) return "text-orange-600";
  return "text-red-600";
}

function getScoreGrade(score: number) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function getProgressColor(score: number) {
  if (score >= 80) return "[&>div]:bg-green-500";
  if (score >= 60) return "[&>div]:bg-yellow-500";
  if (score >= 40) return "[&>div]:bg-orange-500";
  return "[&>div]:bg-red-500";
}

const moduleIcons: Record<string, typeof FileText> = {
  certifications: GraduationCap,
  documents: FileText,
  billing: Receipt,
  events: CalendarCheck,
  ehr: HeartPulse,
};

const moduleLabels: Record<string, string> = {
  certifications: "Staff Certifications",
  documents: "Documents & Policies",
  billing: "Billing & Claims",
  events: "Compliance Events",
  ehr: "EHR / Individuals",
};

export function DigitalLaborOverview() {
  const { isDemoMode } = useDemo();
  const { isScanning, runScan, scanResult } = useAuditReadiness();
  const { latestDigest, fetchDigests } = useDigitalLaborDigests();
  const { tasks } = useDigitalLaborTasks();

  const handleScan = async () => {
    await runScan();
    fetchDigests();
  };

  // Use demo data when demo mode is active
  const effectiveDigest: any = isDemoMode ? DEMO_DIGEST : (scanResult?.analysis || latestDigest);
  const effectiveTasks = isDemoMode ? DEMO_TASKS : tasks;

  const digest = effectiveDigest;
  const readyScore = digest?.readyScore ?? digest?.ready_score ?? 0;
  const summary = digest?.summary || "No scan results yet. Run your first audit readiness scan.";
  const riskAreas = digest?.riskAreas ?? digest?.risk_areas ?? [];
  const recommendations = digest?.recommendations ?? [];
  const moduleScores = digest?.moduleScores ?? digest?.module_scores ?? null;

  // Data source info from the latest scan
  const dataSourceInfo = isDemoMode ? null : (scanResult?.dataSourceInfo || latestDigest?.stats?.dataSourceInfo || null);
  const demoModules: string[] = dataSourceInfo?.demoModules || [];
  const liveModules: string[] = dataSourceInfo?.liveModules || [];

  const openTasks = effectiveTasks.filter(t => t.status === "open" || t.status === "in_progress");
  const escalatedTasks = effectiveTasks.filter(t => t.status === "escalated");
  const resolvedTasks = effectiveTasks.filter(t => t.status === "resolved");

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-lg">Audit Readiness Scan</h2>
              <p className="text-sm text-muted-foreground">
                {isDemoMode
                  ? "Viewing Week 3 demo scenario. Toggle Demo Mode off to scan your own data."
                  : "Scans certifications, EHR records, documents, billing, and compliance events for gaps."}
              </p>
            </div>
            {!isDemoMode && (
              <Button onClick={handleScan} disabled={isScanning} size="lg" className="gap-2">
                {isScanning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ScanLine className="h-4 w-4" />
                )}
                {isScanning ? "Scanning..." : "Run Full Scan"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Data Source Indicator - only for live mode */}
      {!isDemoMode && dataSourceInfo && demoModules.length > 0 && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
          <CardContent className="py-3">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
              <div className="text-sm">
                <span className="font-medium text-blue-700 dark:text-blue-400">
                  {liveModules.length} of {liveModules.length + demoModules.length} modules using live data.
                </span>
                {demoModules.length > 0 && (
                  <span className="text-muted-foreground ml-1">
                    Demo data used for: {demoModules.join(", ")}. Add records to those modules for real assessments.
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Score + Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="md:col-span-1">
          <CardContent className="pt-6 text-center">
            <div className={cn("text-5xl font-bold mb-1", getScoreColor(readyScore))}>
              {readyScore}
            </div>
            <div className="text-sm text-muted-foreground mb-2">Ready Score</div>
            <Badge variant="outline" className={cn("text-lg px-3 py-1", getScoreColor(readyScore))}>
              Grade {getScoreGrade(readyScore)}
            </Badge>
            <Progress value={readyScore} className="mt-4 h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{openTasks.length}</div>
                <div className="text-sm text-muted-foreground">Open Issues</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <ShieldAlert className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{escalatedTasks.length}</div>
                <div className="text-sm text-muted-foreground">Escalated</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{resolvedTasks.length}</div>
                <div className="text-sm text-muted-foreground">Resolved</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-Module Ready Scores */}
      {moduleScores && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Ready Score by Module
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <TooltipProvider>
                {Object.entries(moduleScores).map(([key, mod]: [string, any]) => {
                  const Icon = moduleIcons[key] || FileText;
                  const score = mod?.score ?? 0;
                  const issues = mod?.issues ?? 0;
                  const isDemo = !isDemoMode && demoModules.includes(key);
                  return (
                    <div key={key} className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border bg-card",
                      isDemo && "border-dashed opacity-80"
                    )}>
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1">
                            <p className="text-sm font-medium truncate">{moduleLabels[key] || key}</p>
                            {isDemo && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">Demo</Badge>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="text-xs">Using sample data. Add records to this module for real scoring.</p>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                          <span className={cn("text-sm font-bold", getScoreColor(score))}>{score}%</span>
                        </div>
                        <Progress value={score} className={cn("h-1.5", getProgressColor(score))} />
                        {issues > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">{issues} issue{issues !== 1 ? "s" : ""} found</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </TooltipProvider>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Executive Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{summary}</p>
          {(isDemoMode || latestDigest) && (
            <p className="text-xs text-muted-foreground mt-3">
              {isDemoMode
                ? "Demo scenario: Week 3 of Audit Readiness Specialist service"
                : `Last scan: ${format(new Date(latestDigest!.generated_at), "MMM d, yyyy 'at' h:mm a")}`}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Risk Areas */}
      {riskAreas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Risk Areas ({riskAreas.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {riskAreas.slice(0, 8).map((risk: any, idx: number) => {
                const sev = severityConfig[risk.severity] || severityConfig.info;
                return (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                    <Badge variant="outline" className={cn("shrink-0 text-xs", sev.color)}>
                      {sev.label}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{risk.finding}</p>
                      {risk.ruleReference && (
                        <p className="text-xs text-muted-foreground mt-1">{risk.ruleReference}</p>
                      )}
                      {risk.draftFix && (
                        <p className="text-xs text-primary/80 mt-1 italic">Fix: {risk.draftFix}</p>
                      )}
                    </div>
                    {risk.escalate && (
                      <Badge variant="destructive" className="text-xs shrink-0">
                        Needs Human Review
                      </Badge>
                    )}
                    {risk.confidence != null && (
                      <span className="text-xs text-muted-foreground shrink-0">
                        {Math.round(risk.confidence * 100)}%
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-primary" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.map((rec: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
