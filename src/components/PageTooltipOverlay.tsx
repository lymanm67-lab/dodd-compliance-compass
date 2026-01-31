import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePageTooltips, TooltipTarget } from "@/hooks/usePageTooltips";
import { X, ChevronRight, SkipForward, Lightbulb, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface PageTooltipOverlayProps {
  pageId: string;
  className?: string;
}

export function PageTooltipOverlay({ pageId, className }: PageTooltipOverlayProps) {
  const {
    isActive,
    currentTooltip,
    currentIndex,
    totalTooltips,
    nextTooltip,
    skipTooltip,
    skipAll,
    highlightedElement,
  } = usePageTooltips(pageId);

  const [position, setPosition] = useState({ top: 0, left: 0 });

  // Calculate tooltip position based on highlighted element
  useEffect(() => {
    if (!highlightedElement || !currentTooltip) return;

    const rect = highlightedElement.getBoundingClientRect();
    const tooltipWidth = 320;
    const tooltipHeight = 160;
    const padding = 16;

    let top = 0;
    let left = 0;

    switch (currentTooltip.position) {
      case "top":
        top = rect.top - tooltipHeight - padding;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case "bottom":
        top = rect.bottom + padding;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case "left":
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.left - tooltipWidth - padding;
        break;
      case "right":
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.right + padding;
        break;
      default:
        top = rect.bottom + padding;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
    }

    // Keep within viewport bounds
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < padding) left = padding;
    if (left + tooltipWidth > viewportWidth - padding) left = viewportWidth - tooltipWidth - padding;
    if (top < padding) top = padding;
    if (top + tooltipHeight > viewportHeight - padding) top = viewportHeight - tooltipHeight - padding;

    setPosition({ top, left });
  }, [highlightedElement, currentTooltip]);

  if (!isActive || !currentTooltip) return null;

  return (
    <AnimatePresence>
      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 z-[90] pointer-events-none"
      />

      {/* Tooltip card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className={cn(
          "fixed z-[100] w-80 pointer-events-auto",
          className
        )}
        style={{ top: position.top, left: position.left }}
      >
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-primary/20 rounded-xl blur-xl" />

          {/* Main card */}
          <div className="relative bg-background/95 backdrop-blur-md border-2 border-primary/50 rounded-xl shadow-2xl overflow-hidden">
            {/* Progress bar */}
            <div className="h-1 bg-muted">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / totalTooltips) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="p-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <Lightbulb className="h-4 w-4 text-primary" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {currentIndex + 1} of {totalTooltips}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-foreground"
                  onClick={skipAll}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Content */}
              <h4 className="font-semibold text-foreground mb-1">
                {currentTooltip.title}
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                {currentTooltip.description}
              </p>

              {/* Actions */}
              <div className="flex items-center justify-between gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={skipTooltip}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <SkipForward className="h-4 w-4 mr-1" />
                  Skip
                </Button>
                <Button size="sm" onClick={nextTooltip} className="gap-1">
                  {currentIndex < totalTooltips - 1 ? (
                    <>
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </>
                  ) : (
                    "Got it!"
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Arrow pointer */}
          <TooltipArrow position={currentTooltip.position || "bottom"} />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function TooltipArrow({ position }: { position: string }) {
  const arrowClass = cn(
    "absolute w-3 h-3 bg-background border-primary/50 rotate-45",
    {
      "left-1/2 -translate-x-1/2 -bottom-1.5 border-b-2 border-r-2": position === "top",
      "left-1/2 -translate-x-1/2 -top-1.5 border-t-2 border-l-2": position === "bottom",
      "top-1/2 -translate-y-1/2 -right-1.5 border-t-2 border-r-2": position === "left",
      "top-1/2 -translate-y-1/2 -left-1.5 border-b-2 border-l-2": position === "right",
    }
  );

  return <div className={arrowClass} />;
}

// Button to restart tooltips for current page
interface RestartTooltipsButtonProps {
  pageId: string;
  className?: string;
}

export function RestartTooltipsButton({ pageId, className }: RestartTooltipsButtonProps) {
  const { restartTooltips, isFirstVisit } = usePageTooltips(pageId);

  if (isFirstVisit) return null;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={restartTooltips}
      className={cn("hidden sm:flex gap-2 text-muted-foreground", className)}
    >
      <RotateCcw className="h-4 w-4" />
      Show Tips
    </Button>
  );
}
