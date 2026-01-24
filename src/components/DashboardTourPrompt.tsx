import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

interface DashboardTourPromptProps {
  onStartTour: () => void;
}

export function DashboardTourPrompt({ onStartTour }: DashboardTourPromptProps) {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Only show for logged-in users who haven't completed or dismissed the tour
    const tourComplete = localStorage.getItem("free-features-tour-complete");
    const tourDismissed = localStorage.getItem("dashboard-tour-prompt-dismissed");
    
    if (user && !tourComplete && !tourDismissed) {
      // Show after a brief delay
      const timer = setTimeout(() => setVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleDismiss = () => {
    setDismissed(true);
    setVisible(false);
    localStorage.setItem("dashboard-tour-prompt-dismissed", "true");
  };

  const handleStartTour = () => {
    setVisible(false);
    onStartTour();
  };

  if (!visible || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Card className="w-80 shadow-xl border-primary/20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
          <CardContent className="p-4 relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 h-6 w-6"
              onClick={handleDismiss}
            >
              <X className="h-3 w-3" />
            </Button>
            
            <div className="flex gap-3 pr-6">
              <div className="p-2 rounded-lg bg-primary/10 h-fit">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Explore Your Free Tools</h4>
                <p className="text-xs text-muted-foreground">
                  Take a quick tour to discover all the compliance tools included with your account.
                </p>
                <Button 
                  size="sm" 
                  className="gap-2 mt-2"
                  onClick={handleStartTour}
                >
                  <Play className="h-3 w-3" />
                  Start Tour
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

// Floating action button version
export function TourFloatingButton({ onStartTour }: { onStartTour: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const tourComplete = localStorage.getItem("free-features-tour-complete");
    if (!tourComplete) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed bottom-24 right-6 z-40"
    >
      <Button
        onClick={onStartTour}
        className="rounded-full h-14 w-14 shadow-lg gap-0 p-0"
        title="Take a tour of free features"
      >
        <Play className="h-6 w-6" />
      </Button>
    </motion.div>
  );
}
