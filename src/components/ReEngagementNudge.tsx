import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

const NUDGE_DISMISSED_KEY = "focusos_reengagement_dismissed";
const LAST_ACTIVITY_KEY = "focusos_last_activity";
const INACTIVE_DAYS_THRESHOLD = 7;

export function ReEngagementNudge() {
  const [isVisible, setIsVisible] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Only show to authenticated users
    if (!user) return;

    // Record current activity
    const now = Date.now();
    const lastActivity = localStorage.getItem(LAST_ACTIVITY_KEY);

    if (lastActivity) {
      const daysSinceLastActivity = (now - parseInt(lastActivity, 10)) / (1000 * 60 * 60 * 24);

      if (daysSinceLastActivity >= INACTIVE_DAYS_THRESHOLD) {
        // Check if already dismissed this session
        const dismissed = sessionStorage.getItem(NUDGE_DISMISSED_KEY);
        if (!dismissed) {
          // Show nudge after a short delay
          const timeout = setTimeout(() => setIsVisible(true), 2000);
          return () => clearTimeout(timeout);
        }
      }
    }

    // Update last activity timestamp
    localStorage.setItem(LAST_ACTIVITY_KEY, now.toString());
  }, [user]);

  // Always update activity on interactions
  useEffect(() => {
    const updateActivity = () => {
      localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
    };

    // Update on meaningful interactions
    window.addEventListener("click", updateActivity);
    return () => window.removeEventListener("click", updateActivity);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem(NUDGE_DISMISSED_KEY, "true");
    // Reset the activity so they won't see it again immediately
    localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-accent/95 to-primary/95 backdrop-blur-sm shadow-lg"
        >
          <div className="container px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <Sparkles className="w-5 h-5 text-accent-foreground shrink-0" />
                <p className="text-sm md:text-base text-accent-foreground font-medium">
                  Welcome back! You've been away for a while. 
                  <span className="hidden sm:inline"> Check what's new on your dashboard.</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link to="/command-center" onClick={handleDismiss}>
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="gap-1.5 whitespace-nowrap text-xs sm:text-sm"
                  >
                    Go to Dashboard
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                <button
                  onClick={handleDismiss}
                  className="p-1.5 rounded-full hover:bg-accent-foreground/10 text-accent-foreground/60 hover:text-accent-foreground transition-colors"
                  aria-label="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
