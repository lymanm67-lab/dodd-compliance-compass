import { useMemo, useState, useEffect, useCallback } from "react";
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
}

interface SuccessJourneyProps {
  variant?: "compact" | "full";
  showTitle?: boolean;
  currentStep?: string;
}

// Helper functions to check completion status
const checkSnapshotComplete = () => !!localStorage.getItem("complianceResults");

const checkSitePrepComplete = () => {
  const states = localStorage.getItem("sitePrepStates");
  if (!states) return false;
  try {
    const parsed = JSON.parse(states);
    const completed = parsed.filter((s: { status: string }) => s.status === "done").length;
    return completed >= 20;
  } catch {
    return false;
  }
};

const checkGamePlanComplete = () => {
  const progress = localStorage.getItem("gamePlanProgress");
  if (!progress) return false;
  try {
    const parsed = JSON.parse(progress);
    return (parsed.completedTasks?.length || 0) >= 20;
  } catch {
    return false;
  }
};

const checkTrainingComplete = () => {
  const statuses = localStorage.getItem("trainingStatuses");
  if (!statuses) return false;
  try {
    const parsed = JSON.parse(statuses);
    return parsed.length >= 5;
  } catch {
    return false;
  }
};

export function SuccessJourney({ 
  variant = "full", 
  showTitle = true,
  currentStep 
}: SuccessJourneyProps) {
  const location = useLocation();
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Force refresh on mount and when storage changes
  useEffect(() => {
    const handleRefresh = () => setRefreshKey(k => k + 1);
    
    // Listen for storage events (cross-tab)
    window.addEventListener("storage", handleRefresh);
    
    // Listen for custom snapshot completed event (same-tab)
    window.addEventListener("snapshotCompleted", handleRefresh);
    
    // Also refresh on focus (same-tab localStorage changes)
    window.addEventListener("focus", handleRefresh);
    
    // Refresh on route change
    setRefreshKey(k => k + 1);
    
    return () => {
      window.removeEventListener("storage", handleRefresh);
      window.removeEventListener("snapshotCompleted", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, [location.pathname]);
  
  const journeySteps: JourneyStep[] = useMemo(() => [
    {
      id: "snapshot",
      title: "Assess",
      description: "Take Compliance Snapshot",
      icon: Camera,
      href: "/snapshot",
    },
    {
      id: "site-prep",
      title: "Prepare",
      description: "Complete Site Prep Checklist",
      icon: ClipboardCheck,
      href: "/site-prep",
    },
    {
      id: "game-plan",
      title: "Plan",
      description: "Follow 30-Day Game Plan",
      icon: Calendar,
      href: "/game-plan",
    },
    {
      id: "training",
      title: "Train",
      description: "Complete Staff Training",
      icon: GraduationCap,
      href: "/training",
    },
    {
      id: "certifications",
      title: "Certify",
      description: "Track Certifications",
      icon: Award,
      href: "/certifications",
    },
    {
      id: "success",
      title: "Success",
      description: "Audit-Ready Status",
      icon: Trophy,
      href: "/analytics",
    },
  ], []);

  // Check completion status with refreshKey dependency to force re-evaluation
  const completionStatus = useMemo(() => {
    // refreshKey forces this to re-evaluate
    void refreshKey;
    return {
      snapshot: checkSnapshotComplete(),
      "site-prep": checkSitePrepComplete(),
      "game-plan": checkGamePlanComplete(),
      training: checkTrainingComplete(),
      certifications: false,
      success: false,
    };
  }, [refreshKey]);

  const isComplete = useCallback((stepId: string) => {
    return completionStatus[stepId as keyof typeof completionStatus] ?? false;
  }, [completionStatus]);

  const completedSteps = journeySteps.filter(step => isComplete(step.id)).length;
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
  const nextStepIndex = journeySteps.findIndex(step => !isComplete(step.id));

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {journeySteps.map((step, index) => {
          const stepComplete = isComplete(step.id);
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
                  : stepComplete
                  ? "bg-muted/60 text-muted-foreground line-through"
                  : isNext
                  ? "bg-accent text-accent-foreground ring-2 ring-accent ring-offset-1"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {stepComplete ? (
                <CheckCircle2 className="h-3 w-3 text-traffic-green" />
              ) : (
                <Icon className="h-3 w-3" />
              )}
              {stepComplete ? "Done" : step.title}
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
            const stepComplete = isComplete(step.id);
            const isActive = index === activeStepIndex;
            const isNext = index === nextStepIndex;
            const Icon = step.icon;
            
            return (
              <Link
                key={step.id}
                to={step.href}
                className={cn(
                  "relative flex flex-col items-center text-center p-4 rounded-xl transition-all",
                  isActive && !stepComplete
                    ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                    : stepComplete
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
                    stepComplete ? "bg-muted-foreground/30" : "bg-border"
                  )} />
                )}
                
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center mb-2",
                  isActive && !stepComplete
                    ? "bg-primary-foreground/20"
                    : stepComplete
                    ? "bg-traffic-green/20"
                    : isNext
                    ? "bg-accent/30"
                    : "bg-background"
                )}>
                  {stepComplete ? (
                    <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                
                <span className={cn(
                  "font-semibold text-sm",
                  stepComplete && "line-through"
                )}>{step.title}</span>
                <span className="text-xs opacity-80 line-clamp-2">{step.description}</span>
                
                {stepComplete && (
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
