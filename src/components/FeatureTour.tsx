import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
  Sparkles
} from "lucide-react";
import { Link } from "react-router-dom";

interface FeatureTourProps {
  onComplete: () => void;
  onSkip: () => void;
}

const tourSteps = [
  {
    id: 1,
    title: "Compliance Snapshot",
    description: "Start with a quick assessment to understand your compliance status across 5 key domains. It takes just 5 minutes and gives you a clear roadmap.",
    icon: ClipboardCheck,
    color: "text-primary",
    bgColor: "bg-primary/10",
    link: "/snapshot",
    linkText: "Take Snapshot",
  },
  {
    id: 2,
    title: "Compliance Calendar",
    description: "Track all your deadlines, certifications, reviews, and commitments in one place. Never miss an important date again.",
    icon: CalendarDays,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    link: "/calendar",
    linkText: "View Calendar",
  },
  {
    id: 3,
    title: "I WILL Commitments",
    description: "Set actionable goals with the I WILL framework. Define what you'll do, why, how you'll learn, implement, and launch.",
    icon: Target,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    link: "/leader-clarity",
    linkText: "Create Commitment",
  },
  {
    id: 4,
    title: "Certification Tracker",
    description: "Keep all staff certifications organized. Get automatic reminders before expirations and ensure your team stays compliant.",
    icon: GraduationCap,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    link: "/certifications",
    linkText: "Manage Certifications",
  },
  {
    id: 5,
    title: "Document Vault",
    description: "Store and organize all your compliance documents securely. Easily find policies, procedures, and important files when you need them.",
    icon: FolderOpen,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    link: "/documents",
    linkText: "Open Vault",
  },
  {
    id: 6,
    title: "POC Helper",
    description: "Create Plans of Correction quickly and professionally. Our guided templates help you respond to citations effectively.",
    icon: FileText,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    link: "/poc-helper",
    linkText: "Create POC",
  },
  {
    id: 7,
    title: "Team Collaboration",
    description: "Invite team members to collaborate on compliance tasks. Assign accountability partners and work together towards your goals.",
    icon: Users,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    link: "/teams",
    linkText: "Manage Team",
  },
];

export function FeatureTour({ onComplete, onSkip }: FeatureTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const progress = ((currentStep + 1) / tourSteps.length) * 100;
  const step = tourSteps[currentStep];
  const IconComponent = step.icon;

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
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
    localStorage.setItem("feature-tour-complete", "true");
    setIsVisible(false);
    onComplete();
  };

  const handleSkip = () => {
    localStorage.setItem("feature-tour-complete", "true");
    setIsVisible(false);
    onSkip();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
      <Card className="w-full max-w-lg shadow-2xl border-2">
        <CardContent className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              <span className="font-semibold text-foreground">Feature Tour</span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleSkip} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {currentStep + 1} of {tourSteps.length}
              </span>
              <span className="font-medium text-primary">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Content */}
          <div className="text-center space-y-4 py-4 animate-fade-in" key={step.id}>
            <div className={`w-20 h-20 rounded-2xl ${step.bgColor} flex items-center justify-center mx-auto`}>
              <IconComponent className={`h-10 w-10 ${step.color}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground mb-2">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link to={step.link}>
                {step.linkText}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center gap-1.5">
            {tourSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentStep 
                    ? "w-6 bg-primary" 
                    : index < currentStep 
                      ? "w-2 bg-primary/50" 
                      : "w-2 bg-muted"
                }`}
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
                {currentStep === tourSteps.length - 1 ? "Finish" : "Next"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function useFeatureTour() {
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const tourComplete = localStorage.getItem("feature-tour-complete");
    if (!tourComplete) {
      // Delay showing tour slightly for better UX
      const timer = setTimeout(() => setShowTour(true), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const startTour = () => setShowTour(true);
  const endTour = () => setShowTour(false);

  return { showTour, startTour, endTour };
}
