import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  ShieldAlert, AlertTriangle, CheckCircle2, Clock, FileWarning,
  Zap, ChevronRight, Bell, BellOff, Volume2, VolumeX
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { stopSpeaking } from "@/lib/speechUtils";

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
}

interface PreventionAlert {
  id: string;
  severity: "critical" | "warning" | "info";
  category: string;
  title: string;
  description: string;
  affectedClaims: string[];
  preventionSteps: string[];
  estimatedRisk: number;
  deadline?: string;
}

const MCO_FILING_LIMITS: Record<string, { name: string; days: number; appealDays: number }> = {
  caresource: { name: "CareSource", days: 365, appealDays: 60 },
  molina: { name: "Molina Healthcare", days: 365, appealDays: 60 },
  uhc: { name: "UnitedHealthcare", days: 180, appealDays: 60 },
  buckeye: { name: "Buckeye Health Plan", days: 365, appealDays: 60 },
  paramount: { name: "Paramount Advantage", days: 180, appealDays: 30 },
  aetna: { name: "Aetna Better Health", days: 365, appealDays: 60 },
  anthem: { name: "Anthem Blue Cross", days: 365, appealDays: 60 },
};

// Demo data
const DEMO_ALERTS: PreventionAlert[] = [
  {
    id: "demo-1",
    severity: "critical",
    category: "Missing Authorization",
    title: "3 claims missing prior authorization",
    description: "Claims for T2021 (Day Habilitation) submitted without valid prior authorization on file. These will be auto-denied by CareSource.",
    affectedClaims: ["CLM-A42F1E", "CLM-B33D9C", "CLM-C18E7A"],
    preventionSteps: [
      "Contact SSA for retroactive authorization request",
      "Submit PA request form to CareSource within 5 business days",
      "Hold claims until authorization is confirmed",
      "Document emergency circumstances if applicable"
    ],
    estimatedRisk: 2840,
    deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
  },
  {
    id: "demo-2",
    severity: "critical",
    category: "Expired POC",
    title: "Plan of Care expired for 2 individuals",
    description: "Service plans for Maria Santos and James Wilson expired 12 days ago. All claims billed after expiration will be denied.",
    affectedClaims: ["CLM-D92F4B", "CLM-E67A2C"],
    preventionSteps: [
      "Schedule ISP review meetings immediately",
      "Request POC renewal from primary physician",
      "Document continued medical necessity",
      "Submit updated POC to MCO before resubmitting claims"
    ],
    estimatedRisk: 4200,
    deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
  },
  {
    id: "demo-3",
    severity: "warning",
    category: "EVV Mismatch",
    title: "7 claims with EVV discrepancies",
    description: "Clock-in/out times don't match scheduled service hours. Discrepancies over 15 minutes trigger automatic review.",
    affectedClaims: ["CLM-F11B3D", "CLM-G44C5E", "CLM-H78D6F", "CLM-I23E7G", "CLM-J56F8H", "CLM-K89G9I", "CLM-L12H0J"],
    preventionSteps: [
      "Review EVV records against staff schedules",
      "Obtain supervisor attestation for time discrepancies",
      "Submit manual override forms for system errors",
      "Retrain staff on proper clock-in/out procedures"
    ],
    estimatedRisk: 1680,
  },
  {
    id: "demo-4",
    severity: "warning",
    category: "Duplicate Service",
    title: "Potential duplicate billing detected",
    description: "2 claims appear to bill for overlapping service dates and times for the same individual. MCOs will deny the second submission.",
    affectedClaims: ["CLM-M45I1K", "CLM-N78J2L"],
    preventionSteps: [
      "Review service logs for both dates",
      "Verify different service types or staff were involved",
      "Void the duplicate claim before MCO flags it",
      "Update billing system to prevent overlapping entries"
    ],
    estimatedRisk: 520,
  },
  {
    id: "demo-5",
    severity: "info",
    category: "Filing Deadline",
    title: "14 claims approaching UHC filing deadline",
    description: "These claims for UnitedHealthcare are within 30 days of the 180-day timely filing limit. Submit immediately to avoid write-offs.",
    affectedClaims: Array.from({ length: 14 }, (_, i) => `CLM-${String.fromCharCode(79 + i)}${i}3K${i}M`),
    preventionSteps: [
      "Prioritize submission of all 14 claims this week",
      "Verify all documentation is complete before submitting",
      "Consider batch submission through MITS portal",
      "Set calendar reminders for future filing deadlines"
    ],
    estimatedRisk: 8400,
    deadline: new Date(Date.now() + 30 * 86400000).toISOString(),
  },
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

export function DenialPreventionAlerts() {
  const { isDemoMode } = useDemo();
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [dismissedAlerts, setDismissedAlerts] = useLocalStorage<string[]>("dismissed-denial-alerts", []);

  // Generate real alerts from claim data or use demo data
  const alerts: PreventionAlert[] = useMemo(() => {
    if (isDemoMode) return DEMO_ALERTS;

    const generated: PreventionAlert[] = [];

    // Check for EVV mismatches
    const evvMismatched = claims.filter(c => !c.evvMatched && c.status === "pending");
    if (evvMismatched.length > 0) {
      generated.push({
        id: "evv-mismatch",
        severity: evvMismatched.length > 5 ? "critical" : "warning",
        category: "EVV Mismatch",
        title: `${evvMismatched.length} claim${evvMismatched.length > 1 ? "s" : ""} with EVV discrepancies`,
        description: "These claims have unmatched EVV records and will likely be denied or flagged for review.",
        affectedClaims: evvMismatched.map(c => c.id),
        preventionSteps: [
          "Review EVV records for each flagged claim",
          "Obtain supervisor attestation for discrepancies",
          "Submit manual override with documentation",
        ],
        estimatedRisk: evvMismatched.reduce((s, c) => s + c.amount, 0),
      });
    }

    // Check for claims approaching filing deadlines (simplified — using 180 days)
    const now = Date.now();
    const approaching = claims.filter(c => {
      if (c.status !== "pending") return false;
      const serviceDate = new Date(c.serviceDate).getTime();
      const daysSince = (now - serviceDate) / 86400000;
      return daysSince > 150 && daysSince < 180;
    });
    if (approaching.length > 0) {
      generated.push({
        id: "filing-deadline",
        severity: "warning",
        category: "Filing Deadline",
        title: `${approaching.length} claims approaching filing deadline`,
        description: "These claims are within 30 days of the timely filing limit. Submit immediately.",
        affectedClaims: approaching.map(c => c.id),
        preventionSteps: [
          "Prioritize submission this week",
          "Verify documentation completeness",
          "Batch submit through MITS portal",
        ],
        estimatedRisk: approaching.reduce((s, c) => s + c.amount, 0),
      });
    }

    // Check for denied claims with repeated reasons
    const denied = claims.filter(c => c.status === "denied");
    const reasonCounts: Record<string, number> = {};
    denied.forEach(c => { reasonCounts[c.denialReason || "Unknown"] = (reasonCounts[c.denialReason || "Unknown"] || 0) + 1; });
    Object.entries(reasonCounts).forEach(([reason, count]) => {
      if (count >= 3) {
        generated.push({
          id: `repeat-denial-${reason}`,
          severity: "critical",
          category: "Repeat Denial Pattern",
          title: `"${reason}" denied ${count} times — systemic issue`,
          description: `The same denial reason has occurred ${count} times. This suggests a process gap that needs immediate attention.`,
          affectedClaims: denied.filter(c => c.denialReason === reason).map(c => c.id),
          preventionSteps: [
            `Review all "${reason}" denials for common factors`,
            "Implement corrective action plan",
            "Retrain staff on proper procedures",
            "Monitor for 30 days to verify improvement",
          ],
          estimatedRisk: denied.filter(c => c.denialReason === reason).reduce((s, c) => s + c.amount, 0),
        });
      }
    });

    return generated;
  }, [claims, isDemoMode]);

  const activeAlerts = alerts.filter(a => !dismissedAlerts.includes(a.id));
  const totalRisk = activeAlerts.reduce((s, a) => s + a.estimatedRisk, 0);
  const criticalCount = activeAlerts.filter(a => a.severity === "critical").length;
  const warningCount = activeAlerts.filter(a => a.severity === "warning").length;

  const dismissAlert = (id: string) => {
    setDismissedAlerts(prev => [...prev, id]);
    toast.success("Alert dismissed");
  };

  const severityConfig = {
    critical: { color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/20", border: "border-red-200 dark:border-red-800", badge: "bg-red-100 text-red-700 border-red-300" },
    warning: { color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/20", border: "border-amber-200 dark:border-amber-800", badge: "bg-amber-100 text-amber-700 border-amber-300" },
    info: { color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/20", border: "border-blue-200 dark:border-blue-800", badge: "bg-blue-100 text-blue-700 border-blue-300" },
  };

  const ttsScript = `Denial Prevention Alerts help you catch and fix problems before claims are denied. Right now you have ${criticalCount} critical alerts and ${warningCount} warnings, with a total of $${totalRisk.toLocaleString()} at risk. Each alert shows the issue, affected claims, and step-by-step prevention actions. Address critical alerts first — these have the highest likelihood of denial.`;

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <Card>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-base">Denial Prevention Alerts</CardTitle>
              {isDemoMode && <Badge variant="outline" className="text-[10px] bg-orange-100 text-orange-700 border-orange-300">Demo</Badge>}
            </div>
            <TTSButton text={ttsScript} label="Listen" />
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            <div className="border rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold text-red-600">{criticalCount}</p>
              <p className="text-[10px] text-muted-foreground">Critical</p>
            </div>
            <div className="border rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold text-amber-600">{warningCount}</p>
              <p className="text-[10px] text-muted-foreground">Warnings</p>
            </div>
            <div className="border rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold text-red-600">${totalRisk.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">At Risk</p>
            </div>
            <div className="border rounded-lg p-2.5 text-center">
              <p className="text-lg font-bold">{activeAlerts.length}</p>
              <p className="text-[10px] text-muted-foreground">Active Alerts</p>
            </div>
          </div>

          {/* MCO Filing Limits Reference */}
          <div className="bg-muted/30 rounded-lg p-2.5 mb-3">
            <p className="text-xs font-medium mb-1.5">MCO Timely Filing Limits</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {Object.values(MCO_FILING_LIMITS).slice(0, 4).map(mco => (
                <div key={mco.name} className="text-[10px]">
                  <span className="font-medium">{mco.name}:</span>{" "}
                  <span className="text-muted-foreground">{mco.days}d / {mco.appealDays}d appeal</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alert List */}
      {activeAlerts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-medium">No Active Alerts</p>
            <p className="text-xs text-muted-foreground mt-1">All claims are passing pre-submission checks</p>
          </CardContent>
        </Card>
      ) : (
        <Accordion type="multiple" className="space-y-2">
          {activeAlerts
            .sort((a, b) => {
              const order = { critical: 0, warning: 1, info: 2 };
              return order[a.severity] - order[b.severity];
            })
            .map(alert => {
              const cfg = severityConfig[alert.severity];
              return (
                <AccordionItem key={alert.id} value={alert.id} className={`border rounded-lg ${cfg.bg} ${cfg.border}`}>
                  <AccordionTrigger className="px-3 py-2.5 hover:no-underline">
                    <div className="flex items-center gap-2 text-left flex-1 min-w-0">
                      {alert.severity === "critical" ? (
                        <AlertTriangle className={`h-4 w-4 ${cfg.color} shrink-0`} />
                      ) : alert.severity === "warning" ? (
                        <FileWarning className={`h-4 w-4 ${cfg.color} shrink-0`} />
                      ) : (
                        <Clock className={`h-4 w-4 ${cfg.color} shrink-0`} />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className={`text-[10px] ${cfg.badge}`}>{alert.category}</Badge>
                          <span className="text-sm font-medium truncate">{alert.title}</span>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-red-600 shrink-0 mr-2">
                        ${alert.estimatedRisk.toLocaleString()}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-3 pb-3">
                    <div className="space-y-3 ml-6">
                      <p className="text-sm text-muted-foreground">{alert.description}</p>

                      {alert.deadline && (
                        <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
                          <Clock className="h-3.5 w-3.5" />
                          Deadline: {new Date(alert.deadline).toLocaleDateString()}
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold mb-1.5">Prevention Steps:</p>
                        <ol className="space-y-1">
                          {alert.preventionSteps.map((step, idx) => (
                            <li key={idx} className="text-xs text-muted-foreground flex gap-2">
                              <span className="font-medium text-foreground shrink-0">{idx + 1}.</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Affected: {alert.affectedClaims.length} claim{alert.affectedClaims.length > 1 ? "s" : ""}</span>
                        <span>•</span>
                        <span className="font-medium text-red-600">Risk: ${alert.estimatedRisk.toLocaleString()}</span>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => dismissAlert(alert.id)}>
                          <BellOff className="h-3 w-3 mr-1" /> Dismiss
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
        </Accordion>
      )}
    </div>
  );
}
