import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  ArrowRight, 
  ArrowLeft,
  ClipboardCheck,
  CalendarDays,
  Target,
  GraduationCap,
  FolderOpen,
  FileText,
  Users,
  Sparkles,
  Rocket,
  BarChart3,
  ListChecks,
  Play,
  Eye
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

interface WalkthroughStep {
  id: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  route: string;
  buttonText: string;
  features: string[];
}

const walkthroughSteps: WalkthroughStep[] = [
  {
    id: 1,
    title: "Compliance Snapshot",
    description: "Start with a quick 5-minute assessment to understand your compliance status across 5 key domains. Get a clear roadmap for improvement.",
    icon: ClipboardCheck,
    color: "text-primary",
    bgColor: "bg-primary/10",
    route: "/snapshot",
    buttonText: "View Demo Snapshot",
    features: ["5-domain assessment", "Traffic light scoring", "Action recommendations"],
  },
  {
    id: 2,
    title: "Site Prep Checklist",
    description: "Prepare for your site visit with our comprehensive checklist. Track progress, assign tasks, and ensure nothing is missed.",
    icon: ListChecks,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    route: "/site-prep",
    buttonText: "View Demo Checklist",
    features: ["Pre-built checklist items", "Assignment tracking", "Due date management"],
  },
  {
    id: 3,
    title: "Compliance Calendar",
    description: "Track all your deadlines, certifications, reviews, and commitments in one place. Never miss an important date again.",
    icon: CalendarDays,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    route: "/calendar",
    buttonText: "View Demo Calendar",
    features: ["Deadline tracking", "Automatic reminders", "I WILL integration"],
  },
  {
    id: 4,
    title: "I WILL Commitments",
    description: "Set actionable goals with the I WILL framework. Define what you'll do, why, how you'll learn, implement, and launch.",
    icon: Target,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    route: "/leader-clarity",
    buttonText: "View Demo Commitments",
    features: ["Goal tracking", "Accountability partners", "Progress monitoring"],
  },
  {
    id: 5,
    title: "Certification Tracker",
    description: "Keep all staff certifications organized. Get automatic reminders before expirations and ensure your team stays compliant.",
    icon: GraduationCap,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    route: "/certifications",
    buttonText: "View Demo Certifications",
    features: ["Staff management", "Expiration alerts", "Certification history"],
  },
  {
    id: 6,
    title: "Document Vault",
    description: "Store and organize all your compliance documents securely. Easily find policies, procedures, and important files.",
    icon: FolderOpen,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    route: "/documents",
    buttonText: "View Demo Documents",
    features: ["Secure storage", "Category organization", "Quick search"],
  },
  {
    id: 7,
    title: "POC Helper",
    description: "Create Plans of Correction quickly and professionally. Our guided templates help you respond to citations effectively.",
    icon: FileText,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    route: "/poc-helper",
    buttonText: "View Demo POCs",
    features: ["Citation templates", "Step-by-step guidance", "Export to PDF"],
  },
  {
    id: 8,
    title: "Agency Startup Guide",
    description: "Starting a new DD agency? Our comprehensive guide walks you through every step from planning to certification.",
    icon: Rocket,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    route: "/agency-startup",
    buttonText: "View Demo Progress",
    features: ["Step-by-step modules", "Progress tracking", "Resource links"],
  },
  {
    id: 9,
    title: "Progress Analytics",
    description: "Track your compliance journey with visual analytics. See trends, identify areas for improvement, and celebrate wins.",
    icon: BarChart3,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    route: "/analytics",
    buttonText: "View Demo Analytics",
    features: ["Visual dashboards", "Trend analysis", "Progress reports"],
  },
];

interface DemoWalkthroughProps {
  onComplete?: () => void;
  onSkip?: () => void;
}

export function DemoWalkthrough({ onComplete, onSkip }: DemoWalkthroughProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const { isDemoMode, enableDemoMode } = useDemo();
  const navigate = useNavigate();

  const progress = ((currentStep + 1) / walkthroughSteps.length) * 100;
  const step = walkthroughSteps[currentStep];
  const IconComponent = step.icon;

  useEffect(() => {
    // Auto-enable demo mode when walkthrough starts
    if (!isDemoMode) {
      enableDemoMode();
    }
  }, [isDemoMode, enableDemoMode]);

  const handleNext = () => {
    if (currentStep < walkthroughSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem("demo-walkthrough-complete", "true");
    setIsVisible(false);
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem("demo-walkthrough-complete", "true");
    setIsVisible(false);
    onSkip?.();
  };

  const handleGoToFeature = () => {
    handleComplete();
    navigate(step.route);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
      <Card className="w-full max-w-xl shadow-2xl border-2">
        <CardContent className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <span className="font-semibold text-foreground">Demo Walkthrough</span>
              <Badge variant="outline" className="text-xs">Sample Data Active</Badge>
            </div>
            <Button variant="ghost" size="icon" onClick={handleSkip} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Feature {currentStep + 1} of {walkthroughSteps.length}
              </span>
              <span className="font-medium text-primary">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Content */}
          <div className="space-y-4 py-4 animate-fade-in" key={step.id}>
            <div className="flex items-start gap-4">
              <div className={cn("w-16 h-16 rounded-xl flex items-center justify-center shrink-0", step.bgColor)}>
                <IconComponent className={cn("h-8 w-8", step.color)} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-foreground mb-1">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
            
            {/* Features List */}
            <div className="flex flex-wrap gap-2">
              {step.features.map((feature, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {feature}
                </Badge>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button onClick={handleGoToFeature} className="flex-1 gap-2">
                <Eye className="h-4 w-4" />
                {step.buttonText}
              </Button>
            </div>
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center gap-1">
            {walkthroughSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={cn(
                  "h-2 rounded-full transition-all",
                  index === currentStep 
                    ? "w-6 bg-primary" 
                    : index < currentStep 
                      ? "w-2 bg-primary/50" 
                      : "w-2 bg-muted"
                )}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-2">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={handleSkip}>
                Skip Tour
              </Button>
              <Button onClick={handleNext} className="gap-2">
                {currentStep === walkthroughSteps.length - 1 ? "Finish" : "Next"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function useDemoWalkthrough() {
  const [showWalkthrough, setShowWalkthrough] = useState(false);

  const startWalkthrough = () => setShowWalkthrough(true);
  const endWalkthrough = () => setShowWalkthrough(false);

  const hasCompletedWalkthrough = () => {
    return localStorage.getItem("demo-walkthrough-complete") === "true";
  };

  const resetWalkthrough = () => {
    localStorage.removeItem("demo-walkthrough-complete");
  };

  return { showWalkthrough, startWalkthrough, endWalkthrough, hasCompletedWalkthrough, resetWalkthrough };
}

// Compact button to start the walkthrough
export function StartDemoWalkthroughButton({ className }: { className?: string }) {
  const { startWalkthrough } = useDemoWalkthrough();
  const [show, setShow] = useState(false);

  const handleClick = () => {
    setShow(true);
  };

  return (
    <>
      <Button 
        onClick={handleClick}
        variant="outline" 
        size="sm" 
        className={cn("gap-2", className)}
      >
        <Play className="h-4 w-4" />
        Start Demo Tour
      </Button>
      {show && <DemoWalkthrough onComplete={() => setShow(false)} onSkip={() => setShow(false)} />}
    </>
  );
}
