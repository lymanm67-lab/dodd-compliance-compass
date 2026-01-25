import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MousePointer2, 
  X, 
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface HighlightTarget {
  selector: string;
  title: string;
  description: string;
}

interface InteractiveHighlightProps {
  targets: HighlightTarget[];
  onComplete?: () => void;
  featureName?: string;
}

export function InteractiveHighlight({ 
  targets, 
  onComplete,
  featureName = "Feature"
}: InteractiveHighlightProps) {
  const [isActive, setIsActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [highlightStyle, setHighlightStyle] = useState<React.CSSProperties>({});
  const overlayRef = useRef<HTMLDivElement>(null);

  const currentTarget = targets[currentIndex];

  // Update highlight position when target changes
  useEffect(() => {
    if (!isActive || !currentTarget) return;

    const updatePosition = () => {
      const element = document.querySelector(currentTarget.selector);
      if (element) {
        const rect = element.getBoundingClientRect();
        const padding = 8;
        
        setHighlightStyle({
          top: rect.top - padding + window.scrollY,
          left: rect.left - padding,
          width: rect.width + padding * 2,
          height: rect.height + padding * 2,
        });

        // Scroll element into view if needed
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    updatePosition();
    
    // Update on resize/scroll
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition);
    
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
    };
  }, [isActive, currentTarget, currentIndex]);

  const handleNext = () => {
    if (currentIndex < targets.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleComplete = () => {
    setIsActive(false);
    setCurrentIndex(0);
    toast.success(`${featureName} tour complete!`, {
      description: "You've seen all the key elements."
    });
    onComplete?.();
  };

  const handleStart = () => {
    setIsActive(true);
    setCurrentIndex(0);
  };

  if (!isActive) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleStart}
        className="gap-1.5 border-gold/50 text-gold hover:bg-gold/10"
      >
        <Eye className="h-3.5 w-3.5" />
        Show Me How
      </Button>
    );
  }

  return (
    <AnimatePresence>
      {/* Overlay */}
      <motion.div
        ref={overlayRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 pointer-events-none"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
      >
        {/* Highlight cutout */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="absolute rounded-lg pointer-events-auto"
          style={{
            ...highlightStyle,
            boxShadow: `
              0 0 0 4px hsl(var(--gold)),
              0 0 20px 4px hsl(var(--gold) / 0.5),
              0 0 40px 8px hsl(var(--gold) / 0.3)
            `,
            background: "transparent",
          }}
        />

        {/* Tooltip */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute pointer-events-auto"
          style={{
            top: (highlightStyle.top as number || 0) + (highlightStyle.height as number || 0) + 16,
            left: Math.max(16, (highlightStyle.left as number || 0)),
            maxWidth: "320px",
          }}
        >
          <div className="bg-card border-2 border-gold rounded-lg shadow-2xl p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-gold/20">
                  <MousePointer2 className="h-4 w-4 text-gold" />
                </div>
                <h4 className="font-semibold text-foreground">{currentTarget?.title}</h4>
              </div>
              <Badge variant="secondary" className="text-xs">
                {currentIndex + 1}/{targets.length}
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              {currentTarget?.description}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                {targets.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-2 h-2 rounded-full transition-colors",
                      i === currentIndex ? "bg-gold" : "bg-muted"
                    )}
                  />
                ))}
              </div>

              <div className="flex gap-2">
                {currentIndex > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handlePrev}
                    className="h-8 px-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                )}
                
                <Button
                  size="sm"
                  onClick={handleNext}
                  className="h-8 gap-1 bg-gold text-navy hover:bg-gold/90"
                >
                  {currentIndex < targets.length - 1 ? (
                    <>
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Done
                    </>
                  )}
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsActive(false)}
                  className="h-8 px-2 text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Wrapper component for pages to define their highlights
export function useInteractiveHighlights(pageId: string) {
  const [hasSeenHighlight, setHasSeenHighlight] = useState(() => {
    return localStorage.getItem(`highlight-seen-${pageId}`) === "true";
  });

  const markAsSeen = () => {
    localStorage.setItem(`highlight-seen-${pageId}`, "true");
    setHasSeenHighlight(true);
  };

  const reset = () => {
    localStorage.removeItem(`highlight-seen-${pageId}`);
    setHasSeenHighlight(false);
  };

  return { hasSeenHighlight, markAsSeen, reset };
}
