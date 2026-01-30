import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  FileText,
  Star,
} from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { MilestoneCertificate } from "./MilestoneCertificate";

interface JourneyStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  points: number;
}

interface SuccessJourneyProps {
  variant?: "compact" | "full";
  showTitle?: boolean;
  currentStep?: string;
}

// Point values for each milestone
const MILESTONE_POINTS: Record<string, number> = {
  snapshot: 100,
  "site-prep": 200,
  "game-plan": 300,
  training: 250,
  certifications: 200,
  success: 500,
};

// Helper functions to check completion status
const checkSnapshotComplete = () => !!localStorage.getItem("complianceResults");

const checkSitePrepComplete = () => {
  // Check for explicit completion flag first (most reliable)
  if (localStorage.getItem("sitePrepComplete") === "true") return true;
  
  // Check localStorage key used by useLocalStorage hook
  const states = localStorage.getItem("sitePrepStates");
  if (states) {
    try {
      const parsed = JSON.parse(states);
      // Count completed items - threshold lowered for realistic completion
      const completed = parsed.filter((s: { status: string }) => s.status === "done").length;
      const total = parsed.length || 1;
      // Consider complete if 80%+ done OR at least 15 items completed
      if (completed >= 15 || (completed / total) >= 0.8) return true;
    } catch {
      // Continue to check other sources
    }
  }
  
  // Check legacy/alternate localStorage key from storage.ts
  const legacyStates = localStorage.getItem("fdc_sitePrep");
  if (legacyStates) {
    try {
      const parsed = JSON.parse(legacyStates);
      const completed = parsed.filter((s: { status: string }) => s.status === "done").length;
      const total = parsed.length || 1;
      if (completed >= 15 || (completed / total) >= 0.8) return true;
    } catch {
      // Continue
    }
  }
  
  return false;
};

