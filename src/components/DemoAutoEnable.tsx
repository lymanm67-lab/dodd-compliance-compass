import { useEffect, useState } from "react";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, FlaskConical, Sparkles, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const DEMO_AUTO_DISMISSED_KEY = "demo-auto-dismissed";
const DEMO_FIRST_VISIT_KEY = "demo-first-visit-checked";

export function useDemoAutoEnable() {
  const { isDemoMode, enableDemoMode } = useDemo();
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if this is a first-time visitor
    const hasVisited = localStorage.getItem(DEMO_FIRST_VISIT_KEY);
    const hasDismissed = localStorage.getItem(DEMO_AUTO_DISMISSED_KEY);

    if (!hasVisited && !hasDismissed && !isDemoMode) {
      // Mark as visited
      localStorage.setItem(DEMO_FIRST_VISIT_KEY, "true");
      // Show demo prompt after a short delay
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isDemoMode]);

  const enableDemo = () => {
    enableDemoMode();
    setShowPrompt(false);
  };

  const dismissPrompt = () => {
    localStorage.setItem(DEMO_AUTO_DISMISSED_KEY, "true");
    setShowPrompt(false);
  };

  const resetAutoEnable = () => {
    localStorage.removeItem(DEMO_AUTO_DISMISSED_KEY);
    localStorage.removeItem(DEMO_FIRST_VISIT_KEY);
  };

  return {
    showPrompt,
    enableDemo,
    dismissPrompt,
    resetAutoEnable,
  };
}

export function DemoAutoEnablePrompt() {
  const { showPrompt, enableDemo, dismissPrompt } = useDemoAutoEnable();

  if (!showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50"
      >
        <Card className="border-2 border-amber-500/30 shadow-xl bg-background/95 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 flex-shrink-0">
                <FlaskConical className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-sm">Try Demo Mode</h4>
                  <Badge variant="secondary" className="text-[10px]">
                    <Sparkles className="h-2.5 w-2.5 mr-1" />
                    New
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Explore the platform with realistic sample data. See how compliance tracking works before signing up.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={enableDemo}
                    className="gap-1.5 h-8"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Demo
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={dismissPrompt}
                    className="h-8 text-xs text-muted-foreground"
                  >
                    Maybe later
                  </Button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 flex-shrink-0"
                onClick={dismissPrompt}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

// Settings component to reset auto-enable
export function DemoAutoEnableSettings() {
  const { resetAutoEnable } = useDemoAutoEnable();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        resetAutoEnable();
        window.location.reload();
      }}
      className="text-xs text-muted-foreground"
    >
      Reset First-Visit Prompt
    </Button>
  );
}
