import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ClipboardCheck, Calendar, MapPin, Shield, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ONBOARDING_KEY = "focusos_onboarding_completed";

const isLivePreviewEnvironment = () => {
  if (typeof window === "undefined") return false;
  const { hostname, search } = window.location;
  return (
    hostname.includes("lovableproject.com") ||
    hostname.includes("lovable.app") ||
    search.includes("__lovable_token=")
  );
};

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  feature: string;
  tip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Compliance Command Center",
    description: "Your dashboard shows real-time compliance scores across all domains. Traffic-light scoring makes it easy to spot gaps before auditors do.",
    icon: <Shield className="h-8 w-8 text-primary" />,
    feature: "Dashboard",
    tip: "Check your Ready Score daily — aim for 90%+",
  },
  {
    title: "EVV Tracking",
    description: "Electronic Visit Verification keeps you compliant with Ohio Medicaid requirements. Clock in/out with GPS verification and generate audit-ready reports.",
    icon: <MapPin className="h-8 w-8 text-primary" />,
    feature: "EVV",
    tip: "Enable GPS on your device for automatic location capture",
  },
  {
    title: "Staff Scheduling",
    description: "Manage shifts, track coverage, and prevent gaps in service. See who's working, who's available, and fill open shifts fast.",
    icon: <Calendar className="h-8 w-8 text-primary" />,
    feature: "Scheduling",
    tip: "Set up recurring shifts to save time each week",
  },
  {
    title: "Audit Preparation",
    description: "Site prep checklists, document vault, and mock audits help you stay ready year-round. Export evidence packets in minutes, not days.",
    icon: <ClipboardCheck className="h-8 w-8 text-primary" />,
    feature: "Compliance",
    tip: "Run a mock audit quarterly to catch issues early",
  },
];

export function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isLivePreviewEnvironment()) return;

    const completed = localStorage.getItem(ONBOARDING_KEY);
    if (!completed) {
      const timer = setTimeout(() => setOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    setOpen(false);
  };

  const handleNext = () => {
    if (step < TOUR_STEPS.length - 1) setStep(step + 1);
    else handleComplete();
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  const progress = ((step + 1) / TOUR_STEPS.length) * 100;
  const current = TOUR_STEPS[step];

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleComplete(); }}>
      <DialogContent className="sm:max-w-md" aria-describedby="onboarding-desc">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Welcome Tour
            </Badge>
            <span className="text-xs text-muted-foreground">
              {step + 1} of {TOUR_STEPS.length}
            </span>
          </div>
          <DialogTitle className="sr-only">Onboarding Tour</DialogTitle>
          <DialogDescription id="onboarding-desc" className="sr-only">
            A guided tour of FocusOS key features
          </DialogDescription>
        </DialogHeader>

        <Progress value={progress} className="h-1" />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 py-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">{current.icon}</div>
              <div>
                <h3 className="font-semibold text-lg text-foreground">{current.title}</h3>
                <Badge variant="outline" className="text-xs">{current.feature}</Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{current.description}</p>
            <div className="bg-muted/50 rounded-lg p-3 border">
              <p className="text-xs font-medium text-primary">💡 Pro Tip</p>
              <p className="text-xs text-muted-foreground mt-1">{current.tip}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" size="sm" onClick={handlePrev} disabled={step === 0}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleComplete}>
              Skip
            </Button>
            <Button size="sm" onClick={handleNext}>
              {step === TOUR_STEPS.length - 1 ? "Get Started" : "Next"}
              {step < TOUR_STEPS.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
