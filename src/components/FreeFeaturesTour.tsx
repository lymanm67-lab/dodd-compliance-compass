import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Camera,
  AlertTriangle,
  FileText,
  Flower2,
  DollarSign,
  Bell,
  X,
  ChevronRight,
  ChevronLeft,
  Gift,
  CheckCircle2,
  Sparkles,
  Play,
  MapPin,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const FREE_TOUR_KEY = "free-features-tour-completed";
const FREE_TOUR_SHOWN_KEY = "free-features-tour-shown";

interface TourStep {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: typeof Camera;
  color: string;
  bgColor: string;
  highlight: string;
  tips: string[];
}

const tourSteps: TourStep[] = [
  {
    id: "snapshot",
    title: "Compliance Snapshot",
    description: "Take a quick self-assessment to see your compliance status with our traffic light dashboard.",
    route: "/snapshot",
    icon: Camera,
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    highlight: "2 free per year",
    tips: [
      "Answer honestly for accurate results",
      "Export your results as PDF",
      "Compare against benchmarks"
    ]
  },
  {
    id: "mui-reporting",
    title: "MUI Reporting Guide",
    description: "Complete OAC 5123-17 incident reporting reference with step-by-step guidance.",
    route: "/mui-reporting",
    icon: AlertTriangle,
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    highlight: "Full access",
    tips: [
      "Use the decision tree for quick guidance",
      "Download the quick reference sheet",
      "Review real-world scenarios"
    ]
  },
  {
    id: "waiver-comparison",
    title: "Waiver Comparison",
    description: "Compare IO, Level One, and SELF waivers side-by-side to understand the differences.",
    route: "/waiver-comparison",
    icon: FileText,
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    highlight: "Full access",
    tips: [
      "Filter by service category",
      "See eligibility requirements",
      "Understand billing differences"
    ]
  },
  {
    id: "lifecourse",
    title: "LifeCourse Framework",
    description: "Person-centered planning tools and resources based on the Charting the LifeCourse framework.",
    route: "/lifecourse",
    icon: Flower2,
    color: "text-pink-600",
    bgColor: "bg-pink-500/10",
    highlight: "Full access",
    tips: [
      "Explore the trajectory tool",
      "Download planning worksheets",
      "Apply to person-centered planning"
    ]
  },
  {
    id: "billable-services",
    title: "Billable Services Guide",
    description: "Discover revenue opportunities with comprehensive billing rates and documentation tips.",
    route: "/billable-services",
    icon: DollarSign,
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    highlight: "Full access",
    tips: [
      "Calculate potential revenue",
      "See documentation requirements",
      "Identify missed billing opportunities"
    ]
  },
  {
    id: "dodd-changes",
    title: "DODD Changes Feed",
    description: "Stay updated on the latest regulatory changes and policy updates from DODD.",
    route: "/dodd-changes",
    icon: Bell,
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    highlight: "Basic access",
    tips: [
      "Filter by impact level",
      "Subscribe for email alerts",
      "See action items required"
    ]
  }
];

interface FreeFeaturesTourProps {
  onComplete?: () => void;
  onClose?: () => void;
}

export function FreeFeaturesTour({ onComplete, onClose }: FreeFeaturesTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const navigate = useNavigate();

  const step = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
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
  };

  const handleComplete = () => {
    localStorage.setItem(FREE_TOUR_KEY, "true");
    onComplete?.();
  };

  const handleClose = () => {
    localStorage.setItem(FREE_TOUR_KEY, "true");
    onClose?.();
  };

  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <Button
          onClick={() => setIsMinimized(false)}
          className="gap-2 bg-traffic-green hover:bg-traffic-green/90 shadow-lg"
        >
          <Gift className="h-4 w-4" />
          Continue Tour ({currentStep + 1}/{tourSteps.length})
        </Button>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-4 right-4 z-50 w-full max-w-md"
      >
        <Card className="border-2 border-traffic-green/30 shadow-2xl bg-card/95 backdrop-blur">
          <CardContent className="p-0">
            {/* Header */}
            <div className="p-4 bg-traffic-green/10 border-b border-traffic-green/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-traffic-green text-white">
                    <Gift className="h-3 w-3 mr-1" />
                    Free Features Tour
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {currentStep + 1} of {tourSteps.length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setIsMinimized(true)}
                  >
                    <MapPin className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={handleClose}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>

            {/* Content */}
            <div className="p-4">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className={cn("p-3 rounded-xl shrink-0", step.bgColor)}>
                    <step.icon className={cn("h-6 w-6", step.color)} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{step.title}</h3>
                      <Badge variant="outline" className="text-xs text-traffic-green border-traffic-green/30">
                        {step.highlight}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>

                {/* Tips */}
                <div className="bg-muted/50 rounded-lg p-3 mb-4">
                  <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
                    Pro Tips
                  </p>
                  <ul className="space-y-1.5">
                    {step.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-traffic-green shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrev}
                    disabled={currentStep === 0}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGoToFeature}
                    className="gap-1 flex-1"
                  >
                    <Play className="h-4 w-4" />
                    Try {step.title}
                  </Button>

                  <Button
                    size="sm"
                    onClick={handleNext}
                    className="gap-1 bg-traffic-green hover:bg-traffic-green/90"
                  >
                    {currentStep === tourSteps.length - 1 ? (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Finish
                      </>
                    ) : (
                      <>
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            </div>

            {/* Step indicators */}
            <div className="px-4 pb-4">
              <div className="flex justify-center gap-1.5">
                {tourSteps.map((s, index) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrentStep(index)}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      index === currentStep
                        ? "bg-traffic-green w-6"
                        : index < currentStep
                        ? "bg-traffic-green/50"
                        : "bg-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to manage tour visibility
export function useFreeFeaturesTour() {
  const [showTour, setShowTour] = useState(false);

  const hasCompletedTour = () => {
    return localStorage.getItem(FREE_TOUR_KEY) === "true";
  };

  const startTour = () => {
    setShowTour(true);
  };

  const endTour = () => {
    setShowTour(false);
    localStorage.setItem(FREE_TOUR_KEY, "true");
  };

  const resetTour = () => {
    localStorage.removeItem(FREE_TOUR_KEY);
    localStorage.removeItem(FREE_TOUR_SHOWN_KEY);
  };

  return { showTour, startTour, endTour, hasCompletedTour, resetTour };
}

// Button to start the tour
interface StartFreeFeaturesTourButtonProps {
  className?: string;
  variant?: "default" | "outline" | "ghost";
}

export function StartFreeFeaturesTourButton({ className, variant = "outline" }: StartFreeFeaturesTourButtonProps) {
  const [showTour, setShowTour] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        onClick={() => setShowTour(true)}
        className={cn("gap-2", className)}
      >
        <Gift className="h-4 w-4" />
        Free Features Tour
      </Button>
      {showTour && (
        <FreeFeaturesTour
          onComplete={() => setShowTour(false)}
          onClose={() => setShowTour(false)}
        />
      )}
    </>
  );
}
