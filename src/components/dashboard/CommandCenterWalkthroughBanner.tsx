import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "commandCenterWalkthroughDismissed";

/**
 * First-visit walkthrough shown at the top of the Command Center.
 * Replaces the old "How to complete Open Command Center" block that
 * used to live on the Pathway page. Self-dismisses via localStorage.
 */
export function CommandCenterWalkthroughBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(STORAGE_KEY) === "true";
      if (!dismissed) setVisible(true);
    } catch {
      // ignore (private browsing / quota)
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-lg border border-primary/30 bg-primary/5 p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Compass className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm sm:text-base font-semibold text-foreground">
                  Welcome to your Command Center
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={dismiss}
                  className="h-7 w-7 p-0 -mt-1 -mr-1 shrink-0"
                  aria-label="Dismiss walkthrough"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                Here's how to get the most out of this page in under a minute:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-sm text-foreground mt-3">
                <li>
                  Scroll down to the dashboard tabs and open <span className="font-medium">Overview</span> — review your Survival Index, cash reserves, and open alerts.
                </li>
                <li>
                  Switch to the <span className="font-medium">Operations</span> tab and check today's shifts, EVV exceptions, and pending tasks.
                </li>
                <li>
                  Switch to the <span className="font-medium">Compliance</span> tab and resolve any red/yellow items flagged by Audit Readiness.
                </li>
                <li>
                  Return to your Pathway anytime — this step will be marked complete, and you can move on to the <span className="font-medium">Hire</span> phase.
                </li>
              </ol>
              <div className="mt-3">
                <Button size="sm" variant="outline" onClick={dismiss}>
                  Got it
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
