import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Camera,
  ClipboardCheck,
  Calendar,
  GraduationCap,
  Award,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Circle,
} from "lucide-react";

interface JourneyStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  checkComplete: () => boolean;
}

interface SuccessJourneyProps {
  variant?: "compact" | "full";
  showTitle?: boolean;
  currentStep?: string;
}

export function SuccessJourney({ 
  variant = "full", 
  showTitle = true,
  currentStep 
}: SuccessJourneyProps) {
  const location = useLocation();
  
  const journeySteps: JourneyStep[] = useMemo(() => [
    {
      id: "snapshot",
      title: "Assess",
      description: "Take Compliance Snapshot",
      icon: Camera,
      href: "/snapshot",
      checkComplete: () => {
        const results = localStorage.getItem("complianceResults");
        return !!results;
      },
    },
    {
      id: "site-prep",
      title: "Prepare",
      description: "Complete Site Prep Checklist",
      icon: ClipboardCheck,
      href: "/site-prep",
      checkComplete: () => {
        const states = localStorage.getItem("sitePrepStates");
        if (!states) return false;
        try {
          const parsed = JSON.parse(states);
          const completed = parsed.filter((s: { status: string }) => s.status === "done").length;
          return completed >= 20; // Consider "complete" at 50%+ of typical items
        } catch {
          return false;
        }
      },
    },
    {
      id: "game-plan",
      title: "Plan",
      description: "Follow 30-Day Game Plan",
      icon: Calendar,
      href: "/game-plan",
      checkComplete: () => {
        const progress = localStorage.getItem("gamePlanProgress");
        if (!progress) return false;
        try {
          const parsed = JSON.parse(progress);
          return (parsed.completedTasks?.length || 0) >= 20;
        } catch {
          return false;
        }
      },
    },
    {
      id: "training",
      title: "Train",
      description: "Complete Staff Training",
      icon: GraduationCap,
      href: "/training",
      checkComplete: () => {
        const statuses = localStorage.getItem("trainingStatuses");
        if (!statuses) return false;
        try {
          const parsed = JSON.parse(statuses);
          return parsed.length >= 5;
        } catch {
          return false;
        }
      },
    },
    {
      id: "certifications",
      title: "Certify",
      description: "Track Certifications",
      icon: Award,
      href: "/certifications",
      checkComplete: () => {
        // Check if user has tracked any certifications
        return false; // This would need DB check for accurate status
      },
    },
    {
      id: "success",
      title: "Success",
      description: "Audit-Ready Status",
      icon: Trophy,
      href: "/analytics",
      checkComplete: () => {
        // All previous steps complete
        return false;
      },
    },
  ], []);

  const completedSteps = journeySteps.filter(step => step.checkComplete()).length;
  const progressPercent = Math.round((completedSteps / journeySteps.length) * 100);
  
  const activeStepIndex = useMemo(() => {
    if (currentStep) {
      return journeySteps.findIndex(s => s.id === currentStep);
    }
    // Find current step based on route
    const path = location.pathname;
    if (path.includes("snapshot")) return 0;
    if (path.includes("site-prep")) return 1;
    if (path.includes("game-plan")) return 2;
    if (path.includes("training")) return 3;
    if (path.includes("certification")) return 4;
    return -1;
  }, [currentStep, location.pathname, journeySteps]);

  // Find the next incomplete step
  const nextStepIndex = journeySteps.findIndex(step => !step.checkComplete());

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {journeySteps.map((step, index) => {
          const isComplete = step.checkComplete();
          const isActive = index === activeStepIndex;
          const isNext = index === nextStepIndex;
          const Icon = step.icon;
          
          return (
            <Link
              key={step.id}
              to={step.href}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : isComplete
                  ? "bg-muted/60 text-muted-foreground line-through"
                  : isNext
                  ? "bg-accent text-accent-foreground ring-2 ring-accent ring-offset-1"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {isComplete ? (
                <CheckCircle2 className="h-3 w-3 text-traffic-green" />
              ) : (
                <Icon className="h-3 w-3" />
              )}
              {isComplete ? "Done" : step.title}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
      <CardContent className="py-6">
        {showTitle && (
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Trophy className="h-5 w-5 text-accent" />
                Your Path to Audit Success
              </h3>
              <p className="text-sm text-muted-foreground">
                Follow these steps to become fully compliant
              </p>
            </div>
            <Badge variant="outline" className="text-primary">
              {completedSteps}/{journeySteps.length} Complete
            </Badge>
          </div>
        )}
        
        <Progress value={progressPercent} className="h-2 mb-6" />
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {journeySteps.map((step, index) => {
            const isComplete = step.checkComplete();
            const isActive = index === activeStepIndex;
            const isNext = index === nextStepIndex;
            const Icon = step.icon;
            
            return (
              <Link
                key={step.id}
                to={step.href}
                className={cn(
                  "relative flex flex-col items-center text-center p-4 rounded-xl transition-all",
                  isActive && !isComplete
                    ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                    : isComplete
                    ? "bg-muted/40 text-muted-foreground opacity-60"
                    : isNext
                    ? "bg-gradient-to-br from-accent/20 to-primary/20 text-foreground border-2 border-accent shadow-lg shadow-accent/20 ring-2 ring-accent/30"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                )}
              >
                {/* Connector line */}
                {index < journeySteps.length - 1 && (
                  <div className={cn(
                    "hidden lg:block absolute top-1/2 -right-2 w-4 h-0.5",
                    isComplete ? "bg-muted-foreground/30" : "bg-border"
                  )} />
                )}
                
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-2",
                  isActive && !isComplete
                    ? "bg-primary-foreground/20"
                    : isComplete
                    ? "bg-traffic-green/20"
                    : isNext
                    ? "bg-accent/30"
                    : "bg-background"
                )}>
                  {isComplete ? (
                    <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                
                <span className={cn(
                  "font-semibold text-sm",
                  isComplete && "line-through"
                )}>{step.title}</span>
                <span className="text-xs opacity-80 line-clamp-2">{step.description}</span>
                
                {isComplete && (
                  <Badge variant="outline" className="absolute -top-2 -right-2 bg-muted text-muted-foreground text-xs border-muted-foreground/30">
                    Done
                  </Badge>
                )}
                
                {isNext && (
                  <Badge className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs animate-pulse">
                    Next Step
                  </Badge>
                )}
              </Link>
            );
          })}
        </div>
        
        {completedSteps < journeySteps.length && (
          <div className="mt-4 pt-4 border-t text-center">
            <Link 
              to={journeySteps[completedSteps]?.href || "/snapshot"}
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Continue your journey: {journeySteps[completedSteps]?.description}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
