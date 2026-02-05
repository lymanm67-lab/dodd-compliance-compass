import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Smartphone, 
  Building2, 
  CreditCard, 
  Users, 
  Rocket, 
  CheckCircle2,
  Clock,
  Zap,
  LayoutDashboard,
  CalendarCheck,
  MapPin,
  Upload,
  Bell,
  MessageSquare,
  FileText,
  Gift
} from "lucide-react";

type Priority = "critical" | "high" | "medium";
type Effort = "low" | "medium" | "high";

interface RoadmapItem {
  id: string;
  rank: number;
  title: string;
  description: string;
  status: "completed" | "in-progress" | "planned";
  progress: number;
  impact: string;
  icon: React.ReactNode;
  eta?: string;
  priority?: Priority;
  effort?: Effort;
}

const priorityColors: Record<Priority, string> = {
  critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  high: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  medium: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
};

const effortLabels: Record<Effort, string> = {
  low: "Low Effort",
  medium: "Medium Effort",
  high: "High Effort",
};

const roadmapItems: RoadmapItem[] = [
  {
    id: "role-onboarding",
    rank: 1,
    title: "Role-Based Onboarding Wizard",
    description: "Filter 90+ pages by provider type — surface only what matters to each user from day one",
    status: "planned",
    progress: 15,
    impact: "Drives retention",
    icon: <LayoutDashboard className="h-5 w-5" />,
    eta: "Q1 2026",
    priority: "critical",
    effort: "medium",
  },
  {
    id: "daily-digest",
    rank: 2,
    title: '"Today" Daily Digest Widget',
    description: "Tasks due, expiring certs, pending clock-ins, and compliance alerts on the Command Center",
    status: "planned",
    progress: 10,
    impact: "Drives daily use",
    icon: <CalendarCheck className="h-5 w-5" />,
    eta: "Q1 2026",
    priority: "critical",
    effort: "medium",
  },
  {
    id: "native-mobile",
    rank: 3,
    title: "Native Mobile App (iOS & Android)",
    description: "Full native app with offline sync, push notifications, and biometric login",
    status: "in-progress",
    progress: 85,
    impact: "+3 competitive points",
    icon: <Smartphone className="h-5 w-5" />,
    eta: "Q1 2026",
    priority: "critical",
    effort: "medium",
  },
  {
    id: "indiana-module",
    rank: 4,
    title: "Indiana Regulatory Module (FSSA/BDDS)",
    description: "FSSA/BDDS rules, CIH/FSW/A&D waiver types, and IAC code mappings for Phase 1 expansion",
    status: "planned",
    progress: 20,
    impact: "Phase 1 expansion",
    icon: <MapPin className="h-5 w-5" />,
    eta: "Q3 2026",
    priority: "high",
    effort: "high",
  },
  {
    id: "csv-import",
    rank: 5,
    title: "CSV/Excel Bulk Import",
    description: "Import client rosters, staff records, and certification data in bulk from spreadsheets",
    status: "planned",
    progress: 0,
    impact: "Reduces onboarding friction",
    icon: <Upload className="h-5 w-5" />,
    eta: "Q2 2026",
    priority: "high",
    effort: "medium",
  },
  {
    id: "push-notifications",
    rank: 6,
    title: "Push Notifications",
    description: "Real-time alerts for compliance deadlines, certification expirations, and MUI follow-ups",
    status: "planned",
    progress: 5,
    impact: "Prevents missed deadlines",
    icon: <Bell className="h-5 w-5" />,
    eta: "Q2 2026",
    priority: "high",
    effort: "medium",
  },
  {
    id: "payroll-integration",
    rank: 7,
    title: "Activate Payroll API (QuickBooks/Gusto)",
    description: "Live OAuth-based data sync with QuickBooks and Gusto for real payroll integration",
    status: "in-progress",
    progress: 75,
    impact: "+2 competitive points",
    icon: <CreditCard className="h-5 w-5" />,
    eta: "Q1 2026",
    priority: "high",
    effort: "high",
  },
  {
    id: "community-forum",
    rank: 8,
    title: "Provider Community Forum",
    description: "Peer-to-peer Q&A, resource sharing, and best-practice discussions for Ohio providers",
    status: "planned",
    progress: 0,
    impact: "Network effect & retention",
    icon: <MessageSquare className="h-5 w-5" />,
    eta: "Q3 2026",
    priority: "medium",
    effort: "medium",
  },
  {
    id: "weekly-report",
    rank: 9,
    title: "Scheduled Compliance Report PDF",
    description: "Automated weekly compliance summary emailed to the agency owner every Monday",
    status: "planned",
    progress: 0,
    impact: "Executive visibility",
    icon: <FileText className="h-5 w-5" />,
    eta: "Q2 2026",
    priority: "medium",
    effort: "low",
  },
  {
    id: "referral-program",
    rank: 10,
    title: "Referral Program",
    description: "Provider-to-provider incentivized referrals with tracking and reward tiers",
    status: "planned",
    progress: 0,
    impact: "Organic growth engine",
    icon: <Gift className="h-5 w-5" />,
    eta: "Q3 2026",
    priority: "medium",
    effort: "low",
  },
  // Completed milestones
  {
    id: "odjfs-integration",
    rank: 99,
    title: "ODJFS/ODH Home Health Integration",
    description: "ODH licensure tracking, MCO credentialing, and ODJFS compliance calendar",
    status: "completed",
    progress: 100,
    impact: "Deployed",
    icon: <Building2 className="h-5 w-5" />
  },
  {
    id: "county-board-b2b",
    rank: 99,
    title: "County Board Partnership Portal",
    description: "B2B2C channel with county board dashboards and provider directories",
    status: "in-progress",
    progress: 60,
    impact: "+1 competitive point",
    icon: <Users className="h-5 w-5" />,
    eta: "Q2 2026"
  },
  {
    id: "ai-compliance-agent",
    rank: 99,
    title: "AI Compliance Agent",
    description: "Autonomous compliance monitoring with proactive alerts and auto-remediation suggestions",
    status: "completed",
    progress: 100,
    impact: "Deployed",
    icon: <Zap className="h-5 w-5" />
  },
  {
    id: "dsp-data-moat",
    rank: 99,
    title: "DSP Compensation Benchmarks",
    description: "Proprietary wage and benefit data across all Ohio regions",
    status: "completed",
    progress: 100,
    impact: "Deployed",
    icon: <CheckCircle2 className="h-5 w-5" />
  }
];

