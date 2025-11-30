import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  X, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  ChevronDown,
  ChevronUp,
  MapPin,
  Eye,
  CheckCircle2,
  Play,
  Pause,
  SkipForward
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface TourStep {
  id: string;
  title: string;
  description: string;
  route: string;
  highlights: string[];
  demoDataFeatures: string[];
  tipText: string;
  category: "assessment" | "preparation" | "tracking" | "management";
}

const tourSteps: TourStep[] = [
  {
    id: "snapshot",
    title: "Compliance Snapshot",
    description: "Start with a 5-minute self-assessment to understand your compliance status across 5 key domains using the SCALE framework.",
    route: "/snapshot",
    highlights: [
      "Traffic light scoring (Green/Yellow/Red)",
      "5 compliance domains evaluated",
      "Instant actionable recommendations"
    ],
    demoDataFeatures: [
      "Pre-filled assessment results showing mixed compliance status",
      "Sample scores across Structure, Compliance, Accountability, Leadership, Excellence"
    ],
    tipText: "Take the snapshot first to establish your baseline!",
    category: "assessment"
  },
  {
    id: "dashboard",
    title: "Your Dashboard",
    description: "View your compliance overview, upcoming deadlines, and quick actions all in one place.",
    route: "/dashboard",
    highlights: [
      "At-a-glance compliance status",
      "Upcoming deadlines and alerts",
      "Quick access to all features"
    ],
    demoDataFeatures: [
      "Sample compliance scores from snapshot",
      "Demo upcoming events and certifications",
      "Recent activity summary"
    ],
    tipText: "Your dashboard updates in real-time as you track progress.",
    category: "management"
  },
  {
    id: "site-prep",
    title: "Site Prep Checklist",
    description: "Prepare for your DODD site visit with our comprehensive 16-item checklist organized by compliance domain.",
    route: "/site-prep",
    highlights: [
      "Domain-organized checklist",
      "Task assignment and due dates",
      "Progress tracking with notes"
    ],
    demoDataFeatures: [
      "Mix of completed, in-progress, and not-started items",
      "Sample assignments and notes",
      "Realistic due dates"
    ],
    tipText: "Assign items to team members and track with due dates!",
    category: "preparation"
  },
  {
    id: "calendar",
    title: "Compliance Calendar",
    description: "Never miss a deadline! Track all certifications, reviews, drills, and I WILL commitments in one unified calendar.",
    route: "/calendar",
    highlights: [
      "Automatic deadline reminders",
      "Integration with I WILL goals",
      "Color-coded urgency indicators"
    ],
    demoDataFeatures: [
      "10+ sample events with various types",
      "Urgent deadlines within 7 days",
      "Completed events history"
    ],
    tipText: "Events within 7 days appear in the Urgent section!",
    category: "tracking"
  },
  {
    id: "training",
    title: "Training Matrix",
    description: "Track all staff training and certifications. Know instantly who needs renewal and when.",
    route: "/training",
    highlights: [
      "Staff-by-training matrix view",
      "Expiration date tracking",
      "Visual status indicators"
    ],
    demoDataFeatures: [
      "7 sample staff members",
      "Multiple training types per staff",
      "Mix of current, expiring, and expired statuses"
    ],
    tipText: "Click any staff member to see their full training details.",
    category: "tracking"
  },
  {
    id: "certifications",
    title: "Certification Tracker",
    description: "Manage staff certifications with automatic expiration alerts. Never get caught with expired certs again.",
    route: "/certifications",
    highlights: [
      "Certification type management",
      "Automatic expiration alerts",
      "Staff certification history"
    ],
    demoDataFeatures: [
      "Common certification types pre-loaded",
      "Sample certifications with various expiration dates",
      "Staff with expiring and expired certs"
    ],
    tipText: "Set up email alerts to get notified before expirations!",
    category: "tracking"
  },
  {
    id: "iwill",
    title: "I WILL Commitments",
    description: "Set actionable compliance goals using the I WILL framework: Intent, Why, Implement, Learn, Launch.",
    route: "/leader-clarity",
    highlights: [
      "Structured goal framework",
      "Progress tracking",
      "Accountability partner support"
    ],
    demoDataFeatures: [
      "4 sample commitments at various progress levels",
      "Mix of active and completed goals",
      "Target dates integrated with calendar"
    ],
    tipText: "Link commitments to calendar dates for reminders!",
    category: "management"
  },
  {
    id: "evaluate",
    title: "Idea Evaluator",
    description: "Thinking about a new service or expansion? Evaluate the compliance and operational impact before committing.",
    route: "/evaluate",
    highlights: [
      "AI-powered risk assessment",
      "5-dimension scoring",
      "Actionable recommendations"
    ],
    demoDataFeatures: [
      "3 pre-evaluated sample ideas",
      "Green, yellow, and red outcome examples",
      "Sample form data to try"
    ],
    tipText: "Use the pre-fill button to see a sample evaluation!",
    category: "assessment"
  },
  {
    id: "poc-helper",
    title: "POC Helper",
    description: "Create professional Plans of Correction quickly. Our templates guide you through each required element.",
    route: "/poc-helper",
    highlights: [
      "Citation-specific templates",
      "Root cause analysis prompts",
      "PDF export functionality"
    ],
    demoDataFeatures: [
      "4 sample POCs in various stages",
      "Common citation types covered",
      "Complete and draft examples"
    ],
    tipText: "Export your POC to PDF for submission!",
    category: "management"
  },
  {
    id: "analytics",
    title: "Progress Analytics",
    description: "Visualize your compliance journey with charts and trends. See what's improving and what needs attention.",
    route: "/analytics",
    highlights: [
      "Progress over time charts",
      "Domain comparison views",
      "Achievement tracking"
    ],
    demoDataFeatures: [
      "Sample historical data",
      "Trend visualizations",
      "Compliance score progression"
    ],
    tipText: "Review analytics monthly to track improvement!",
    category: "tracking"
  }
];

