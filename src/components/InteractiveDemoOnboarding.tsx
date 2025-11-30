import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket,
  LayoutDashboard,
  ClipboardCheck,
  Calendar,
  GraduationCap,
  FileCheck,
  Award,
  Target,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Play,
  CheckCircle2,
  MousePointer2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import { DemoFeedbackForm } from "./DemoFeedbackForm";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  highlight: string;
  action?: string;
  tip?: string;
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Welcome to Demo Mode!",
    description: "This interactive tour will show you the key features of Focused Driven Consulting's compliance platform. You'll see realistic sample data throughout.",
    icon: <Rocket className="h-6 w-6" />,
    route: "/",
    highlight: "We've pre-loaded sample data so you can explore without entering anything.",
    tip: "You can exit this tour anytime and continue exploring on your own.",
  },
  {
    id: "dashboard",
    title: "Command Dashboard",
    description: "Your central hub for compliance status. See site prep progress, certification alerts, upcoming events, and your compliance snapshot at a glance.",
    icon: <LayoutDashboard className="h-6 w-6" />,
    route: "/dashboard",
    highlight: "The dashboard shows real-time metrics and quick actions for common tasks.",
    action: "View Dashboard",
    tip: "Click on any card to dive deeper into that area.",
  },
  {
    id: "snapshot",
    title: "Compliance Snapshot",
    description: "Take a quick assessment to see where your agency stands. The traffic light indicators show areas that need attention.",
    icon: <Target className="h-6 w-6" />,
    route: "/snapshot",
    highlight: "Green means you're on track, yellow needs attention, red needs immediate action.",
    action: "Check Snapshot",
    tip: "Take the snapshot regularly to track your improvement over time.",
  },
  {
    id: "site-prep",
    title: "Site Prep Checklist",
    description: "Prepare for your DODD site visit with our comprehensive checklist. Assign tasks, set due dates, and track completion.",
    icon: <ClipboardCheck className="h-6 w-6" />,
    route: "/site-prep",
    highlight: "Filter by domain, assign to team members, and export progress reports.",
    action: "View Site Prep",
    tip: "The checklist is organized by the 5 domains DODD evaluates.",
  },
  {
    id: "calendar",
    title: "Compliance Calendar",
    description: "Never miss a deadline. Track certification renewals, training due dates, review schedules, and custom events.",
    icon: <Calendar className="h-6 w-6" />,
    route: "/calendar",
    highlight: "Events are color-coded by type and sync with your dashboard alerts.",
    action: "Open Calendar",
    tip: "Set up automated reminders for important dates.",
  },
  {
    id: "training",
    title: "Training Tracker",
    description: "Monitor staff training completion, track required certifications, and ensure everyone stays current.",
    icon: <GraduationCap className="h-6 w-6" />,
    route: "/training",
    highlight: "See which staff need training renewals and filter by certification type.",
    action: "View Training",
    tip: "Use the video library for on-demand training resources.",
  },
  {
    id: "certifications",
    title: "Certification Manager",
    description: "Track all staff certifications in one place. Get alerts before expirations and maintain compliance.",
    icon: <Award className="h-6 w-6" />,
    route: "/certifications",
    highlight: "Filter by expiring soon, staff member, or certification type.",
    action: "Manage Certifications",
    tip: "Set custom reminder periods for each certification type.",
  },
  {
    id: "poc-helper",
    title: "POC Helper",
    description: "Create professional Plans of Correction quickly. Use templates, track status, and export for submission.",
    icon: <FileCheck className="h-6 w-6" />,
    route: "/poc-helper",
    highlight: "Load demo POCs to see how to structure effective corrective actions.",
    action: "Try POC Helper",
    tip: "The AI assistant can help generate root cause analysis.",
  },
  {
    id: "complete",
    title: "You're Ready to Explore!",
    description: "You've completed the interactive tour. Demo mode will stay active so you can continue exploring all features with sample data.",
    icon: <CheckCircle2 className="h-6 w-6" />,
    route: "/dashboard",
    highlight: "Use the Demo Settings to switch scenarios or export sample data templates.",
    tip: "Share the demo link with colleagues to show them the platform!",
  },
];

interface InteractiveDemoOnboardingProps {
  onComplete?: () => void;
}

