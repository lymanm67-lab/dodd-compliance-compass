import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TourStep {
  /** CSS selector for the target element */
  target: string;
  title: string;
  description: string;
  position?: "top" | "bottom" | "left" | "right";
}

interface GuidedTourProps {
  steps: TourStep[];
  tourId: string;
  /** Auto-start on mount if not completed before */
  autoStart?: boolean;
  onComplete?: () => void;
}

function getStorageKey(tourId: string) {
  return `focusos_tour_${tourId}_completed`;
}

export function useGuidedTour(tourId: string) {
  const [isActive, setIsActive] = useState(false);
  const isCompleted = localStorage.getItem(getStorageKey(tourId)) === "true";

  const startTour = useCallback(() => setIsActive(true), []);
  const endTour = useCallback(() => {
    setIsActive(false);
    localStorage.setItem(getStorageKey(tourId), "true");
  }, [tourId]);

  return { isActive, isCompleted, startTour, endTour };
}

export function GuidedTour({ steps, tourId, autoStart = false, onComplete }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const storageKey = getStorageKey(tourId);

  useEffect(() => {
    if (autoStart && localStorage.getItem(storageKey) !== "true") {
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [autoStart, storageKey]);

  useEffect(() => {
    if (!isVisible) return;
    const step = steps[currentStep];
    const el = document.querySelector(step.target);
    if (el) {
      const rect = el.getBoundingClientRect();
      setTargetRect(rect);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-primary", "ring-offset-2", "rounded-lg", "z-[60]", "relative");
      return () => {
        el.classList.remove("ring-2", "ring-primary", "ring-offset-2", "rounded-lg", "z-[60]", "relative");
      };
    }
  }, [isVisible, currentStep, steps]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const handleComplete = () => {
    setIsVisible(false);
    localStorage.setItem(storageKey, "true");
    onComplete?.();
  };

  if (!isVisible) return null;

  const step = steps[currentStep];
  const pos = step.position || "bottom";

  const tooltipStyle: React.CSSProperties = targetRect
    ? {
        position: "fixed",
        zIndex: 70,
        ...(pos === "bottom" && { top: targetRect.bottom + 12, left: targetRect.left }),
        ...(pos === "top" && { bottom: window.innerHeight - targetRect.top + 12, left: targetRect.left }),
        ...(pos === "right" && { top: targetRect.top, left: targetRect.right + 12 }),
        ...(pos === "left" && { top: targetRect.top, right: window.innerWidth - targetRect.left + 12 }),
        maxWidth: 340,
      }
    : { position: "fixed", bottom: 24, right: 24, zIndex: 70, maxWidth: 340 };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 z-[55] transition-opacity" onClick={handleComplete} />

      {/* Tooltip card */}
      <Card style={tooltipStyle} className="shadow-xl border-primary/20 animate-in fade-in slide-in-from-bottom-2">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary flex-shrink-0" />
              <h4 className="font-semibold text-sm">{step.title}</h4>
            </div>
            <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1 -mt-1" onClick={handleComplete}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">
              {currentStep + 1} / {steps.length}
            </span>
            <div className="flex gap-1.5">
              {currentStep > 0 && (
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={handlePrev}>
                  <ArrowLeft className="h-3 w-3 mr-1" /> Back
                </Button>
              )}
              <Button size="sm" className="h-7 text-xs" onClick={handleNext}>
                {currentStep === steps.length - 1 ? "Done" : "Next"}
                {currentStep < steps.length - 1 && <ArrowRight className="h-3 w-3 ml-1" />}
              </Button>
            </div>
          </div>
          {/* Progress dots */}
          <div className="flex justify-center gap-1">
            {steps.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-colors",
                  i === currentStep ? "bg-primary" : i < currentStep ? "bg-primary/40" : "bg-muted-foreground/20"
                )}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