interface DemoFeatureTourProps {
  onComplete?: () => void;
  onClose?: () => void;
}

export function DemoFeatureTour({ onComplete, onClose }: DemoFeatureTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [visitedSteps, setVisitedSteps] = useState<Set<string>>(new Set());
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { enableDemoMode, isDemoMode } = useDemo();

  const currentStep = tourSteps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / tourSteps.length) * 100;

  useEffect(() => {
    if (!isDemoMode) {
      enableDemoMode();
    }
  }, [isDemoMode, enableDemoMode]);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const timer = setTimeout(() => {
      if (currentStepIndex < tourSteps.length - 1) {
        handleNext();
      } else {
        setIsAutoPlaying(false);
        onComplete?.();
      }
    }, 8000);

    return () => clearTimeout(timer);
  }, [currentStepIndex, isAutoPlaying]);

  // Track visited steps
  useEffect(() => {
    setVisitedSteps(prev => new Set([...prev, currentStep.id]));
  }, [currentStep.id]);

  const handleNext = useCallback(() => {
    if (currentStepIndex < tourSteps.length - 1) {
      const nextStep = tourSteps[currentStepIndex + 1];
      setCurrentStepIndex(currentStepIndex + 1);
      navigate(nextStep.route);
    } else {
      localStorage.setItem("demo-feature-tour-complete", "true");
      onComplete?.();
    }
  }, [currentStepIndex, navigate, onComplete]);

  const handlePrev = useCallback(() => {
    if (currentStepIndex > 0) {
      const prevStep = tourSteps[currentStepIndex - 1];
      setCurrentStepIndex(currentStepIndex - 1);
      navigate(prevStep.route);
    }
  }, [currentStepIndex, navigate]);

  const handleGoToStep = useCallback((index: number) => {
    setCurrentStepIndex(index);
    navigate(tourSteps[index].route);
  }, [navigate]);

  const handleViewFeature = useCallback(() => {
    navigate(currentStep.route);
  }, [currentStep.route, navigate]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "assessment": return "bg-purple-500/10 text-purple-500 border-purple-500/30";
      case "preparation": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
      case "tracking": return "bg-blue-500/10 text-blue-500 border-blue-500/30";
      case "management": return "bg-amber-500/10 text-amber-500 border-amber-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-4 right-4 z-50 w-[420px] max-w-[calc(100vw-2rem)]"
      >
        <Card className="shadow-2xl border-2 border-accent/30 bg-background/95 backdrop-blur-sm">
          {/* Header */}
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                <CardTitle className="text-base">Feature Tour</CardTitle>
                <Badge variant="outline" className="text-xs">
                  {currentStepIndex + 1}/{tourSteps.length}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7"
                  onClick={() => {
                    localStorage.setItem("demo-feature-tour-complete", "true");
                    onClose?.();
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Progress value={progress} className="h-1.5 mt-2" />
          </CardHeader>

          {isExpanded && (
            <CardContent className="pt-2 space-y-4">
              {/* Current Step Info */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className={cn("text-xs", getCategoryColor(currentStep.category))}>
                        {currentStep.category}
                      </Badge>
                      {visitedSteps.has(currentStep.id) && (
                        <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground">{currentStep.title}</h3>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleViewFeature}
                    className="gap-1 text-xs shrink-0"
                  >
                    <Eye className="h-3 w-3" />
                    View
                  </Button>
                </div>
                
                <p className="text-sm text-muted-foreground">{currentStep.description}</p>

                {/* Highlights */}
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-foreground">Key Features:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {currentStep.highlights.map((highlight, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {highlight}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Demo Data Info */}
                <div className="p-2 bg-accent/10 rounded-lg border border-accent/20">
                  <p className="text-xs font-medium text-accent mb-1">Demo Data Active:</p>
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {currentStep.demoDataFeatures.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className="text-accent">•</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tip */}
                <div className="flex items-start gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                  <span><strong>Tip:</strong> {currentStep.tipText}</span>
                </div>
              </div>

              {/* Step Dots */}
              <div className="flex justify-center gap-1 py-2">
                {tourSteps.map((step, index) => (
                  <button
                    key={step.id}
                    onClick={() => handleGoToStep(index)}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      index === currentStepIndex 
                        ? "w-6 bg-primary" 
                        : visitedSteps.has(step.id)
                          ? "w-2 bg-primary/50" 
                          : "w-2 bg-muted hover:bg-muted-foreground/30"
                    )}
                    title={step.title}
                  />
                ))}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between pt-2 border-t">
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
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                    className="gap-1"
                  >
                    {isAutoPlaying ? (
                      <><Pause className="h-3 w-3" /> Pause</>
                    ) : (
                      <><Play className="h-3 w-3" /> Auto</>
                    )}
                  </Button>
                  
                  <Button
                    size="sm"
                    onClick={handleNext}
                    className="gap-1"
                  >
                    {currentStepIndex === tourSteps.length - 1 ? "Finish" : "Next"}
                    {currentStepIndex < tourSteps.length - 1 && <ArrowRight className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to manage feature tour state
export function useDemoFeatureTour() {
  const [isActive, setIsActive] = useState(false);

  const startTour = () => setIsActive(true);
  const endTour = () => setIsActive(false);
  
  const hasCompletedTour = () => {
    return localStorage.getItem("demo-feature-tour-complete") === "true";
  };

  const resetTour = () => {
    localStorage.removeItem("demo-feature-tour-complete");
  };

  return { isActive, startTour, endTour, hasCompletedTour, resetTour };
}

// Button to start the feature tour
export function StartFeatureTourButton({ className }: { className?: string }) {
  const [showTour, setShowTour] = useState(false);

  return (
    <>
      <Button 
        onClick={() => setShowTour(true)}
        variant="outline" 
        size="sm" 
        className={cn("gap-2", className)}
      >
        <MapPin className="h-4 w-4" />
        Guided Feature Tour
      </Button>
      {showTour && (
        <DemoFeatureTour 
          onComplete={() => setShowTour(false)} 
          onClose={() => setShowTour(false)} 
        />
      )}
    </>
  );
}