import { useState, useEffect, useRef } from "react";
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
  Zap,
  MousePointer2,
  Eye,
  Video,
  Map
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { DemoShowMeIndicator } from "./DemoShowMeIndicator";
import { VideoTutorialPopup, tutorialVideos } from "./VideoTutorialPopup";
import { DemoScenarioSelector } from "./DemoScenarioSelector";
import { TourCompletionCelebration } from "./TourCompletionCelebration";

interface DemoAction {
  selector: string;
  label: string;
  description: string;
}

interface QuickTourStep {
  id: string;
  title: string;
  route: string;
  demoDataCount: number;
  quickTip: string;
  icon: string;
  demoActions?: DemoAction[];
}

const quickTourSteps: QuickTourStep[] = [
  { 
    id: "snapshot", 
    title: "Compliance Snapshot", 
    route: "/snapshot", 
    demoDataCount: 5, 
    quickTip: "5-minute self-assessment", 
    icon: "📊",
    demoActions: [
      { selector: "[data-demo='domain-tab']", label: "Domain Tabs", description: "Click tabs to switch between compliance areas" },
      { selector: "[data-demo='traffic-light']", label: "Traffic Light Answers", description: "Rate each item as Green, Yellow, or Red" },
      { selector: "[data-demo='start-snapshot']", label: "View Results", description: "See demo compliance results" },
    ]
  },
  { 
    id: "dashboard", 
    title: "Dashboard", 
    route: "/dashboard", 
    demoDataCount: 12, 
    quickTip: "Your compliance hub", 
    icon: "🎯",
    demoActions: [
      { selector: "[data-demo='snapshot-card']", label: "Snapshot Results", description: "Quick view of your compliance status" },
      { selector: "[data-demo='site-prep-card']", label: "Site Prep Card", description: "Track your site visit readiness" },
      { selector: "[data-demo='quick-actions-section']", label: "Quick Actions", description: "Fast access to key features" },
    ]
  },
  { 
    id: "calendar", 
    title: "Compliance Calendar", 
    route: "/calendar", 
    demoDataCount: 25, 
    quickTip: "Never miss a deadline", 
    icon: "📅",
    demoActions: [
      { selector: "[data-demo='add-event']", label: "Add Event", description: "Create new compliance deadlines" },
      { selector: "[data-demo='filter-type']", label: "Filter Stats", description: "View urgent items and upcoming events" },
      { selector: "[data-demo='calendar-event']", label: "Event Card", description: "Click to view or edit event details" },
    ]
  },
  { 
    id: "site-prep", 
    title: "Site Prep", 
    route: "/site-prep", 
    demoDataCount: 15, 
    quickTip: "Survey preparation", 
    icon: "📋",
    demoActions: [
      { selector: "[data-demo='filter-domain']", label: "Filter Options", description: "Filter by status or domain area" },
      { selector: "[data-demo='checklist-item']", label: "Checklist Item", description: "Mark items complete with notes" },
      { selector: "[data-demo='export-pdf']", label: "Export PDF", description: "Generate a printable checklist" },
    ]
  },
  { 
    id: "training", 
    title: "Training Matrix", 
    route: "/training", 
    demoDataCount: 24, 
    quickTip: "Staff training status", 
    icon: "🎓",
    demoActions: [
      { selector: "[data-demo='training-grid']", label: "Training Grid", description: "See all staff training at a glance" },
      { selector: "[data-demo='add-training']", label: "Add Training", description: "Log completed training for staff" },
    ]
  },
  { 
    id: "certifications", 
    title: "Certifications", 
    route: "/certifications", 
    demoDataCount: 13, 
    quickTip: "Track renewals", 
    icon: "📜",
    demoActions: [
      { selector: "[data-demo='staff-list']", label: "Staff List", description: "View all staff and their certifications" },
      { selector: "[data-demo='add-staff']", label: "Add Staff", description: "Add new team members" },
      { selector: "[data-demo='cert-alerts']", label: "Expiration Alerts", description: "See upcoming certification renewals" },
    ]
  },
  { 
    id: "iwill", 
    title: "I WILL Goals", 
    route: "/leader-clarity", 
    demoDataCount: 4, 
    quickTip: "Action commitments", 
    icon: "💪",
    demoActions: [
      { selector: "[data-demo='add-commitment']", label: "Add Commitment", description: "Create a new I WILL goal" },
      { selector: "[data-demo='commitment-card']", label: "Goal Card", description: "Track progress on your commitments" },
    ]
  },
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
  const [isShowingDemo, setIsShowingDemo] = useState(false);
  const [currentDemoAction, setCurrentDemoAction] = useState<{
    label: string;
    description: string;
    index: number;
    total: number;
  } | null>(null);
  const [highlightedElement, setHighlightedElement] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { enableDemoMode, isDemoMode } = useDemo();
  const { scenario, getScenarioName } = useDemoScenarioState();
  
  const actionIndexRef = useRef(0);
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasNavigatedRef = useRef(false);

  const currentStep = quickTourSteps[currentStepIndex];
  const progress = ((visitedSteps.size) / quickTourSteps.length) * 100;
  const totalDemoDataItems = quickTourSteps.reduce((sum, step) => sum + step.demoDataCount, 0);

  // Enable demo mode once
  useEffect(() => {
    if (!isDemoMode) {
      enableDemoMode();
    }
  }, []);

  // Track visited steps
  useEffect(() => {
    setVisitedSteps(prev => new Set([...prev, currentStep.id]));
  }, [currentStep.id]);

  // Navigate to current step route when step changes
  useEffect(() => {
    if (location.pathname !== currentStep.route && !hasNavigatedRef.current) {
      hasNavigatedRef.current = true;
      navigate(currentStep.route);
    }
  }, [currentStepIndex, currentStep.route, location.pathname, navigate]);

  // Reset navigation flag when location changes
  useEffect(() => {
    hasNavigatedRef.current = false;
  }, [location.pathname]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
      // Remove any lingering highlights
      document.querySelectorAll('.demo-highlight-pulse').forEach(el => {
        el.classList.remove('demo-highlight-pulse');
      });
    };
  }, []);

  const handleNext = () => {
    // Stop any active demo
    stopDemo();
    
    if (currentStepIndex < quickTourSteps.length - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      navigate(quickTourSteps[nextIndex].route);
    } else {
      // Tour complete - show celebration!
      localStorage.setItem("demo-quick-tour-complete", "true");
      setShowCelebration(true);
    }
  };

  const handleCloseCelebration = () => {
    setShowCelebration(false);
    onComplete?.();
  };

  const handlePrev = () => {
    stopDemo();
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      navigate(quickTourSteps[prevIndex].route);
    }
  };

  const handleGoToStep = (index: number) => {
    stopDemo();
    setCurrentStepIndex(index);
    navigate(quickTourSteps[index].route);
  };

  const handleSkip = () => {
    stopDemo();
    localStorage.setItem("demo-quick-tour-complete", "true");
    onClose?.();
  };

  const stopDemo = () => {
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    if (highlightedElement) {
      const el = document.querySelector(highlightedElement);
      if (el) el.classList.remove('demo-highlight-pulse');
    }
    setIsShowingDemo(false);
    setCurrentDemoAction(null);
    setHighlightedElement(null);
    actionIndexRef.current = 0;
  };

  const handleShowMeHow = () => {
    if (!currentStep.demoActions || currentStep.demoActions.length === 0) {
      toast.info("Explore this page!", {
        description: "Look around and try the features.",
      });
      return;
    }

    // Ensure we're on the right page
    if (location.pathname !== currentStep.route) {
      navigate(currentStep.route);
      // Wait for navigation then start demo
      setTimeout(() => startDemoActions(), 500);
    } else {
      startDemoActions();
    }
  };

  const startDemoActions = () => {
    setIsShowingDemo(true);
    actionIndexRef.current = 0;
    highlightNextAction();
  };

  const highlightNextAction = () => {
    if (!currentStep.demoActions || actionIndexRef.current >= currentStep.demoActions.length) {
      stopDemo();
      toast.success("Page demo complete!", {
        description: "Click Next to continue the tour.",
      });
      return;
    }

    const action = currentStep.demoActions[actionIndexRef.current];
    
    // Update floating indicator
    setCurrentDemoAction({
      label: action.label,
      description: action.description,
      index: actionIndexRef.current,
      total: currentStep.demoActions.length,
    });

    const element = document.querySelector(action.selector);
    
    if (element) {
      // Remove previous highlight
      if (highlightedElement) {
        const prevEl = document.querySelector(highlightedElement);
        if (prevEl) prevEl.classList.remove('demo-highlight-pulse');
      }
      
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('demo-highlight-pulse');
      setHighlightedElement(action.selector);
      
      highlightTimeoutRef.current = setTimeout(() => {
        element.classList.remove('demo-highlight-pulse');
        actionIndexRef.current++;
        highlightNextAction();
      }, 3500);
    } else {
      // Element not found, skip after brief pause
      highlightTimeoutRef.current = setTimeout(() => {
        actionIndexRef.current++;
        highlightNextAction();
      }, 1000);
    }
  };

  const handleSkipAction = () => {
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    if (highlightedElement) {
      const el = document.querySelector(highlightedElement);
      if (el) el.classList.remove('demo-highlight-pulse');
    }
    actionIndexRef.current++;
    highlightNextAction();
  };

  const hasDemoActions = currentStep.demoActions && currentStep.demoActions.length > 0;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="fixed bottom-4 left-4 z-50 w-[380px] max-w-[calc(100vw-2rem)]"
        >
          <div className="bg-background/95 backdrop-blur-xl border-2 border-accent/40 rounded-xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-accent/20 to-primary/20 p-3 border-b border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Map className="h-5 w-5 text-accent" />
                  <span className="font-semibold text-sm">Guided Tour</span>
                </div>
                <div className="flex items-center gap-1">
                  <DemoScenarioSelector 
                    currentScenario={scenario} 
                    onSelectScenario={(s) => {
                      localStorage.setItem("demo-scenario", s || "");
                    }}
                    compact
                    className="h-7 text-xs"
                  />
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleSkip}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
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

              {/* Action Buttons Row */}
              <div className="flex gap-2 mb-3">
                {/* Show Me How Button */}
                {hasDemoActions && !isShowingDemo && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShowMeHow}
                    className="flex-1 gap-2 border-primary/50 hover:bg-primary/10"
                  >
                    <MousePointer2 className="h-4 w-4" />
                    Show Me How
                  </Button>
                )}

                {/* Watch Tutorial Button */}
                {tutorialVideos[currentStep.id] && (
                  <WatchTutorialInline videoId={currentStep.id} />
                )}
              </div>

              {/* Active Demo indicator */}
              {isShowingDemo && (
                <div className="flex items-center gap-2 p-2 bg-primary/10 border border-primary/30 rounded-lg mb-3">
                  <Eye className="h-4 w-4 text-primary animate-pulse" />
                  <span className="text-xs text-primary font-medium">
                    Highlighting page elements...
                  </span>
                </div>
              )}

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

      {/* Floating Show Me How indicator */}
      <DemoShowMeIndicator
        visible={isShowingDemo}
        currentAction={currentDemoAction}
        onSkip={handleSkipAction}
        onSkipAll={stopDemo}
      />

      {/* Tour Completion Celebration */}
      <TourCompletionCelebration
        isOpen={showCelebration}
        onClose={handleCloseCelebration}
        completedSteps={visitedSteps.size}
        totalSteps={quickTourSteps.length}
      />
    </>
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

// Inline watch tutorial button for the tour
function WatchTutorialInline({ videoId }: { videoId: string }) {
  const [showVideo, setShowVideo] = useState(false);
  
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowVideo(true)}
        className="gap-1.5 border-accent/50 hover:bg-accent/10"
      >
        <Video className="h-4 w-4 text-accent" />
        Tutorial
      </Button>
      <VideoTutorialPopup 
        videoId={videoId} 
        open={showVideo} 
        onOpenChange={setShowVideo} 
      />
    </>
  );
}

// Button to start guided tour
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
        <Map className="h-4 w-4" />
        Guided Tour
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
