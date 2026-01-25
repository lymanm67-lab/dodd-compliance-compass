import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Sparkles, PartyPopper, ChevronRight, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";

interface TourCompletionCelebrationProps {
  isOpen: boolean;
  onClose: () => void;
  completedSteps: number;
  totalSteps: number;
}

export function TourCompletionCelebration({ 
  isOpen, 
  onClose, 
  completedSteps, 
  totalSteps 
}: TourCompletionCelebrationProps) {
  const navigate = useNavigate();
  const [showConfetti, setShowConfetti] = useState(false);

  const triggerConfetti = useCallback(() => {
    // First burst - center
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFD700', '#9b87f5', '#0EA5E9', '#22C55E', '#F97316']
    });

    // Second burst - left
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FFD700', '#9b87f5', '#0EA5E9']
      });
    }, 200);

    // Third burst - right
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#22C55E', '#F97316', '#9b87f5']
      });
    }, 400);
  }, []);

  useEffect(() => {
    if (isOpen && !showConfetti) {
      setShowConfetti(true);
      triggerConfetti();
    }
  }, [isOpen, showConfetti, triggerConfetti]);

  const handleViewSnapshot = () => {
    onClose();
    navigate("/snapshot");
  };

  const handleExplorePlans = () => {
    onClose();
    navigate("/pricing");
  };

  const handleRestartTour = () => {
    localStorage.removeItem("demo-quick-tour-complete");
    localStorage.removeItem("tour-completed-steps");
    onClose();
    window.location.reload();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-background via-background to-purple-500/5 border-purple-500/30">
        <DialogHeader className="text-center pb-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
            className="mx-auto mb-4"
          >
            <div className="relative">
              <div className="p-4 rounded-full bg-gradient-to-br from-gold/30 to-purple-500/20 border-2 border-gold/50">
                <Trophy className="h-12 w-12 text-gold" />
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="absolute -top-1 -right-1"
              >
                <PartyPopper className="h-6 w-6 text-purple-500" />
              </motion.div>
            </div>
          </motion.div>
          
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-gold via-purple-400 to-primary bg-clip-text text-transparent">
            Tour Complete!
          </DialogTitle>
          
          <DialogDescription asChild>
            <div className="space-y-3 pt-2">
              <p className="text-muted-foreground">
                Congratulations! You've explored all the key features of the FDC Compliance Toolkit.
              </p>
              
              <div className="flex items-center justify-center gap-1 py-2">
                {Array.from({ length: totalSteps }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                  >
                    <Star 
                      className={`h-5 w-5 ${
                        i < completedSteps 
                          ? "text-gold fill-gold" 
                          : "text-muted-foreground/30"
                      }`} 
                    />
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <Badge className="bg-gold/20 text-gold border-gold/30">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {completedSteps} Features Explored
                </Badge>
                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                  Tour Expert
                </Badge>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-3 py-4">
          <div className="p-3 rounded-lg bg-gradient-to-r from-primary/10 to-purple-500/10 border border-primary/20">
            <p className="text-sm font-medium text-foreground mb-1">Ready for the next step?</p>
            <p className="text-xs text-muted-foreground">
              Try the Compliance Snapshot to see your agency's actual compliance status.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRestartTour}
            className="gap-1 text-muted-foreground"
          >
            <RotateCcw className="h-4 w-4" />
            Restart Tour
          </Button>
          <div className="flex gap-2 flex-1 justify-end">
            <Button
              variant="outline"
              onClick={handleExplorePlans}
              className="border-purple-500/30 hover:bg-purple-500/10"
            >
              View Plans
            </Button>
            <Button
              onClick={handleViewSnapshot}
              className="gap-1 bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90"
            >
              Take Snapshot
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