const statusColors = {
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  "in-progress": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  planned: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
};

const statusLabels = {
  completed: "Completed",
  "in-progress": "In Progress",
  planned: "Planned"
};

export default function StrategicRoadmap() {
  const completedCount = roadmapItems.filter(i => i.status === "completed").length;
  const totalPoints = roadmapItems.reduce((acc, item) => {
    if (item.status === "completed") return acc;
    const match = item.impact.match(/\+(\d+)/);
    return acc + (match ? parseInt(match[1]) : 0);
  }, 0);
  
  const currentScore = 97; // Updated: ODH/ODJFS integration complete (+3 from ODH licenses, MCO credentialing, compliance calendar)
  const projectedScore = currentScore + totalPoints;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-primary" />
              Strategic Roadmap to 100/100
            </CardTitle>
            <CardDescription>
              Platform enhancements driving competitive superiority
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{currentScore}/100</div>
            <div className="text-xs text-muted-foreground">
              → {projectedScore}/100 projected
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
          <div className="flex-1">
            <div className="text-sm font-medium mb-1">Roadmap Completion</div>
            <Progress value={(completedCount / roadmapItems.length) * 100} className="h-2" />
          </div>
          <div className="text-sm text-muted-foreground">
            {completedCount}/{roadmapItems.length} milestones
          </div>
        </div>

        <div className="space-y-3">
          {roadmapItems.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className={`p-2 rounded-lg shrink-0 ${statusColors[item.status]}`}>
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="mb-1">
                    <h4 className="font-medium text-sm sm:text-base mb-1.5">{item.title}</h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {item.rank <= 10 && (
                        <Badge variant="outline" className="text-[10px] font-bold">
                          #{item.rank}
                        </Badge>
                      )}
                      <Badge className={`${statusColors[item.status]} text-[10px]`}>
                        {statusLabels[item.status]}
                      </Badge>
                      {item.priority && (
                        <Badge className={`${priorityColors[item.priority]} text-[10px]`}>
                          {item.priority === "critical" ? "🔴 Critical" : item.priority === "high" ? "🟡 High" : "🟢 Medium"}
                        </Badge>
                      )}
                      {item.effort && (
                        <Badge variant="outline" className="text-[10px]">
                          {effortLabels[item.effort]}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-[10px]">
                        {item.impact}
                      </Badge>
                      {item.eta && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {item.eta}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2">{item.description}</p>
                  {item.status !== "completed" && (
                    <div className="flex items-center gap-3">
                      <Progress value={item.progress} className="flex-1 h-1.5" />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {item.progress}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
