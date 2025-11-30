import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  X, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  Play,
  CheckCircle2,
  Database,
  Clock,
  Zap
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface QuickTourStep {
  id: string;
  title: string;
  route: string;
  demoDataCount: number;
  quickTip: string;
  icon: string;
}

const quickTourSteps: QuickTourStep[] = [
  { id: "snapshot", title: "Compliance Snapshot", route: "/snapshot", demoDataCount: 5, quickTip: "5-minute self-assessment", icon: "📊" },
  { id: "dashboard", title: "Dashboard", route: "/dashboard", demoDataCount: 12, quickTip: "Your compliance hub", icon: "🎯" },
  { id: "calendar", title: "Compliance Calendar", route: "/calendar", demoDataCount: 25, quickTip: "Never miss a deadline", icon: "📅" },
  { id: "site-prep", title: "Site Prep", route: "/site-prep", demoDataCount: 15, quickTip: "Survey preparation", icon: "📋" },
  { id: "training", title: "Training Matrix", route: "/training", demoDataCount: 24, quickTip: "Staff training status", icon: "🎓" },
  { id: "certifications", title: "Certifications", route: "/certifications", demoDataCount: 13, quickTip: "Track renewals", icon: "📜" },
  { id: "iwill", title: "I WILL Goals", route: "/leader-clarity", demoDataCount: 4, quickTip: "Action commitments", icon: "💪" },
  { id: "teams", title: "Team Management", route: "/teams", demoDataCount: 7, quickTip: "Collaborate securely", icon: "👥" },
  { id: "evaluate", title: "Decision Tool", route: "/evaluate", demoDataCount: 4, quickTip: "AI-powered analysis", icon: "🔍" },
  { id: "poc-helper", title: "POC Helper", route: "/poc-helper", demoDataCount: 4, quickTip: "Citation responses", icon: "📝" },
  { id: "agency-startup", title: "Start Your Agency", route: "/agency-startup", demoDataCount: 18, quickTip: "Launch checklist", icon: "🚀" },
  { id: "analytics", title: "Analytics", route: "/analytics", demoDataCount: 8, quickTip: "Track progress", icon: "📈" },
];

interface DemoQuickTourProps {
  onComplete?: () => void;
  onClose?: () => void;
}

export function DemoQuickTour({ onComplete, onClose }: DemoQuickTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [visitedSteps, setVisitedSteps] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const { enableDemoMode, isDemoMode } = useDemo();
  const { scenario, getScenarioName } = useDemoScenarioState();

  const currentStep = quickTourSteps[currentStepIndex];
  const progress = ((visitedSteps.size) / quickTourSteps.length) * 100;
  const totalDemoDataItems = quickTourSteps.reduce((sum, step) => sum + step.demoDataCount, 0);

  useEffect(() => {
    if (!isDemoMode) {
      enableDemoMode();
    }
  }, [isDemoMode, enableDemoMode]);

  useEffect(() => {
    setVisitedSteps(prev => new Set([...prev, currentStep.id]));
  }, [currentStep.id]);

  const handleNext = () => {
    if (currentStepIndex < quickTourSteps.length - 1) {
      const nextStep = quickTourSteps[currentStepIndex + 1];
      setCurrentStepIndex(currentStepIndex + 1);
      navigate(nextStep.route);
    } else {
      localStorage.setItem("demo-quick-tour-complete", "true");
      toast.success("Quick Tour Complete!", {
        description: "You've seen all demo features. Explore at your own pace!"
      });
      onComplete?.();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevStep = quickTourSteps[currentStepIndex - 1];
      setCurrentStepIndex(currentStepIndex - 1);
      navigate(prevStep.route);
    }
  };

  const handleGoToStep = (index: number) => {
    setCurrentStepIndex(index);
    navigate(quickTourSteps[index].route);
  };

  const handleSkip = () => {
    localStorage.setItem("demo-quick-tour-complete", "true");
    onClose?.();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed bottom-4 left-4 z-50 w-[360px] max-w-[calc(100vw-2rem)]"
      >
        <div className="bg-background/95 backdrop-blur-xl border-2 border-accent/40 rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-accent/20 to-primary/20 p-3 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-accent" />
                <span className="font-semibold text-sm">Quick Demo Tour</span>
                {scenario && (
                  <Badge variant="outline" className="text-[10px] bg-primary/10">
                    {getScenarioName()}
                  </Badge>
                )}
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleSkip}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={progress} className="h-1.5 flex-1" />
              <span className="text-xs text-muted-foreground">{visitedSteps.size}/{quickTourSteps.length}</span>
            </div>
          </div>

          {/* Current Step */}
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-3xl">{currentStep.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{currentStep.title}</h3>
                <p className="text-xs text-muted-foreground">{currentStep.quickTip}</p>
              </div>
              <Badge className="bg-accent/20 text-accent border-accent/30 text-xs">
                <Database className="h-3 w-3 mr-1" />
                {currentStep.demoDataCount}
              </Badge>
            </div>

            {/* Quick Step Grid */}
            <div className="grid grid-cols-6 gap-1 mb-3">
              {quickTourSteps.map((step, idx) => (
                <button
                  key={step.id}
                  onClick={() => handleGoToStep(idx)}
                  className={cn(
                    "h-8 rounded-md flex items-center justify-center text-sm transition-all",
                    idx === currentStepIndex 
                      ? "bg-primary text-primary-foreground scale-110 shadow-md"
                      : visitedSteps.has(step.id)
                        ? "bg-primary/20 text-primary"
                        : "bg-muted/50 hover:bg-muted"
                  )}
                  title={step.title}
                >
                  {visitedSteps.has(step.id) && idx !== currentStepIndex ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    step.icon
                  )}
                </button>
              ))}
            </div>

            {/* Demo Data Info */}
            <div className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg mb-3 text-xs">
              <Sparkles className="h-3 w-3 text-accent" />
              <span className="text-muted-foreground">
                <strong className="text-foreground">{totalDemoDataItems}+</strong> demo data items loaded
              </span>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrev}
                disabled={currentStepIndex === 0}
                className="gap-1"
              >
                <ArrowLeft className="h-3 w-3" />
                Back
              </Button>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSkip}
                  className="text-xs"
                >
                  Skip Tour
                </Button>
                <Button
                  size="sm"
                  onClick={handleNext}
                  className="gap-1"
                >
                  {currentStepIndex === quickTourSteps.length - 1 ? (
                    "Finish"
                  ) : (
                    <>
                      Next
                      <ArrowRight className="h-3 w-3" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to manage quick tour state
export function useDemoQuickTour() {
  const [isActive, setIsActive] = useState(false);

  const startTour = () => setIsActive(true);
  const endTour = () => setIsActive(false);
  
  const hasCompletedTour = () => {
    return localStorage.getItem("demo-quick-tour-complete") === "true";
  };

  const resetTour = () => {
    localStorage.removeItem("demo-quick-tour-complete");
  };

  return { isActive, startTour, endTour, hasCompletedTour, resetTour };
}

// Button to start quick tour
export function StartQuickTourButton({ className }: { className?: string }) {
  const [showTour, setShowTour] = useState(false);

  return (
    <>
      <Button 
        onClick={() => setShowTour(true)}
        variant="default" 
        size="sm" 
        className={cn("gap-2", className)}
      >
        <Play className="h-4 w-4" />
        Quick Tour
      </Button>
      {showTour && (
        <DemoQuickTour 
          onComplete={() => setShowTour(false)}
          onClose={() => setShowTour(false)}
        />
      )}
    </>
  );
}
