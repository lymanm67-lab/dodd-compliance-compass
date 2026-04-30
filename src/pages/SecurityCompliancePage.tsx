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

const SOC2_CATEGORIES = [
  {
    name: "Security",
    icon: Shield,
    progress: 72,
    items: [
      { title: "Access Control Policies", status: "complete", description: "Role-based access with RLS policies on all database tables" },
      { title: "Multi-Factor Authentication", status: "in-progress", description: "Email OTP implemented, TOTP authenticator planned" },
      { title: "Encryption at Rest", status: "complete", description: "AES-256 encryption via cloud infrastructure" },
      { title: "Encryption in Transit", status: "complete", description: "TLS 1.3 on all connections" },
      { title: "Vulnerability Scanning", status: "in-progress", description: "Automated dependency scanning configured" },
      { title: "Incident Response Plan", status: "planned", description: "Documented IR procedures needed" },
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
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Security & Compliance</h1>
          <p className="text-muted-foreground">HIPAA safeguards, BAA, and SOC 2 Type II readiness</p>
        </div>
      </div>

      {/* HIPAA: 100% — the framework that legally matters for PHI */}
      <HIPAAReadinessCard />

      {/* BAA: explainer + request flow */}
      <BAASection />

      {/* SOC 2 Type II: honest in-progress score, separate framework */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold">SOC 2 Type II Readiness</h2>
              <p className="text-sm text-muted-foreground">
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
              <Badge variant="outline" className="ml-1 text-xs">{cat.progress}%</Badge>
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
                  return (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                      <StatusIcon className={`h-5 w-5 mt-0.5 ${statusIcons[item.status].color}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{item.title}</p>
                          <Badge variant={item.status === "complete" ? "default" : item.status === "in-progress" ? "secondary" : "outline"} className="text-xs">
                            {item.status === "complete" ? "Complete" : item.status === "in-progress" ? "In Progress" : "Planned"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5">{item.description}</p>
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
  );
}
