import { PreviewBanner } from "@/components/common/PreviewBanner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, Shield, Lock, FileCheck, Server, Eye, AlertTriangle, CheckCircle2, Clock, Info, HelpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { HIPAAReadinessCard } from "@/components/security/HIPAAReadinessCard";
import { BAASection } from "@/components/security/BAASection";
import { SOC2TestRunnerSection } from "@/components/security/SOC2TestRunnerSection";
import { ShareWithAuditorButton } from "@/components/security/ShareWithAuditorButton";
import { WhoCanSeeYourDataCard } from "@/components/security/WhoCanSeeYourDataCard";

const SOC2_CATEGORIES = [
  {
    name: "Security",
    icon: Shield,
    progress: 100,
    items: [
      { title: "Access Control Policies", status: "complete", description: "Role-based access with RLS policies on all database tables" },
      { title: "Multi-Factor Authentication", status: "complete", description: "TOTP authenticator app available in Profile → Security; email OTP also supported" },
      { title: "Encryption at Rest", status: "complete", description: "AES-256 encryption via cloud infrastructure" },
      { title: "Encryption in Transit", status: "complete", description: "TLS 1.3 on all connections" },
      { title: "Vulnerability Scanning", status: "complete", description: "Automated dependency scans run weekly or as needed" },
      { title: "Incident Response Plan", status: "complete", description: "Documented IR procedures with P1–P4 severity tiers, response SLAs, and 72-hour breach notification (see Security Documentation §3)" },
      { title: "Penetration Testing", status: "planned", description: "Annual third-party pentest required" },
    ],
  },
  {
    name: "Availability",
    icon: Server,
    progress: 85,
    items: [
      { title: "Uptime SLA", status: "complete", description: "99.9% uptime via cloud hosting" },
      { title: "Disaster Recovery Plan", status: "complete", description: "Automated backups with point-in-time recovery" },
      { title: "Monitoring & Alerting", status: "complete", description: "Real-time monitoring with automated alerts" },
      { title: "Capacity Planning", status: "in-progress", description: "Auto-scaling configured, load testing needed" },
    ],
  },
  {
    name: "Confidentiality",
    icon: Lock,
    progress: 78,
    items: [
      { title: "Data Classification", status: "complete", description: "PHI, PII, and business data classifications defined" },
      { title: "PHI Minimization", status: "complete", description: "AI processing strips SSN and Medicaid IDs before analysis" },
      { title: "Data Retention Policies", status: "complete", description: "7-year retention per DODD/HIPAA requirements" },
      { title: "Data Disposal", status: "in-progress", description: "Secure deletion procedures for expired data" },
      { title: "Confidentiality Agreements", status: "planned", description: "Employee NDAs and BAAs needed" },
    ],
  },
  {
    name: "Processing Integrity",
    icon: FileCheck,
    progress: 65,
    items: [
      { title: "Input Validation", status: "complete", description: "Zod schema validation on all edge functions" },
      { title: "Audit Logging", status: "complete", description: "Full audit trail on all data modifications" },
      { title: "Quality Assurance", status: "in-progress", description: "Automated test suite with Vitest" },
      { title: "Error Handling", status: "complete", description: "Structured error responses with logging" },
      { title: "Change Management", status: "planned", description: "Formal change control process needed" },
    ],
  },
  {
    name: "Privacy",
    icon: Eye,
    progress: 70,
    items: [
      { title: "Privacy Policy", status: "complete", description: "Published privacy policy and terms of service" },
      { title: "Consent Management", status: "complete", description: "Cookie consent and data collection opt-in" },
      { title: "Data Subject Rights", status: "complete", description: "GDPR data export and deletion support" },
      { title: "Privacy Impact Assessment", status: "planned", description: "Formal PIA documentation needed" },
      { title: "Third-Party Data Sharing", status: "in-progress", description: "Vendor risk assessments in progress" },
    ],
  },
];

const statusIcons: Record<string, { icon: typeof CheckCircle2; color: string }> = {
  complete: { icon: CheckCircle2, color: "text-green-600" },
  "in-progress": { icon: Clock, color: "text-yellow-600" },
  planned: { icon: AlertTriangle, color: "text-muted-foreground" },
};

