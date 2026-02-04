import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import {
  Sparkles,
  Map,
  BookOpen,
  Camera,
  ArrowRight,
  CheckCircle2,
  Rocket,
  Target,
  GraduationCap,
} from "lucide-react";
import fdcLogoGold from "@/assets/fdc-logo-gold.png";

const WELCOME_MODAL_KEY = "welcome-modal-shown";
const AUTO_TOUR_KEY = "auto-tour-started";

export function WelcomeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [autoStarting, setAutoStarting] = useState(false);
  const navigate = useNavigate();
  const { isDemoMode, enableDemoMode } = useDemo();

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem(WELCOME_MODAL_KEY);
    const hasAutoStarted = localStorage.getItem(AUTO_TOUR_KEY);
    
    if (!hasSeenWelcome) {
      // For brand new users, auto-start the guided tour after a brief welcome
      if (!hasAutoStarted) {
        const timer = setTimeout(() => {
          setIsOpen(true);
          // Auto-advance to step 1 after showing welcome briefly
          setTimeout(() => {
            setStep(1);
          }, 2000);
        }, 500);
        return () => clearTimeout(timer);
      } else {
        // User dismissed auto-start, show modal normally
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem(WELCOME_MODAL_KEY, "true");
    localStorage.setItem(AUTO_TOUR_KEY, "true");
    setIsOpen(false);
  };

  const handleStartTour = () => {
    setAutoStarting(true);
    handleClose();
    if (!isDemoMode) {
      enableDemoMode();
    }
    // Navigate to user guide which has the guided tour
    navigate("/user-guide");
  };

  const handleTakeSnapshot = () => {
    handleClose();
    navigate("/snapshot");
  };

  const handleExploreDashboard = () => {
    handleClose();
    if (!isDemoMode) {
      enableDemoMode();
    }
    navigate("/command-center");
  };

  const steps = [
    {
      title: "Welcome to Compliance Hub!",
      description: "Your complete toolkit for DODD compliance success. Let's get you started on the right foot.",
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-center py-6">
            <div className="relative">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center shadow-lg">
                <img src={fdcLogoGold} alt="FocusOS Logo" className="h-20 w-20 object-contain" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gold flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-navy" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-lg bg-muted/50">
              <Target className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-xs font-medium">Prepare</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <GraduationCap className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-xs font-medium">Learn</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-xs font-medium">Succeed</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "How would you like to start?",
      description: "Choose the path that works best for you.",
      content: (
        <div className="space-y-3">
          <Card 
            className="cursor-pointer border-2 hover:border-primary transition-colors group"
            onClick={() => {
              handleClose();
              navigate("/welcome");
            }}
          >
            <CardContent className="p-4 flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Rocket className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold">Set Up Your Agency</h4>
                  <Badge className="bg-accent text-accent-foreground text-xs">Recommended</Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure your provider type for a personalized experience
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer border-2 hover:border-primary transition-colors group"
            onClick={handleStartTour}
          >
            <CardContent className="p-4 flex items-start gap-4">
              <div className="p-2 rounded-lg bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                <Map className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">Take the Guided Tour</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Step-by-step walkthrough with demo data to see all features
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer border-2 hover:border-primary transition-colors group"
            onClick={handleTakeSnapshot}
          >
            <CardContent className="p-4 flex items-start gap-4">
              <div className="p-2 rounded-lg bg-amber-500/10 group-hover:bg-amber-500/20 transition-colors">
                <Camera className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">Take Compliance Snapshot</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Quick self-assessment to see where you stand
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer border-2 hover:border-primary transition-colors group"
            onClick={handleExploreDashboard}
          >
            <CardContent className="p-4 flex items-start gap-4">
              <div className="p-2 rounded-lg bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                <BookOpen className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">Explore with Demo Data</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Jump in and explore at your own pace
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  const currentStep = steps[step];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{currentStep.title}</DialogTitle>
          <DialogDescription>{currentStep.description}</DialogDescription>
        </DialogHeader>
        
        {currentStep.content}

        <DialogFooter className="flex-row gap-2 sm:justify-between">
          {step === 0 ? (
            <>
              <Button variant="ghost" onClick={handleClose}>
                Skip for now
              </Button>
              <Button onClick={() => setStep(1)} className="gap-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <div className="flex flex-col gap-2 w-full">
              <Button onClick={() => { handleClose(); navigate("/welcome"); }} className="gap-2 w-full">
                <Rocket className="h-4 w-4" />
                Set Up Agency (Recommended)
              </Button>
              <Button variant="ghost" onClick={handleClose} className="w-full text-muted-foreground">
                I'll explore on my own
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function resetWelcomeModal() {
  localStorage.removeItem(WELCOME_MODAL_KEY);
  localStorage.removeItem(AUTO_TOUR_KEY);
}
