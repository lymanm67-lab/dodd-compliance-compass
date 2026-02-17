import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  FileCheck, 
  Users, 
  CreditCard,
  Clock,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";

interface IntegrationModule {
  id: string;
  name: string;
  description: string;
  status: "live" | "beta" | "development" | "planned";
  progress: number;
  icon: React.ReactNode;
  href: string;
}

const odhModules: IntegrationModule[] = [
  {
    id: "licensure-tracking",
    name: "ODH Licensure Tracking",
    description: "Track home health licensure status, renewals, and compliance requirements",
    status: "live",
    progress: 100,
    icon: <FileCheck className="h-5 w-5" />,
    href: "/odh-licensure"
  },
  {
    id: "mco-credentialing",
    name: "MCO Credentialing Status",
    description: "Monitor credentialing progress with Buckeye, CareSource, Molina, and more",
    status: "live",
    progress: 100,
    icon: <Users className="h-5 w-5" />,
    href: "/mco-credentialing"
  },
  {
    id: "odjfs-compliance",
    name: "ODJFS Compliance Calendar",
    description: "Automated reminders for ODJFS, ODH, and ODM reporting deadlines",
    status: "live",
    progress: 100,
    icon: <Clock className="h-5 w-5" />,
    href: "/odjfs-compliance"
  },
  {
    id: "ots-tracking",
    name: "DODD Outcome Tracking (OTS)",
    description: "Prepare OTS reports — PPCE status, employment, community engagement, and day services",
    status: "live",
    progress: 100,
    icon: <FileCheck className="h-5 w-5" />,
    href: "/ots-tracking"
  },
  {
    id: "odm-billing",
    name: "ODM Billing Integration",
    description: "Direct claim submission and remittance tracking with Ohio Medicaid",
    status: "development",
    progress: 45,
    icon: <CreditCard className="h-5 w-5" />,
    href: "/billing"
  }
];

const statusConfig = {
  live: { label: "Live", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  beta: { label: "Beta", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  development: { label: "In Development", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  planned: { label: "Planned", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" }
};

export default function ODHIntegrationStatus() {
  const liveCount = odhModules.filter(m => m.status === "live" || m.status === "beta").length;
  const overallProgress = Math.round(odhModules.reduce((acc, m) => acc + m.progress, 0) / odhModules.length);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Ohio Home Health Integration
            </CardTitle>
            <CardDescription>
              ODH, ODJFS, and ODM compliance tracking for home health providers
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-sm">
            {liveCount}/{odhModules.length} modules active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Integration Progress</span>
            <span className="text-sm text-muted-foreground">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        <div className="space-y-3">
          {odhModules.map((module) => {
            const config = statusConfig[module.status];
            
            return (
              <Link
                key={module.id}
                to={module.href}
                className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className={`p-2 rounded-lg ${config.color}`}>
                  {module.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className="font-medium">{module.name}</h4>
                    <Badge className={`${config.color} text-[10px]`}>
                      {config.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{module.description}</p>
                  {module.status !== "live" && (
                    <div className="flex items-center gap-4">
                      <Progress value={module.progress} className="flex-1 h-1.5" />
                      <span className="text-xs text-muted-foreground">{module.progress}%</span>
                    </div>
                  )}
                </div>
                {module.status === "live" ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                ) : (
                  <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                )}
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
