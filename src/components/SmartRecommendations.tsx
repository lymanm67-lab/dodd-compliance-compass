import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Lightbulb, 
  ArrowRight, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Target,
  Calendar,
  ClipboardCheck,
  GraduationCap,
  Award,
  Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";

interface Recommendation {
  id: string;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  action: string;
  href: string;
  icon: React.ReactNode;
  reason: string;
}

interface SmartRecommendationsProps {
  siteVisitDate?: Date | null;
  sitePrepProgress?: number;
  gamePlanProgress?: number;
  certificationsDue?: number;
  snapshotCompleted?: boolean;
  compact?: boolean;
}

export default function SmartRecommendations({
  siteVisitDate,
  sitePrepProgress = 0,
  gamePlanProgress = 0,
  certificationsDue = 0,
  snapshotCompleted = false,
  compact = false,
}: SmartRecommendationsProps) {
  const recommendations = useMemo(() => {
    const recs: Recommendation[] = [];
    const daysUntilVisit = siteVisitDate
      ? Math.ceil((siteVisitDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : null;

    // Priority 1: No snapshot completed
    if (!snapshotCompleted) {
      recs.push({
        id: "snapshot",
        priority: "high",
        title: "Complete Your Compliance Snapshot",
        description: "Get a baseline assessment of your current compliance status",
        action: "Start Snapshot",
        href: "/snapshot",
        icon: <Target className="h-5 w-5" />,
        reason: "First step to understanding your compliance gaps",
      });
    }

    // Priority 2: Site visit approaching with low prep
    if (daysUntilVisit !== null && daysUntilVisit <= 30 && sitePrepProgress < 50) {
      recs.push({
        id: "site-prep-urgent",
        priority: "high",
        title: "Accelerate Site Prep",
        description: `Only ${daysUntilVisit} days until your visit with ${sitePrepProgress}% prep complete`,
        action: "Continue Prep",
        href: "/site-prep",
        icon: <AlertTriangle className="h-5 w-5" />,
        reason: `${50 - sitePrepProgress}% more prep needed before visit`,
      });
    }

    // Priority 3: Certifications expiring
    if (certificationsDue > 0) {
      recs.push({
        id: "certifications",
        priority: certificationsDue >= 3 ? "high" : "medium",
        title: `${certificationsDue} Certification${certificationsDue > 1 ? "s" : ""} Need Attention`,
        description: "Staff certifications are expiring or expired",
        action: "Review Certifications",
        href: "/certifications",
        icon: <Award className="h-5 w-5" />,
        reason: "Expired certifications can result in citations",
      });
    }

    // Priority 4: Game plan progress
    if (snapshotCompleted && gamePlanProgress < 100) {
      const phase = gamePlanProgress < 25 ? "Phase 1" : gamePlanProgress < 50 ? "Phase 2" : gamePlanProgress < 75 ? "Phase 3" : "Phase 4";
      recs.push({
        id: "game-plan",
        priority: daysUntilVisit && daysUntilVisit <= 14 ? "high" : "medium",
        title: `Continue ${phase} of Game Plan`,
        description: `You're ${gamePlanProgress}% through your 30-day preparation`,
        action: "Continue Plan",
        href: "/game-plan",
        icon: <Calendar className="h-5 w-5" />,
        reason: "Systematic preparation increases success rate",
      });
    }

    // Priority 5: Site prep not started
    if (snapshotCompleted && sitePrepProgress === 0) {
      recs.push({
        id: "site-prep-start",
        priority: "medium",
        title: "Start Site Prep Checklist",
        description: "Begin preparing your physical environment and documentation",
        action: "Start Checklist",
        href: "/site-prep",
        icon: <ClipboardCheck className="h-5 w-5" />,
        reason: "Address gaps identified in your snapshot",
      });
    }

    // Priority 6: Training recommendations
    if (sitePrepProgress >= 50 && gamePlanProgress >= 25) {
      recs.push({
        id: "training",
        priority: "low",
        title: "Review Staff Training Status",
        description: "Ensure all required trainings are current",
        action: "View Training",
        href: "/training",
        icon: <GraduationCap className="h-5 w-5" />,
        reason: "Training is often reviewed during surveys",
      });
    }

    // Priority 7: Peer review (if site prep is high)
    if (sitePrepProgress >= 75) {
      recs.push({
        id: "peer-review",
        priority: "medium",
        title: "Schedule a Peer Review",
        description: "Have a colleague do a mock survey before the real thing",
        action: "Open Scoring Sheet",
        href: "/game-plan",
        icon: <CheckCircle2 className="h-5 w-5" />,
        reason: "Fresh eyes catch things you might miss",
      });
    }

    return recs.slice(0, compact ? 3 : 5);
  }, [siteVisitDate, sitePrepProgress, gamePlanProgress, certificationsDue, snapshotCompleted]);

  const priorityColors = {
    high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  };

  if (recommendations.length === 0) {
    return (
      <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
        <CardContent className="flex items-center gap-3 py-4">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
          <div>
            <p className="font-medium text-green-800 dark:text-green-400">You're on track!</p>
            <p className="text-sm text-green-600 dark:text-green-500">
              Keep up the great work on your compliance journey.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Smart Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {recommendations.map((rec) => (
            <Link
              key={rec.id}
              to={rec.href}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-2">
                <Badge className={`${priorityColors[rec.priority]} text-[10px] px-1.5`}>
                  {rec.priority}
                </Badge>
                <span className="text-sm font-medium">{rec.title}</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Smart Recommendations
        </CardTitle>
        <CardDescription>
          AI-powered suggestions based on your current progress
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
          >
            <div className={`p-2 rounded-lg ${priorityColors[rec.priority]}`}>
              {rec.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium">{rec.title}</h4>
                <Badge className={`${priorityColors[rec.priority]} text-[10px]`}>
                  {rec.priority}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
              <p className="text-xs text-muted-foreground italic flex items-center gap-1">
                <Lightbulb className="h-3 w-3" />
                {rec.reason}
              </p>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link to={rec.href}>
                {rec.action}
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
