import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Clock, ShieldCheck, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface RiskAssessmentCardProps {
  riskLevel: "high" | "medium" | "low";
}

const riskConfig = {
  high: {
    score: 35,
    accent: "text-rose-400",
    progressColor: "[&>div]:bg-gradient-to-r [&>div]:from-rose-500 [&>div]:to-pink-500",
    badgeBg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    title: "Elevated Risk",
    subtitle: "Immediate action needed",
    description: "Address critical gaps to avoid citations and penalties.",
    Icon: AlertTriangle,
    TrendIcon: TrendingDown,
    trendLabel: "Declining",
    trendColor: "text-rose-400",
    areas: [
      { label: "Policy & Procedures", value: 40 },
      { label: "Staff Training", value: 25 },
      { label: "Incident Reporting", value: 30 },
    ],
  },
  medium: {
    score: 68,
    accent: "text-amber-400",
    progressColor: "[&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-orange-500",
    badgeBg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    title: "Moderate Risk",
    subtitle: "Some areas need attention",
    description: "Review flagged items to maintain compliance standards.",
    Icon: Clock,
    TrendIcon: Minus,
    trendLabel: "Stable",
    trendColor: "text-amber-400",
    areas: [
      { label: "Policy & Procedures", value: 75 },
      { label: "Staff Training", value: 60 },
      { label: "Incident Reporting", value: 70 },
    ],
  },
  low: {
    score: 92,
    accent: "text-emerald-400",
    progressColor: "[&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-teal-500",
    badgeBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    title: "Low Risk",
    subtitle: "Compliance on track",
    description: "Your agency is well-positioned for survey readiness.",
    Icon: ShieldCheck,
    TrendIcon: TrendingUp,
    trendLabel: "Improving",
    trendColor: "text-emerald-400",
    areas: [
      { label: "Policy & Procedures", value: 95 },
      { label: "Staff Training", value: 88 },
      { label: "Incident Reporting", value: 92 },
    ],
  },
};

export function RiskAssessmentCard({ riskLevel }: RiskAssessmentCardProps) {
  const config = riskConfig[riskLevel];
  const { Icon, TrendIcon } = config;

  return (
    <Card className="h-full border-0 shadow-lg overflow-hidden flex flex-col bg-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              riskLevel === "high" ? "bg-rose-500/15" : riskLevel === "medium" ? "bg-amber-500/15" : "bg-emerald-500/15"
            )}>
              <Icon className={cn("h-5 w-5", config.accent)} />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">{config.title}</CardTitle>
              <p className="text-xs text-muted-foreground">{config.subtitle}</p>
            </div>
          </div>
          <Badge variant="outline" className={cn("text-[10px] font-medium border", config.badgeBg)}>
            <TrendIcon className="h-3 w-3 mr-1" />
            {config.trendLabel}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between gap-4 pt-0">
        {/* Score ring */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth="3"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                className={cn(
                  riskLevel === "high" ? "stroke-rose-500" : riskLevel === "medium" ? "stroke-amber-500" : "stroke-emerald-500"
                )}
                strokeWidth="3"
                strokeDasharray={`${config.score}, 100`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={cn("text-lg font-bold", config.accent)}>{config.score}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed flex-1">{config.description}</p>
        </div>

        {/* Breakdown bars */}
        <div className="space-y-2.5">
          {config.areas.map((area) => (
            <div key={area.label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">{area.label}</span>
                <span className={cn("text-[11px] font-semibold", config.accent)}>{area.value}%</span>
              </div>
              <Progress value={area.value} className={cn("h-1.5", config.progressColor)} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
