import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RiskAssessmentCardProps {
  riskLevel: "high" | "medium" | "low";
}

const riskConfig = {
  high: {
    gradient: "bg-gradient-to-br from-rose-500/10 to-pink-500/5",
    bar: "bg-gradient-to-r from-rose-500 to-pink-500",
    iconBg: "bg-gradient-to-br from-rose-500 to-pink-600",
    textColor: "text-rose-400",
    title: "Action Required: Elevated Risk",
    description: "Current gaps could lead to citations, financial penalties, or staff burnout. Address red items first.",
    Icon: AlertTriangle,
  },
  medium: {
    gradient: "bg-gradient-to-br from-amber-500/10 to-orange-500/5",
    bar: "bg-gradient-to-r from-amber-500 to-orange-500",
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-600",
    textColor: "text-amber-400",
    title: "Attention Needed: Moderate Risk",
    description: "Some areas need attention to maintain compliance and quality of care. Review yellow items.",
    Icon: Clock,
  },
  low: {
    gradient: "bg-gradient-to-br from-emerald-500/10 to-teal-500/5",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600",
    textColor: "text-emerald-400",
    title: "Looking Good: Low Risk",
    description: "Your compliance posture supports quality care and reduces survey risk. Keep up the good work!",
    Icon: CheckCircle2,
  },
};

export function RiskAssessmentCard({ riskLevel }: RiskAssessmentCardProps) {
  const config = riskConfig[riskLevel];
  const { Icon } = config;

  return (
    <Card className={cn("h-full border-0 shadow-lg overflow-hidden flex flex-col", config.gradient)}>
      <div className={cn("h-1 flex-shrink-0", config.bar)} />
      <CardContent className="py-4 flex-1 flex items-center">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full">
          <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg", config.iconBg)}>
            <Icon className="h-7 w-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className={cn("font-semibold text-lg", config.textColor)}>{config.title}</h3>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
