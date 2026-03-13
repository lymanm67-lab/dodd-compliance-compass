import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import {
  ArrowRight,
  CheckCircle2,
  Rocket,
  Map,
  Camera,
  BookOpen,
  ClipboardCheck,
  CalendarCheck,
  TrendingUp,
  Target,
  Shield,
  Users,
  Building2,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import fdcLogoGold from "@/assets/fdc-logo-gold.png";

const WELCOME_MODAL_KEY = "welcome-modal-shown";
const AUTO_TOUR_KEY = "auto-tour-started";

const isLivePreviewEnvironment = () => {
  if (typeof window === "undefined") return false;
  const { hostname, search } = window.location;
  return (
    hostname.includes("lovableproject.com") ||
    hostname.includes("lovable.app") ||
    search.includes("__lovable_token=")
  );
};

const QUIZ_OPTIONS = [
  {
    id: "starting",
    label: "Starting a new DD agency",
    icon: Building2,
  },
  {
    id: "compliance",
    label: "Getting survey-ready & compliant",
    icon: Shield,
  },
  {
    id: "operations",
    label: "Streamlining my daily operations",
    icon: Target,
  },
  {
    id: "growth",
    label: "Growing & scaling my agency",
    icon: Users,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: 1,
    title: "Tell us your goal",
    description: "Answer a quick question so we can personalize your compliance toolkit and dashboard to your needs.",
    icon: ClipboardCheck,
  },
  {
    number: 2,
    title: "Get your personalized plan",
    description: "Receive a step-by-step roadmap tailored to your provider type with checklists, tools, and deadlines.",
    icon: Map,
  },
  {
    number: 3,
    title: "Follow guided daily tasks",
    description: "Stay on track with daily compliance actions, training reminders, and document management workflows.",
    icon: CalendarCheck,
  },
  {
    number: 4,
    title: "Track progress & stay audit-ready",
    description: "Monitor your compliance score, training status, and survey readiness with real-time dashboards.",
    icon: TrendingUp,
  },
];

export function WelcomeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0); // 0 = quiz, 1 = how-it-works, 2 = choose path
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isDemoMode, enableDemoMode } = useDemo();

  useEffect(() => {
    if (isLivePreviewEnvironment()) return;

    const hasSeenWelcome = localStorage.getItem(WELCOME_MODAL_KEY);
    if (!hasSeenWelcome) {
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem(WELCOME_MODAL_KEY, "true");
    localStorage.setItem(AUTO_TOUR_KEY, "true");
    setIsOpen(false);
  };

  const handleSelectGoal = (goalId: string) => {
    setSelectedGoal(goalId);
    // Auto-advance after brief pause
    setTimeout(() => setStep(1), 400);
  };

  const handleStartTour = () => {
    handleClose();
    if (!isDemoMode) enableDemoMode();
    navigate("/user-guide");
  };

  const handleSetupAgency = () => {
    handleClose();
    navigate("/welcome");
  };

  const handleTakeSnapshot = () => {
    handleClose();
    navigate("/snapshot");
  };

  const handleExploreDashboard = () => {
    handleClose();
    if (!isDemoMode) enableDemoMode();
    navigate("/command-center");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden border-border/50 bg-background">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 pt-6 pb-2">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              onClick={() => i <= step ? setStep(i) : undefined}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                step === i ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30",
                i < step && "cursor-pointer bg-primary/50"
              )}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 0: Onboarding Quiz */}
          {step === 0 && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="px-6 pb-6 pt-2"
            >
              {/* Header with logo */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center shadow-sm">
                  <img src={fdcLogoGold} alt="FocusOS" className="h-8 w-8 object-contain" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-widest uppercase text-primary">Onboarding</p>
                  <h2 className="text-lg font-bold text-foreground">Let's personalize your experience</h2>
                </div>
              </div>

              {/* Quiz question */}
              <div className="mb-5">
                <h3 className="text-base font-semibold text-foreground mb-1">
                  What's your top priority right now?
                </h3>
                <p className="text-sm text-muted-foreground">
                  This helps us tailor your dashboard, tools, and recommendations.
                </p>
              </div>

              {/* Quiz options */}
              <div className="space-y-2.5">
                {QUIZ_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isSelected = selectedGoal === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleSelectGoal(option.id)}
                      className={cn(
                        "w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200",
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border hover:border-primary/40 hover:bg-muted/50"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className={cn(
                        "font-medium text-sm",
                        isSelected ? "text-foreground" : "text-foreground/80"
                      )}>
                        {option.label}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="h-5 w-5 text-primary ml-auto shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Skip */}
              <div className="mt-4 text-center">
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip for now
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 1: How It Works */}
          {step === 1 && (
            <motion.div
              key="how-it-works"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="px-6 pb-6 pt-2"
            >
              <div className="text-center mb-6">
                <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-1">How it works</p>
                <h2 className="text-lg font-bold text-foreground">
                  Get compliance-ready in 4 simple steps
                </h2>
                <p className="text-sm text-muted-foreground mt-1">It only takes a few minutes to get started</p>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                {HOW_IT_WORKS_STEPS.map((s, i) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.number} className="flex gap-4">
                      {/* Number + line */}
                      <div className="flex flex-col items-center">
                        <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
                          {s.number}
                        </div>
                        {i < HOW_IT_WORKS_STEPS.length - 1 && (
                          <div className="w-px flex-1 bg-border mt-1" />
                        )}
                      </div>
                      {/* Content */}
                      <div className="pb-4">
                        <h4 className="font-semibold text-sm text-foreground">{s.title}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {s.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CTA */}
              <Button onClick={() => setStep(2)} className="w-full gap-2 mt-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {/* Step 2: Choose Your Path */}
          {step === 2 && (
            <motion.div
              key="choose-path"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="px-6 pb-6 pt-2"
            >
              <div className="text-center mb-5">
                <Sparkles className="h-8 w-8 text-primary mx-auto mb-2" />
                <h2 className="text-lg font-bold text-foreground">
                  How would you like to start?
                </h2>
                <p className="text-sm text-muted-foreground mt-1">Choose the path that works best for you</p>
              </div>

              <div className="space-y-2.5">
                {/* Set Up Agency */}
                <button
                  onClick={handleSetupAgency}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-primary bg-primary/5 text-left group transition-all hover:shadow-md"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm">Set Up My Agency</h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">Personalized setup for your provider type</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </button>

                {/* Guided Tour */}
                <button
                  onClick={handleStartTour}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border text-left group transition-all hover:border-primary/40 hover:bg-muted/50"
                >
                  <div className="w-10 h-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                    <Map className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">Take the Guided Tour</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">See all features with demo data</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </button>

                {/* Compliance Snapshot */}
                <button
                  onClick={handleTakeSnapshot}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border text-left group transition-all hover:border-primary/40 hover:bg-muted/50"
                >
                  <div className="w-10 h-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">Take Compliance Snapshot</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Quick self-assessment of where you stand</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </button>

                {/* Explore */}
                <button
                  onClick={handleExploreDashboard}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border text-left group transition-all hover:border-primary/40 hover:bg-muted/50"
                >
                  <div className="w-10 h-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">Explore on My Own</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Jump in at your own pace with demo data</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </button>
              </div>

              {/* Skip */}
              <div className="mt-4 text-center">
                <button
                  onClick={handleClose}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  I'll figure it out myself
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

export function resetWelcomeModal() {
  localStorage.removeItem(WELCOME_MODAL_KEY);
  localStorage.removeItem(AUTO_TOUR_KEY);
}
