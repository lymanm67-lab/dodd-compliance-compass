import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MousePointer2, 
  X, 
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Eye,
  AlertCircle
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
  /** Show only the icon without text */
  iconOnly?: boolean;
  /** Render as sidebar-compatible element (icon + text, no button) */
  sidebarMode?: boolean;
}

export function InteractiveHighlight({ 
  targets, 
  onComplete,
  featureName = "Feature",
  iconOnly = false,
  sidebarMode = false
}: InteractiveHighlightProps) {
  const [isActive, setIsActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [highlightStyle, setHighlightStyle] = useState<React.CSSProperties>({});
  const [elementFound, setElementFound] = useState(true);
  const overlayRef = useRef<HTMLDivElement>(null);
  const lastAutoScrollIndexRef = useRef<number | null>(null);

  const currentTarget = targets[currentIndex];

  // Close on Escape key
  useEffect(() => {
    if (!isActive) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsActive(false);
        setCurrentIndex(0);
      }
    };
    
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isActive]);

  // Update highlight position when target changes
  useEffect(() => {
    if (!isActive || !currentTarget) return;

    const updatePosition = () => {
      const element = document.querySelector(currentTarget.selector);
      if (element) {
        const rect = element.getBoundingClientRect();
        const padding = 8;
        
        setHighlightStyle({
          // Overlay is fixed; use viewport-relative rect values
          top: rect.top - padding,
          left: rect.left - padding,
          width: rect.width + padding * 2,
          height: rect.height + padding * 2,
        });
        setElementFound(true);
      } else {
        // Element not found - show fallback position
        setElementFound(false);
        setHighlightStyle({
          top: window.innerHeight / 2 - 50,
          left: window.innerWidth / 2 - 150,
          width: 300,
          height: 100,
        });
      }
    };

    // Small delay to let DOM render
    const timer = setTimeout(updatePosition, 100);
    
    // Update on resize (do NOT bind to scroll; it can create a scroll-lock loop)
    window.addEventListener("resize", updatePosition);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isActive, currentTarget, currentIndex]);

  // Auto-scroll to the current target ONCE per step (avoids trapping the user's scroll)
  useEffect(() => {
    if (!isActive || !currentTarget) return;
    if (lastAutoScrollIndexRef.current === currentIndex) return;

    const timer = setTimeout(() => {
      const element = document.querySelector(currentTarget.selector);
      if (element) {
        lastAutoScrollIndexRef.current = currentIndex;
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [isActive, currentTarget, currentIndex]);

  const handleClose = useCallback(() => {
    setIsActive(false);
    setCurrentIndex(0);
    setElementFound(true);
  }, []);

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
    handleClose();
    toast.success(`${featureName} tour complete!`, {
      description: "You've seen all the key elements."
    });
    onComplete?.();
  };

  const handleStart = () => {
    // Check if at least one target exists
    const hasValidTargets = targets.some(t => document.querySelector(t.selector));
    if (!hasValidTargets) {
      toast.error("Tour unavailable", {
        description: "The page elements for this tour couldn't be found. Try scrolling down first."
      });
      return;
    }
    setIsActive(true);
    setCurrentIndex(0);
  };

  if (!isActive) {
    // Sidebar mode: render just icon + text for use inside SidebarMenuButton
    if (sidebarMode) {
      return (
        <div onClick={handleStart} className="flex items-center gap-2 w-full">
          <Eye className="h-4 w-4" />
          <span>Show Me How</span>
        </div>
      );
    }

    return (
      <Button
        variant={iconOnly ? "ghost" : "default"}
        size={iconOnly ? "icon" : "sm"}
        onClick={handleStart}
        className={iconOnly 
          ? "h-8 w-8 sm:h-9 sm:w-9 text-white/70 hover:text-white hover:bg-white/10"
          : "gap-1 sm:gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md pulse text-xs sm:text-sm px-2 sm:px-3 h-8 sm:h-9"
        }
        title="Show Me How"
      >
        <Eye className={iconOnly ? "h-4 w-4" : "h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0"} />
        {!iconOnly && (
          <>
            <span className="hidden sm:inline">Show Me How</span>
            <span className="sm:hidden">Demo</span>
          </>
        )}
      </Button>
    );
  }

  return (
    <AnimatePresence>
      {/* Semi-transparent backdrop - allows scroll */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/50 pointer-events-none"
      />
      
      {/* Overlay content */}
      <motion.div
        ref={overlayRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 pointer-events-none overflow-visible"
      >
        {/* Highlight cutout - only show if element found */}
        {elementFound && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="absolute rounded-lg"
            style={{
              ...highlightStyle,
              boxShadow: `
                0 0 0 4px hsl(var(--primary)),
                0 0 20px 4px hsl(var(--primary) / 0.5),
                0 0 40px 8px hsl(var(--primary) / 0.3)
              `,
              background: "transparent",
            }}
          />
        )}

        {/* Tooltip - positioned to not cover highlighted element */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed pointer-events-auto z-[60]"
          style={{
            // Position tooltip below element if there's room, otherwise above
            top: elementFound 
              ? ((highlightStyle.top as number || 0) + (highlightStyle.height as number || 0) + 16 > window.innerHeight - 200)
                ? Math.max(16, (highlightStyle.top as number || 0) - 180) // Above the element
                : (highlightStyle.top as number || 0) + (highlightStyle.height as number || 0) + 16 // Below the element
              : "50%",
            left: elementFound 
              ? Math.max(16, Math.min((highlightStyle.left as number || 16), window.innerWidth - 340))
              : "50%",
            transform: elementFound ? "none" : "translate(-50%, -50%)",
            maxWidth: "320px",
          }}
        >
          <div className="bg-card border-2 border-primary rounded-lg shadow-2xl p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-primary/20">
                  {elementFound ? (
                    <MousePointer2 className="h-4 w-4 text-primary" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <h4 className="font-semibold text-foreground">{currentTarget?.title}</h4>
              </div>
              <Badge variant="secondary" className="text-xs">
                {currentIndex + 1}/{targets.length}
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">
              {elementFound 
                ? currentTarget?.description 
                : `${currentTarget?.description} (Element not visible on page)`}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                {targets.map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-2 h-2 rounded-full transition-colors",
                      i === currentIndex ? "bg-primary" : "bg-muted"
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
                  className="h-8 gap-1 bg-primary text-primary-foreground hover:bg-primary/90"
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
                  onClick={handleClose}
                  className="h-8 px-2 text-muted-foreground hover:text-foreground"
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
