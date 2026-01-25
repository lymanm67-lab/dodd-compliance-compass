import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
  Volume2,
  VolumeX,
  Minimize2,
  Maximize2,
  Settings2,
  SkipForward,
  MousePointer2,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import { DemoFeedbackForm } from "./DemoFeedbackForm";
import { DemoShowMeIndicator } from "./DemoShowMeIndicator";

interface DemoAction {
  selector: string;
  label: string;
  description: string;
}

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  highlight: string;
  action?: string;
  tip?: string;
  isKeyPage?: boolean;
  demoActions?: DemoAction[];
}

const tourSteps: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Demo Mode!",
    description: "This interactive tour will show you the key features of the Focused Driven Compliance Compass App platform. You'll see realistic sample data throughout.",
    icon: <Rocket className="h-6 w-6" />,
    route: "/",
    highlight: "We've pre-loaded sample data so you can explore without entering anything.",
    tip: "You can exit this tour anytime and continue exploring on your own.",
    isKeyPage: false,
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='site-prep-card']", label: "Site Prep Card", description: "Click to view your site preparation progress" },
      { selector: "[data-demo='snapshot-card']", label: "Snapshot Card", description: "Click to see your compliance snapshot results" },
      { selector: "[data-demo='quick-action']", label: "Quick Actions", description: "Use these buttons to navigate to common tasks" },
    ],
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='start-snapshot']", label: "Start Assessment", description: "Click to begin your compliance assessment" },
      { selector: "[data-demo='domain-tab']", label: "Domain Tabs", description: "Switch between the 5 SCALE domains" },
      { selector: "[data-demo='traffic-light']", label: "Traffic Lights", description: "See your status at a glance" },
    ],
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='checklist-item']", label: "Checklist Items", description: "Click to toggle item status: Not Started → In Progress → Done" },
      { selector: "[data-demo='filter-domain']", label: "Filter by Domain", description: "Filter items by compliance domain" },
      { selector: "[data-demo='export-pdf']", label: "Export PDF", description: "Download your progress report" },
    ],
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='calendar-event']", label: "Calendar Events", description: "Click an event to see details" },
      { selector: "[data-demo='add-event']", label: "Add Event", description: "Create custom compliance events" },
      { selector: "[data-demo='filter-type']", label: "Filter by Type", description: "Show only specific event types" },
    ],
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='training-row']", label: "Training Records", description: "View individual training completion details" },
      { selector: "[data-demo='add-training']", label: "Add Training", description: "Record a new training completion" },
      { selector: "[data-demo='video-library']", label: "Video Library", description: "Access DODD training videos" },
    ],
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='cert-card']", label: "Certification Cards", description: "View certification details and expiration dates" },
      { selector: "[data-demo='add-staff']", label: "Add Staff", description: "Add a new staff member to track" },
      { selector: "[data-demo='expiring-filter']", label: "Expiring Soon", description: "Filter to see certifications expiring within 30 days" },
    ],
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
    isKeyPage: true,
    demoActions: [
      { selector: "[data-demo='poc-template']", label: "POC Templates", description: "Choose from pre-built correction templates" },
      { selector: "[data-demo='create-poc']", label: "Create New POC", description: "Start a new Plan of Correction" },
      { selector: "[data-demo='export-poc']", label: "Export POC", description: "Download your POC for submission" },
    ],
  },
  {
    id: "complete",
    title: "You're Ready to Explore!",
    description: "You've completed the interactive tour. Demo mode will stay active so you can continue exploring all features with sample data.",
    icon: <CheckCircle2 className="h-6 w-6" />,
    route: "/dashboard",
    highlight: "Use the Demo Settings to switch scenarios or export sample data templates.",
    tip: "Share the demo link with colleagues to show them the platform!",
    isKeyPage: false,
  },
];

interface DemoTourGuideProps {
  onComplete?: () => void;
}

