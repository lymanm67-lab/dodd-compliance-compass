import { useState, useEffect } from "react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  ChevronRight, 
  Map, 
  CheckCircle2,
  Circle,
  Sparkles
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const TOUR_PROGRESS_KEY = "guided-tour-progress";
const TOUR_ACTIVE_KEY = "guided-tour-active";

export interface TourStep {
  id: string;
  name: string;
  route: string;
  icon: string;
}

export const tourSteps: TourStep[] = [
  { id: "snapshot", name: "Snapshot", route: "/snapshot", icon: "📊" },
  { id: "dashboard", name: "Dashboard", route: "/dashboard", icon: "🎯" },
  { id: "calendar", name: "Calendar", route: "/calendar", icon: "📅" },
  { id: "site-prep", name: "Site Prep", route: "/site-prep", icon: "📋" },
  { id: "training", name: "Training", route: "/training-matrix", icon: "🎓" },
  { id: "certifications", name: "Certs", route: "/certifications", icon: "🏆" },
];

export function useTourProgress() {
  const [completedSteps, setCompletedSteps] = useState<string[]>(() => {
    const stored = localStorage.getItem(TOUR_PROGRESS_KEY);
    return stored ? JSON.parse(stored) : [];
  });
  
  const [isActive, setIsActive] = useState(() => {
    return localStorage.getItem(TOUR_ACTIVE_KEY) === "true";
  });

  const location = useLocation();

  // Auto-mark current page as visited when tour is active
  useEffect(() => {
    if (isActive) {
      const currentStep = tourSteps.find(step => location.pathname === step.route);
      if (currentStep && !completedSteps.includes(currentStep.id)) {
        const updated = [...completedSteps, currentStep.id];
        setCompletedSteps(updated);
        localStorage.setItem(TOUR_PROGRESS_KEY, JSON.stringify(updated));
      }
    }
  }, [location.pathname, isActive, completedSteps]);

  const startTour = () => {
    setIsActive(true);
    localStorage.setItem(TOUR_ACTIVE_KEY, "true");
  };

  const endTour = () => {
    setIsActive(false);
    localStorage.removeItem(TOUR_ACTIVE_KEY);
  };

  const resetTour = () => {
    setCompletedSteps([]);
    localStorage.removeItem(TOUR_PROGRESS_KEY);
    localStorage.removeItem(TOUR_ACTIVE_KEY);
    setIsActive(false);
  };

  const progress = (completedSteps.length / tourSteps.length) * 100;
  const currentStepIndex = tourSteps.findIndex(step => location.pathname === step.route);
  const nextStep = tourSteps.find(step => !completedSteps.includes(step.id));

  return {
    completedSteps,
    isActive,
    startTour,
    endTour,
    resetTour,
    progress,
    currentStepIndex,
    nextStep,
    tourSteps,
  };
}

export function TourProgressBar() {
  const navigate = useNavigate();
  const { 
    completedSteps, 
    isActive, 
    endTour, 
    progress, 
    currentStepIndex,
    nextStep 
  } = useTourProgress();

  if (!isActive) return null;

  const isComplete = completedSteps.length === tourSteps.length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className="fixed top-16 left-0 right-0 z-40 bg-gradient-to-r from-primary/95 via-primary to-accent/95 backdrop-blur-sm border-b border-gold/30 shadow-lg"
      >
        <div className="container py-2 px-4">
          <div className="flex items-center gap-4">
            {/* Tour Icon */}
            <div className="flex items-center gap-2 text-primary-foreground">
              <Map className="h-4 w-4" />
              <span className="text-sm font-medium hidden sm:inline">Guided Tour</span>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center gap-1 flex-1">
              {tourSteps.map((step, index) => {
                const isCompleted = completedSteps.includes(step.id);
                const isCurrent = currentStepIndex === index;
                
                return (
                  <button
                    key={step.id}
                    onClick={() => navigate(step.route)}
                    className={cn(
                      "flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all",
                      isCompleted && "bg-gold/20 text-gold",
                      isCurrent && !isCompleted && "bg-white/20 text-white ring-2 ring-gold",
                      !isCompleted && !isCurrent && "bg-white/10 text-white/70 hover:bg-white/20"
                    )}
                  >
                    <span className="hidden md:inline">{step.icon}</span>
                    {isCompleted ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Circle className="h-3 w-3" />
                    )}
                    <span className="hidden lg:inline">{step.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Progress */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2">
                <Progress value={progress} className="w-20 h-2 bg-white/20" />
                <Badge variant="secondary" className="bg-gold text-navy text-xs">
                  {completedSteps.length}/{tourSteps.length}
                </Badge>
              </div>

              {/* Next Button or Complete */}
              {isComplete ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={endTour}
                  className="gap-1 bg-gold text-navy hover:bg-gold/90 h-7"
                >
                  <Sparkles className="h-3 w-3" />
                  Complete!
                </Button>
              ) : nextStep ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(nextStep.route)}
                  className="gap-1 bg-white/20 text-white hover:bg-white/30 h-7"
                >
                  Next
                  <ChevronRight className="h-3 w-3" />
                </Button>
              ) : null}

              {/* Close */}
              <Button
                size="icon"
                variant="ghost"
                onClick={endTour}
                className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Start tour button component
export function StartTourButton({ className }: { className?: string }) {
  const { startTour, isActive } = useTourProgress();
  const navigate = useNavigate();

  const handleStart = () => {
    startTour();
    navigate("/snapshot");
  };

  if (isActive) return null;

  return (
    <Button
      onClick={handleStart}
      className={cn("gap-2", className)}
    >
      <Map className="h-4 w-4" />
      Start Guided Tour
    </Button>
  );
}