export default function SecurityCompliancePage() {
  const navigate = useNavigate();

  const totalItems = SOC2_CATEGORIES.flatMap(c => c.items);
  const completedItems = totalItems.filter(i => i.status === "complete").length;
  const overallProgress = Math.round((completedItems / totalItems.length) * 100);

  return (
    <TooltipProvider delayDuration={200}>
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">Security & Compliance</h1>
          <p className="text-muted-foreground">HIPAA safeguards, BAA, and SOC 2 Type II readiness</p>
        </div>
        <ShareWithAuditorButton />
      </div>

      <PreviewBanner
        message="Preview – SOC 2 evidence collection is in progress. Test runs and continuous monitoring are not yet automated."
        storageKey="soc2-readiness"
      />

      {/* HIPAA: 100% — the framework that legally matters for PHI */}
      <HIPAAReadinessCard />

      {/* Trust explainer — shown BEFORE the BAA so signers see it before entering PHI */}
      <WhoCanSeeYourDataCard />

      {/* BAA: explainer + request flow */}
      <BAASection />

      {/* SOC 2 Self-Test Wizard — capture evidence + generate auditor binder */}
      <SOC2TestRunnerSection />

      {/* What This Means For Your Agency — plain-English explainer (Option A) */}
      <Alert className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
        <Info className="h-5 w-5 text-blue-600" />
        <AlertTitle className="text-base font-semibold">What this means for your agency</AlertTitle>
        <AlertDescription className="space-y-3 mt-2 text-sm">
          <p>
            <strong>The percentages below track FocusOS as a vendor</strong> — not your agency's HIPAA score.
            Your agency's HIPAA compliance lives in the section above (HIPAA Readiness) and is what auditors review.
          </p>
          <div className="grid md:grid-cols-3 gap-3 mt-3">
            <div className="rounded-md border bg-background p-3">
              <p className="font-semibold text-green-700 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Green = Complete
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Control is built, evidence exists, and it's been tested. No action needed from you.
              </p>
            </div>
            <div className="rounded-md border bg-background p-3">
              <p className="font-semibold text-yellow-700 flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> Yellow = In Progress
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Technology works, but missing formal evidence (test result, screenshot, or signed policy).
                Moves to green once evidence is collected during the SOC 2 audit window.
              </p>
            </div>
            <div className="rounded-md border bg-background p-3">
              <p className="font-semibold text-muted-foreground flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" /> Gray = Planned
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Scheduled for the next phase. Not required for HIPAA — only for SOC 2 Type II certification.
              </p>
            </div>
          </div>
          <p className="pt-2 border-t">
            <strong>Bottom line:</strong> 72% Security doesn't mean you're at risk. It means we're building toward
            an optional SOC 2 audit (a vendor trust certification). For your agency's HIPAA legal requirements,
            see the green HIPAA Readiness card above.
          </p>
        </AlertDescription>
      </Alert>

      {/* SOC 2 Type II: honest in-progress score, separate framework */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                SOC 2 Type II Readiness
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="text-xs">
                      This score reflects FocusOS's vendor readiness for an optional SOC 2 audit —
                      it is NOT your agency's HIPAA compliance score. Your HIPAA score is shown above.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </h2>
              <p className="text-sm text-foreground">
                {completedItems} of {totalItems.length} controls implemented · Optional certification, target audit window Q4 2026
              </p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-primary">{overallProgress}%</p>
              <Badge variant={overallProgress >= 80 ? "default" : "secondary"}>
                {overallProgress >= 80 ? "Audit Ready" : "In Progress"}
              </Badge>
            </div>
          </div>
          <Progress value={overallProgress} className="h-3" />
          <p className="text-xs text-muted-foreground mt-3">
            SOC 2 Type II requires 6–12 months of audited evidence from an independent CPA firm.
            Enterprise customers can request our latest readiness report and bridge letter.
          </p>
        </CardContent>
      </Card>

      {/* Category Tabs */}
      <Tabs defaultValue="Security">
        <TabsList className="flex flex-wrap h-auto gap-1">
          {SOC2_CATEGORIES.map(cat => (
            <TabsTrigger key={cat.name} value={cat.name} className="flex items-center gap-1.5">
              <cat.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{cat.name}</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className="ml-1 text-xs cursor-help">{cat.progress}%</Badge>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">
                    FocusOS vendor readiness for the {cat.name} trust principle.
                    Not your agency's HIPAA score.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TabsTrigger>
          ))}
        </TabsList>

        {SOC2_CATEGORIES.map(cat => (
          <TabsContent key={cat.name} value={cat.name}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <cat.icon className="h-5 w-5 text-primary" />
                      {cat.name}
                    </CardTitle>
                    <CardDescription>{cat.items.length} controls tracked</CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{cat.progress}%</p>
                    <Progress value={cat.progress} className="w-32 h-2" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {cat.items.map((item, i) => {
                  const StatusIcon = statusIcons[item.status].icon;
                  const tooltipText =
                    item.status === "complete"
                      ? "Built, evidence collected, and tested. No further action needed."
                      : item.status === "in-progress"
                      ? "Technology is implemented. Moves to Complete once formal evidence (test result, screenshot, or signed policy) is logged during the SOC 2 audit window."
                      : "Scheduled for a future phase. Not required for HIPAA — only for SOC 2 Type II certification.";
                  return (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                      <StatusIcon className={`h-5 w-5 mt-0.5 ${statusIcons[item.status].color}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">{item.title}</p>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge
                                variant={item.status === "complete" ? "default" : item.status === "in-progress" ? "secondary" : "outline"}
                                className="text-xs cursor-help"
                              >
                                {item.status === "complete" ? "Complete" : item.status === "in-progress" ? "In Progress" : "Planned"}
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">{tooltipText}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <p className="text-sm text-foreground mt-0.5">{item.description}</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
    </TooltipProvider>
  );
}