export function DemoTourGuide({ onComplete }: DemoTourGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [visitedSteps, setVisitedSteps] = useState<Set<string>>(new Set(["welcome"]));
  const [showFeedback, setShowFeedback] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showDemoActions, setShowDemoActions] = useState(false);
  const [highlightedElement, setHighlightedElement] = useState<string | null>(null);
  const [currentDemoAction, setCurrentDemoAction] = useState<{
    label: string;
    description: string;
    index: number;
    total: number;
  } | null>(null);
  const actionIndexRef = useRef(0);
  
  // Voice preferences
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    return localStorage.getItem("demo-tour-voice") !== "false";
  });
  const [autoTour, setAutoTour] = useState(() => {
    return localStorage.getItem("demo-tour-auto") === "true";
  });
  
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const autoTourTimerRef = useRef<NodeJS.Timeout | null>(null);
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { enableDemoMode, isDemoMode } = useDemo();
  const { startSession, trackFeatureVisit, trackTourCompletion } = useDemoAnalytics();

  const step = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  // Save voice preference
  useEffect(() => {
    localStorage.setItem("demo-tour-voice", voiceEnabled.toString());
  }, [voiceEnabled]);

  // Save auto tour preference
  useEffect(() => {
    localStorage.setItem("demo-tour-auto", autoTour.toString());
  }, [autoTour]);

  // Enable demo mode and start analytics
  useEffect(() => {
    if (!isDemoMode) {
      enableDemoMode();
    }
    startSession();
  }, [isDemoMode, enableDemoMode, startSession]);

  // Track feature visits
  useEffect(() => {
    if (step.id !== "welcome" && step.id !== "complete") {
      trackFeatureVisit(step.title);
    }
  }, [step.id, step.title, trackFeatureVisit]);

  // Text-to-speech for current step
  const speakStep = useCallback(() => {
    if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const text = `${step.title}. ${step.description}. ${step.tip || ""}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled, step]);

  // Speak when step changes (if not minimized)
  useEffect(() => {
    if (!isMinimized && voiceEnabled) {
      speakStep();
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentStep, isMinimized, speakStep, voiceEnabled]);

  // Auto tour progression
  useEffect(() => {
    if (autoTour && !isMinimized && currentStep < tourSteps.length - 1) {
      autoTourTimerRef.current = setTimeout(() => {
        stopSpeech();
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        setVisitedSteps(prev => new Set([...prev, tourSteps[nextStep].id]));
      }, 8000); // 8 seconds per step
    }
    return () => {
      if (autoTourTimerRef.current) {
        clearTimeout(autoTourTimerRef.current);
      }
    };
  }, [autoTour, isMinimized, currentStep]);

  const stopSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const handleNext = () => {
    stopSpeech();
    if (currentStep < tourSteps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setVisitedSteps(prev => new Set([...prev, tourSteps[nextStep].id]));
      // Auto-navigate to the next step's route
      const nextRoute = tourSteps[nextStep].route;
      if (location.pathname !== nextRoute) {
        navigate(nextRoute);
      }
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    stopSpeech();
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      // Auto-navigate to the previous step's route
      const prevRoute = tourSteps[prevStep].route;
      if (location.pathname !== prevRoute) {
        navigate(prevRoute);
      }
    }
  };

  const handleGoToFeature = () => {
    navigate(step.route);
    // Auto-minimize so user can see and interact with the page
    setIsMinimized(true);
    toast.success(`Now viewing: ${step.title}`, {
      description: "Explore the page! Click the tour badge to continue.",
    });
  };

  const handleSkip = () => {
    stopSpeech();
    setIsVisible(false);
    localStorage.setItem("demo-tour-skipped", "true");
    toast.info("Tour skipped. You can restart it from Demo Settings.");
  };

  const handleComplete = () => {
    stopSpeech();
    setIsVisible(false);
    localStorage.setItem("demo-tour-complete", "true");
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

  const toggleMinimize = () => {
    if (!isMinimized) {
      stopSpeech();
    }
    setIsMinimized(!isMinimized);
  };

  const toggleVoice = () => {
    if (voiceEnabled) {
      stopSpeech();
    }
    setVoiceEnabled(!voiceEnabled);
  };

  // Handle "Show me how" - highlights elements on the page
  const handleShowMeHow = () => {
    // First navigate to the page if not already there
    if (location.pathname !== step.route) {
      navigate(step.route);
    }
    setIsMinimized(true);
    setShowDemoActions(true);
    actionIndexRef.current = 0;
    
    // Cycle through demo actions with highlights
    if (step.demoActions && step.demoActions.length > 0) {
      const highlightNext = () => {
        if (actionIndexRef.current >= step.demoActions!.length) {
          // Done with all highlights
          setHighlightedElement(null);
          setShowDemoActions(false);
          setCurrentDemoAction(null);
          toast.success("Demo complete!", {
            description: "Click the tour badge to continue.",
          });
          return;
        }
        
        const action = step.demoActions![actionIndexRef.current];
        
        // Update floating indicator
        setCurrentDemoAction({
          label: action.label,
          description: action.description,
          index: actionIndexRef.current,
          total: step.demoActions!.length,
        });
        
        const element = document.querySelector(action.selector);
        
        if (element) {
          // Scroll element into view
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Add highlight effect
          element.classList.add('demo-highlight-pulse');
          setHighlightedElement(action.selector);
          
          // Remove highlight after delay and move to next
          highlightTimeoutRef.current = setTimeout(() => {
            element.classList.remove('demo-highlight-pulse');
            actionIndexRef.current++;
            highlightNext();
          }, 4000);
        } else {
          // Element not found, skip to next after a brief pause
          highlightTimeoutRef.current = setTimeout(() => {
            actionIndexRef.current++;
            highlightNext();
          }, 2000);
        }
      };
      
      // Start after a brief delay to let page load
      setTimeout(highlightNext, 500);
    } else {
      toast.info("Explore this page!", {
        description: "Look around and try the features.",
      });
    }
  };

  // Skip current demo action
  const handleSkipDemoAction = () => {
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    // Remove highlight from current element
    if (highlightedElement) {
      const element = document.querySelector(highlightedElement);
      if (element) {
        element.classList.remove('demo-highlight-pulse');
      }
    }
    actionIndexRef.current++;
    
    if (step.demoActions && actionIndexRef.current < step.demoActions.length) {
      const action = step.demoActions[actionIndexRef.current];
      setCurrentDemoAction({
        label: action.label,
        description: action.description,
        index: actionIndexRef.current,
        total: step.demoActions.length,
      });
      
      const element = document.querySelector(action.selector);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('demo-highlight-pulse');
        setHighlightedElement(action.selector);
        
        highlightTimeoutRef.current = setTimeout(() => {
          element.classList.remove('demo-highlight-pulse');
          actionIndexRef.current++;
          handleSkipDemoAction();
        }, 4000);
      } else {
        highlightTimeoutRef.current = setTimeout(() => {
          actionIndexRef.current++;
          handleSkipDemoAction();
        }, 500);
      }
    } else {
      setHighlightedElement(null);
      setShowDemoActions(false);
      setCurrentDemoAction(null);
      toast.success("Demo complete!", {
        description: "Click the tour badge to continue.",
      });
    }
  };

  // End demo completely
  const handleEndDemo = () => {
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    if (highlightedElement) {
      const element = document.querySelector(highlightedElement);
      if (element) {
        element.classList.remove('demo-highlight-pulse');
      }
    }
    setHighlightedElement(null);
    setShowDemoActions(false);
    setCurrentDemoAction(null);
    toast.info("Demo ended", {
      description: "Click the tour badge to continue exploring.",
    });
  };

  // Cleanup highlight timeout on unmount
  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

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

  // Minimized state - small floating badge
  if (isMinimized) {
    return (
      <>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-20 left-6 z-50"
        >
          <Button
            onClick={toggleMinimize}
            className="rounded-full h-12 px-4 shadow-lg gap-2"
          >
            <Sparkles className="h-4 w-4" />
            <span className="text-sm">Tour: Step {currentStep + 1}/{tourSteps.length}</span>
            <Maximize2 className="h-4 w-4" />
          </Button>
        </motion.div>
        
        {/* Show Me How floating indicator */}
        <DemoShowMeIndicator
          visible={showDemoActions}
          currentAction={currentDemoAction}
          onSkip={handleSkipDemoAction}
          onSkipAll={handleEndDemo}
        />
      </>
    );
  }

  // Full tour guide - no blur on key pages
  const shouldBlur = !step.isKeyPage;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center p-4",
          shouldBlur ? "bg-background/80 backdrop-blur-sm" : "bg-background/60"
        )}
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
                <div className="flex items-center gap-1">
                  {/* Voice Toggle */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={toggleVoice}
                    title={voiceEnabled ? "Mute voice" : "Enable voice"}
                  >
                    {voiceEnabled ? (
                      <Volume2 className="h-4 w-4 text-primary" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                  
                  {/* Settings */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setShowSettings(!showSettings)}
                  >
                    <Settings2 className="h-4 w-4" />
                  </Button>
                  
                  {/* Minimize */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={toggleMinimize}
                    title="Minimize tour"
                  >
                    <Minimize2 className="h-4 w-4" />
                  </Button>
                  
                  {/* Close */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={handleSkip}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* Settings Panel */}
              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="py-3 px-2 mb-3 bg-background/50 rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="voice-toggle" className="text-sm flex items-center gap-2">
                          <Volume2 className="h-4 w-4" />
                          Voice Narration
                        </Label>
                        <Switch
                          id="voice-toggle"
                          checked={voiceEnabled}
                          onCheckedChange={setVoiceEnabled}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-toggle" className="text-sm flex items-center gap-2">
                          <Play className="h-4 w-4" />
                          Auto-advance Tour
                        </Label>
                        <Switch
                          id="auto-toggle"
                          checked={autoTour}
                          onCheckedChange={setAutoTour}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <Progress value={progress} className="h-1.5" />
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                <span>Step {currentStep + 1} of {tourSteps.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
            </div>

            <CardContent className="p-6 space-y-5">
              {/* Step indicator dots */}
              <div className="flex justify-center gap-1.5">
                {tourSteps.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      stopSpeech();
                      setCurrentStep(idx);
                      setVisitedSteps(prev => new Set([...prev, s.id]));
                      // Navigate to the step's route
                      if (location.pathname !== s.route) {
                        navigate(s.route);
                      }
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
                    currentStep === tourSteps.length - 1
                      ? "bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))]"
                      : "bg-primary/10 text-primary"
                  )}
                >
                  {step.icon}
                </motion.div>
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-xl font-semibold">{step.title}</h2>
                  {voiceEnabled && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={speakStep}
                      title="Read aloud"
                    >
                      <Volume2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Description */}
              <p className="text-center text-muted-foreground text-sm leading-relaxed">
                {step.description}
              </p>

              {/* Highlight box */}
              <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 flex items-start gap-2">
                <Target className="h-4 w-4 text-gold mt-0.5 flex-shrink-0" />
                <p className="text-sm text-foreground">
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
              <div className="flex flex-col gap-2 pt-2">
                {/* Show me how button - only for pages with demo actions */}
                {step.demoActions && step.demoActions.length > 0 && (
                  <Button
                    onClick={handleShowMeHow}
                    variant="secondary"
                    className="w-full gap-2"
                  >
                    <MousePointer2 className="h-4 w-4" />
                    Show Me How
                  </Button>
                )}
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={handlePrev}
                    disabled={currentStep === 0}
                    className="flex-1"
                    size="sm"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>

                  {step.action && currentStep < tourSteps.length - 1 ? (
                    <>
                      <Button
                        onClick={handleGoToFeature}
                        variant="outline"
                        className="flex-1 gap-1"
                        size="sm"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                      <Button
                        onClick={handleNext}
                        className="flex-1"
                        size="sm"
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={handleNext}
                      className="flex-1"
                      size="sm"
                    >
                      {currentStep === tourSteps.length - 1 ? (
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
              </div>

              {/* Skip link */}
              {currentStep < tourSteps.length - 1 && (
                <button
                  onClick={handleSkip}
                  className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-1"
                >
                  <SkipForward className="h-3 w-3" />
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

// Hook to manage demo tour
export function useDemoTour() {
  const [showTour, setShowTour] = useState(false);

  const startTour = () => {
    localStorage.removeItem("demo-tour-complete");
    localStorage.removeItem("demo-tour-skipped");
    setShowTour(true);
  };

  const hasCompletedTour = () => {
    return localStorage.getItem("demo-tour-complete") === "true";
  };

  const hasSkippedTour = () => {
    return localStorage.getItem("demo-tour-skipped") === "true";
  };

  const resetTour = () => {
    localStorage.removeItem("demo-tour-complete");
    localStorage.removeItem("demo-tour-skipped");
  };

  return {
    showTour,
    setShowTour,
    startTour,
    hasCompletedTour,
    hasSkippedTour,
    resetTour,
  };
}

// Button to start demo tour
export function StartDemoTourButton({ className }: { className?: string }) {
  const { startTour, showTour, setShowTour } = useDemoTour();
  const { enableDemoMode } = useDemo();

  const handleStart = () => {
    enableDemoMode();
    startTour();
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={handleStart}
        className={cn("gap-2", className)}
      >
        <Rocket className="h-4 w-4" />
        Start Demo Tour
      </Button>
      {showTour && (
        <DemoTourGuide
          onComplete={() => setShowTour(false)}
        />
      )}
    </>
  );
}
