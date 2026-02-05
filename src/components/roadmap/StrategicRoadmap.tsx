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
  Zap
} from "lucide-react";

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  status: "completed" | "in-progress" | "planned";
  progress: number;
  impact: string;
  icon: React.ReactNode;
  eta?: string;
}

const roadmapItems: RoadmapItem[] = [
  {
    id: "native-mobile",
    title: "Native Mobile App (iOS & Android)",
    description: "Full native app with offline sync, push notifications, and biometric login",
    status: "in-progress",
    progress: 85,
    impact: "+3 competitive points",
    icon: <Smartphone className="h-5 w-5" />,
    eta: "Q1 2026"
  },
  {
    id: "odjfs-integration",
    title: "ODJFS/ODH Home Health Integration",
    description: "ODH licensure tracking, MCO credentialing, and ODJFS compliance calendar",
    status: "completed",
    progress: 100,
    impact: "+2 competitive points",
    icon: <Building2 className="h-5 w-5" />
  },
  {
    id: "payroll-integration",
    title: "Payroll System Integrations",
    description: "Direct sync with ADP, Gusto, Paychex, and QuickBooks Payroll",
    status: "in-progress",
    progress: 75,
    impact: "+2 competitive points",
    icon: <CreditCard className="h-5 w-5" />,
    eta: "Q1 2026"
  },
  {
    id: "county-board-b2b",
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
    title: "AI Compliance Agent",
    description: "Autonomous compliance monitoring with proactive alerts and auto-remediation suggestions",
    status: "completed",
    progress: 100,
    impact: "Deployed",
    icon: <Zap className="h-5 w-5" />
  },
  {
    id: "dsp-data-moat",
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
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 mb-1">
                    <h4 className="font-medium text-sm sm:text-base">{item.title}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={`${statusColors[item.status]} text-[10px]`}>
                        {statusLabels[item.status]}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] whitespace-nowrap">
                        {item.impact}
                      </Badge>
                      {item.eta && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5 whitespace-nowrap">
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
