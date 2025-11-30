import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Target,
  Heart,
  Lightbulb,
  Trophy,
  PenLine,
  Mic,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  highlight: string;
  tip?: string;
}

const tourSteps: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to the Transformation Journal",
    description: "This journal helps you transform limiting 'I CAN'T' thoughts into empowering 'I WILL' commitments. Let's walk through how it works.",
    icon: <BookOpen className="h-6 w-6" />,
    highlight: "Daily reflection is proven to improve leadership effectiveness and reduce stress.",
    tip: "Most users spend just 5-10 minutes each day on their entries.",
  },
  {
    id: "icant",
    title: "Recognize Your 'I CAN'T' Moments",
    description: "Start by honestly acknowledging the limiting beliefs, fears, or excuses that showed up during your day. This awareness is the first step to transformation.",
    icon: <Target className="h-6 w-6" />,
    highlight: "Common examples: 'I CAN'T find time for documentation' or 'I CAN'T delegate because no one does it right'",
    tip: "Be specific and honest - the journal is private and for your growth.",
  },
  {
    id: "iwill",
    title: "Transform to 'I WILL' Commitment",
    description: "Now, flip your limiting thought into a specific, actionable commitment. This is the heart of the transformation process.",
    icon: <Sparkles className="h-6 w-6" />,
    highlight: "Example: 'I WILL block 30 minutes each morning for documentation before checking email'",
    tip: "Make it specific, measurable, and achievable within the next 24-48 hours.",
  },
  {
    id: "gratitude",
    title: "Cultivate Gratitude",
    description: "Document what you're grateful for. Research shows gratitude improves resilience, relationships, and overall well-being.",
    icon: <Heart className="h-6 w-6" />,
    highlight: "Try to find 3 specific things - they don't have to be big!",
    tip: "Include gratitude for your team, the individuals you serve, and small wins.",
  },
  {
    id: "reflection",
    title: "Reflect on Wins & Challenges",
    description: "Celebrate your victories and learn from your challenges. Both are essential for growth.",
    icon: <Lightbulb className="h-6 w-6" />,
    highlight: "Even small wins matter - recognizing progress builds momentum.",
    tip: "For challenges, focus on what you can learn rather than dwelling on failures.",
  },
  {
    id: "voice",
    title: "Voice Recording Feature",
    description: "Don't feel like typing? Use the microphone button next to any field to speak your thoughts, and they'll be transcribed automatically.",
    icon: <Mic className="h-6 w-6" />,
    highlight: "Voice input is perfect for capturing thoughts on the go or when you're feeling reflective.",
    tip: "Speak naturally - the transcription handles punctuation automatically.",
  },
  {
    id: "complete",
    title: "You're Ready to Start!",
    description: "You now understand how to use the Transformation Journal. Start with your first entry and begin your journey from I CAN'T to I WILL!",
    icon: <Trophy className="h-6 w-6" />,
    highlight: "Consistency is key - even 5 minutes of daily reflection creates lasting change.",
    tip: "Set a daily reminder to build the habit.",
  },
];

interface JournalGuidedTourProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

export function JournalGuidedTour({ open, onOpenChange, onComplete }: JournalGuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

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

  const handleComplete = () => {
    localStorage.setItem("journal-tour-complete", "true");
    setCurrentStep(0);
    onOpenChange(false);
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem("journal-tour-skipped", "true");
    setCurrentStep(0);
    onOpenChange(false);
  };

  if (!open) return null;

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
          <Card className="border-2 border-gold/30 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-gold/20 to-gold/5 px-6 py-4 border-b">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="outline" className="gap-1 border-gold/50 text-gold">
                  <PenLine className="h-3 w-3" />
                  Journal Tour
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
                <span>Step {currentStep + 1} of {tourSteps.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
            </div>

            <CardContent className="p-6 space-y-5">
              {/* Step dots */}
              <div className="flex justify-center gap-1.5">
                {tourSteps.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrentStep(idx)}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      idx === currentStep
                        ? "w-6 bg-gold"
                        : idx < currentStep
                        ? "bg-gold/40"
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
                      : "bg-gold/10 text-gold"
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

              {/* Highlight */}
              <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-gold mt-0.5 flex-shrink-0" />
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

                <Button
                  onClick={handleNext}
                  className="flex-1 bg-gold text-navy hover:bg-gold/90"
                >
                  {currentStep === tourSteps.length - 1 ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Start Writing
                    </>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </>
                  )}
                </Button>
              </div>

              {/* Skip link */}
              {currentStep < tourSteps.length - 1 && (
                <button
                  onClick={handleSkip}
                  className="block w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip tour and start writing
                </button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to manage journal tour
export function useJournalTour() {
  const [showTour, setShowTour] = useState(false);

  const startTour = () => {
    setShowTour(true);
  };

  const hasCompletedTour = () => {
    return localStorage.getItem("journal-tour-complete") === "true";
  };

  const hasSkippedTour = () => {
    return localStorage.getItem("journal-tour-skipped") === "true";
  };

  const resetTour = () => {
    localStorage.removeItem("journal-tour-complete");
    localStorage.removeItem("journal-tour-skipped");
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