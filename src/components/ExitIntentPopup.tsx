import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ClipboardCheck, ArrowRight, X, Clock, Shield, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const EXIT_INTENT_KEY = "focusos_exit_intent_dismissed";
const EXIT_INTENT_COOLDOWN_HOURS = 24;

export function ExitIntentPopup() {
  const [isOpen, setIsOpen] = useState(false);

  const shouldShow = useCallback(() => {
    // Don't show on authenticated pages
    if (window.location.pathname.startsWith("/dashboard") || 
        window.location.pathname.startsWith("/command-center")) {
      return false;
    }
    // Don't show if snapshot already completed
    if (localStorage.getItem("complianceResults")) return false;
    // Check cooldown
    const dismissed = localStorage.getItem(EXIT_INTENT_KEY);
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      const hoursElapsed = (Date.now() - dismissedAt) / (1000 * 60 * 60);
      if (hoursElapsed < EXIT_INTENT_COOLDOWN_HOURS) return false;
    }
    return true;
  }, []);

  useEffect(() => {
    if (!shouldShow()) return;

    let triggered = false;

    const handleMouseLeave = (e: MouseEvent) => {
      // Only trigger when mouse moves toward top of viewport (exit intent)
      if (e.clientY <= 5 && !triggered) {
        triggered = true;
        setIsOpen(true);
      }
    };

    // Delay adding listener so it doesn't fire immediately
    const timeout = setTimeout(() => {
      document.addEventListener("mouseleave", handleMouseLeave);
    }, 5000);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [shouldShow]);

  const handleDismiss = () => {
    setIsOpen(false);
    localStorage.setItem(EXIT_INTENT_KEY, Date.now().toString());
  };

  const benefits = [
    { icon: Clock, text: "Takes only 5 minutes" },
    { icon: Shield, text: "No account required" },
    { icon: CheckCircle, text: "Instant results" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleDismiss(); }}>
      <DialogContent className="sm:max-w-md border-accent/30 bg-gradient-to-br from-background via-background to-accent/5">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <motion.div
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center shadow-lg"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <ClipboardCheck className="w-6 h-6 text-accent-foreground" />
            </motion.div>
            <div>
              <DialogTitle className="text-lg font-display">
                Wait — before you go!
              </DialogTitle>
              <DialogDescription className="text-sm">
                See where your agency stands in 5 minutes
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Get your free <span className="font-medium text-foreground">FocusOS Compliance Snapshot</span> — 
            a quick assessment across 5 key compliance domains. No account needed, instant results.
          </p>

          <div className="flex flex-wrap gap-3">
            {benefits.map((benefit, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <benefit.icon className="w-3.5 h-3.5 text-accent" />
                <span>{benefit.text}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Link to="/snapshot" onClick={handleDismiss}>
              <Button className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                Start Free Snapshot
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              No thanks, I'll explore on my own
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