const checkGamePlanComplete = () => {
  // Check explicit completion flag first
  if (localStorage.getItem("gamePlanComplete") === "true") return true;
  
  const progress = localStorage.getItem("gamePlanProgress");
  if (!progress) return false;
  try {
    const parsed = JSON.parse(progress);
    const completed = parsed.completedTasks?.length || 0;
    const total = parsed.totalTasks || 24; // Default to 24 tasks in game plan
    // Consider complete if 80%+ done OR at least 15 tasks completed
    return completed >= 15 || (completed / total) >= 0.8;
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

// Store achievement in localStorage
const saveAchievement = (stepId: string, stepTitle: string, stepDescription: string, points: number) => {
  const achievements = JSON.parse(localStorage.getItem("milestoneAchievements") || "[]");
  const existing = achievements.find((a: { id: string }) => a.id === stepId);
  if (!existing) {
    achievements.push({
      id: stepId,
      title: stepTitle,
      description: stepDescription,
      points,
      completedAt: new Date().toISOString(),
    });
    localStorage.setItem("milestoneAchievements", JSON.stringify(achievements));
  }
};

// Get celebrated milestones from localStorage
const getCelebratedMilestones = (): Set<string> => {
  const celebrated = localStorage.getItem("celebratedMilestones");
  return new Set(celebrated ? JSON.parse(celebrated) : []);
};

// Save celebrated milestone
const saveCelebratedMilestone = (stepId: string) => {
  const celebrated = getCelebratedMilestones();
  celebrated.add(stepId);
  localStorage.setItem("celebratedMilestones", JSON.stringify([...celebrated]));
};

export function SuccessJourney({ 
  variant = "full", 
  showTitle = true,
  currentStep 
}: SuccessJourneyProps) {
  const location = useLocation();
  const [refreshKey, setRefreshKey] = useState(0);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<JourneyStep | null>(null);
  const celebratedRef = useRef<Set<string>>(getCelebratedMilestones());
  
  // Force refresh on mount and when storage changes
  useEffect(() => {
    const handleRefresh = () => setRefreshKey(k => k + 1);
    
    // Listen for storage events (cross-tab)
    window.addEventListener("storage", handleRefresh);
    
    // Listen for custom completion events (same-tab)
    window.addEventListener("snapshotCompleted", handleRefresh);
    window.addEventListener("sitePrepCompleted", handleRefresh);
    
    // Also refresh on focus (same-tab localStorage changes)
    window.addEventListener("focus", handleRefresh);
    
    // Refresh on route change
    setRefreshKey(k => k + 1);
    
    return () => {
      window.removeEventListener("storage", handleRefresh);
      window.removeEventListener("snapshotCompleted", handleRefresh);
      window.removeEventListener("sitePrepCompleted", handleRefresh);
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
      points: MILESTONE_POINTS.snapshot,
    },
    {
      id: "site-prep",
      title: "Prepare",
      description: "Complete Site Prep Checklist",
      icon: ClipboardCheck,
      href: "/site-prep",
      points: MILESTONE_POINTS["site-prep"],
    },
    {
      id: "game-plan",
      title: "Plan",
      description: "Follow 90-Day Game Plan",
      icon: Calendar,
      href: "/game-plan",
      points: MILESTONE_POINTS["game-plan"],
    },
    {
      id: "training",
      title: "Train",
      description: "Complete Staff Training",
      icon: GraduationCap,
      href: "/training",
      points: MILESTONE_POINTS.training,
    },
    {
      id: "certifications",
      title: "Certify",
      description: "Track Certifications",
      icon: Award,
      href: "/certifications",
      points: MILESTONE_POINTS.certifications,
    },
    {
      id: "success",
      title: "Success",
      description: "Audit-Ready Status",
      icon: Trophy,
      href: "/analytics",
      points: MILESTONE_POINTS.success,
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

  // Celebrate newly completed milestones
  useEffect(() => {
    journeySteps.forEach((step) => {
      if (isComplete(step.id) && !celebratedRef.current.has(step.id)) {
        // Mark as celebrated
        celebratedRef.current.add(step.id);
        saveCelebratedMilestone(step.id);
        
        // Save achievement
        saveAchievement(step.id, step.title, step.description, step.points);
        
        // Trigger confetti celebration
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#C5A028", "#22C55E", "#3B82F6", "#8B5CF6"],
        });
        
        setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ["#C5A028", "#22C55E"],
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ["#3B82F6", "#8B5CF6"],
          });
        }, 200);
        
        // Show toast with certificate option
        toast.success(`🎉 ${step.title} Complete!`, {
          description: `+${step.points} points earned! Click to view your certificate.`,
          duration: 6000,
          action: {
            label: "View Certificate",
            onClick: () => {
              setSelectedMilestone(step);
              setCertificateOpen(true);
            },
          },
        });
      }
    });
  }, [completionStatus, journeySteps, isComplete]);

  const completedSteps = journeySteps.filter(step => isComplete(step.id)).length;
  const progressPercent = Math.round((completedSteps / journeySteps.length) * 100);
  const totalPoints = journeySteps.filter(step => isComplete(step.id)).reduce((sum, step) => sum + step.points, 0);
  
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

  const handleViewCertificate = (step: JourneyStep) => {
    setSelectedMilestone(step);
    setCertificateOpen(true);
  };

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
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-accent/10 text-accent border-0 gap-1">
                <Star className="h-3 w-3 fill-current" />
                {totalPoints} pts
              </Badge>
              <Badge variant="outline" className="text-primary">
                {completedSteps}/{journeySteps.length} Complete
              </Badge>
            </div>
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
                
                {/* Points badge */}
                <span className={cn(
                  "text-xs mt-1 flex items-center gap-1",
                  stepComplete ? "text-traffic-green" : "text-muted-foreground"
                )}>
                  <Star className="h-3 w-3" />
                  {stepComplete ? `+${step.points}` : step.points} pts
                </span>
                
                {stepComplete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 h-6 text-xs text-traffic-green hover:text-traffic-green hover:bg-traffic-green/10 px-2"
                    onClick={(e) => {
                      e.preventDefault();
                      handleViewCertificate(step);
                    }}
                  >
                    <FileText className="h-3 w-3 mr-1" />
                    Certificate
                  </Button>
                )}
                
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
      
      {/* Certificate Dialog */}
      {selectedMilestone && (
        <MilestoneCertificate
          milestoneName={selectedMilestone.title}
          milestoneDescription={selectedMilestone.description}
          completedDate={new Date()}
          points={selectedMilestone.points}
          open={certificateOpen}
          onOpenChange={setCertificateOpen}
        />
      )}
    </Card>
  );
}