export function InteractiveDemoOnboarding({ onComplete }: InteractiveDemoOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [visitedSteps, setVisitedSteps] = useState<Set<string>>(new Set(["welcome"]));
  const [showFeedback, setShowFeedback] = useState(false);
  const navigate = useNavigate();
  const { enableDemoMode, isDemoMode } = useDemo();
  const { startSession, trackFeatureVisit, trackTourCompletion } = useDemoAnalytics();

  const step = onboardingSteps[currentStep];
  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;

  useEffect(() => {
    // Enable demo mode and start analytics session when onboarding starts
    if (!isDemoMode) {
      enableDemoMode();
    }
    startSession();
  }, [isDemoMode, enableDemoMode, startSession]);

  // Track feature visits when navigating
  useEffect(() => {
    if (step.id !== "welcome" && step.id !== "complete") {
      trackFeatureVisit(step.title);
    }
  }, [step.id, step.title, trackFeatureVisit]);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setVisitedSteps(prev => new Set([...prev, onboardingSteps[nextStep].id]));
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleGoToFeature = () => {
    navigate(step.route);
    handleNext();
  };

  const handleSkip = () => {
    setIsVisible(false);
    localStorage.setItem("demo-onboarding-skipped", "true");
    toast.info("Demo onboarding skipped. You can restart it from Demo Settings.");
  };

  const handleComplete = () => {
    setIsVisible(false);
    localStorage.setItem("demo-onboarding-complete", "true");
    trackTourCompletion();
    setShowFeedback(true);
  };

  const handleFeedbackClose = () => {
    setShowFeedback(false);
    toast.success("Demo tour complete! Enjoy exploring the platform.", {
      description: "You can restart the tour anytime from Demo Settings.",
    });
    if (onComplete) onComplete();
    navigate("/dashboard");
  };

  if (!isVisible && !showFeedback) return null;

  if (showFeedback) {
    return (
      <DemoFeedbackForm
        open={showFeedback}
        onOpenChange={setShowFeedback}
        onSubmit={handleFeedbackClose}
      />
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <Card className="border-2 border-primary/20 shadow-2xl overflow-hidden">
            {/* Header with progress */}
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 px-6 py-4 border-b">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  Interactive Demo Tour
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleSkip}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <Progress value={progress} className="h-1.5" />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>Step {currentStep + 1} of {onboardingSteps.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
            </div>

            <CardContent className="p-6 space-y-5">
              {/* Step indicator dots */}
              <div className="flex justify-center gap-1.5">
                {onboardingSteps.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setCurrentStep(idx);
                      setVisitedSteps(prev => new Set([...prev, s.id]));
                    }}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      idx === currentStep
                        ? "w-6 bg-primary"
                        : visitedSteps.has(s.id)
                        ? "bg-primary/40"
                        : "bg-muted"
                    )}
                  />
                ))}
              </div>

              {/* Icon and Title */}
              <div className="text-center space-y-3">
                <motion.div
                  key={step.id}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "w-16 h-16 rounded-2xl mx-auto flex items-center justify-center",
                    currentStep === onboardingSteps.length - 1
                      ? "bg-green-500/10 text-green-600"
                      : "bg-primary/10 text-primary"
                  )}
                >
                  {step.icon}
                </motion.div>
                <h2 className="text-xl font-semibold">{step.title}</h2>
              </div>

              {/* Description */}
              <p className="text-center text-muted-foreground text-sm leading-relaxed">
                {step.description}
              </p>

              {/* Highlight box */}
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-start gap-2">
                <MousePointer2 className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  {step.highlight}
                </p>
              </div>

              {/* Tip */}
              {step.tip && (
                <p className="text-xs text-muted-foreground text-center italic">
                  💡 {step.tip}
                </p>
              )}

              {/* Navigation */}
              <div className="flex items-center gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className="flex-1"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>

                {step.action && currentStep < onboardingSteps.length - 1 ? (
                  <Button
                    onClick={handleGoToFeature}
                    className="flex-1 gap-2"
                  >
                    <Play className="h-4 w-4" />
                    {step.action}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    className="flex-1"
                  >
                    {currentStep === onboardingSteps.length - 1 ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Finish Tour
                      </>
                    ) : (
                      <>
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Skip link */}
              {currentStep < onboardingSteps.length - 1 && (
                <button
                  onClick={handleSkip}
                  className="block w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip tour and explore on my own
                </button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to manage interactive demo onboarding
export function useInteractiveDemoOnboarding() {
  const [showOnboarding, setShowOnboarding] = useState(false);

  const startOnboarding = () => {
    localStorage.removeItem("demo-onboarding-complete");
    localStorage.removeItem("demo-onboarding-skipped");
    setShowOnboarding(true);
  };

  const hasCompletedOnboarding = () => {
    return localStorage.getItem("demo-onboarding-complete") === "true";
  };

  const hasSkippedOnboarding = () => {
    return localStorage.getItem("demo-onboarding-skipped") === "true";
  };

  const resetOnboarding = () => {
    localStorage.removeItem("demo-onboarding-complete");
    localStorage.removeItem("demo-onboarding-skipped");
  };

  return {
    showOnboarding,
    setShowOnboarding,
    startOnboarding,
    hasCompletedOnboarding,
    hasSkippedOnboarding,
    resetOnboarding,
  };
}

// Button to start interactive demo onboarding
export function StartInteractiveDemoButton({ className }: { className?: string }) {
  const { startOnboarding, showOnboarding, setShowOnboarding } = useInteractiveDemoOnboarding();
  const { enableDemoMode } = useDemo();

  const handleStart = () => {
    enableDemoMode();
    startOnboarding();
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={handleStart}
        className={cn("gap-2", className)}
      >
        <Rocket className="h-4 w-4" />
        Start Interactive Tour
      </Button>
      {showOnboarding && (
        <InteractiveDemoOnboarding
          onComplete={() => setShowOnboarding(false)}
        />
      )}
    </>
  );
}
