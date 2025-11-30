import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import {
  Trophy,
  Star,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Share2,
  Camera,
} from "lucide-react";

const DEMO_COMPLETION_KEY = "demo-completion-celebrated";

interface DemoCompletionCelebrationProps {
  pagesVisited: string[];
  totalPages?: number;
  onClose?: () => void;
}

export function DemoCompletionCelebration({ 
  pagesVisited, 
  totalPages = 8,
  onClose 
}: DemoCompletionCelebrationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { isDemoMode } = useDemo();

  const completionPercentage = Math.round((pagesVisited.length / totalPages) * 100);
  const isComplete = completionPercentage >= 100;

  useEffect(() => {
    // Check if user has completed the demo and hasn't been celebrated yet
    if (isComplete && isDemoMode) {
      const alreadyCelebrated = localStorage.getItem(DEMO_COMPLETION_KEY);
      if (!alreadyCelebrated) {
        setIsOpen(true);
        triggerConfetti();
        localStorage.setItem(DEMO_COMPLETION_KEY, "true");
      }
    }
  }, [isComplete, isDemoMode]);

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: NodeJS.Timeout = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#FFD700', '#FFA500', '#FF6347', '#4169E1', '#32CD32']
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#FFD700', '#FFA500', '#FF6347', '#4169E1', '#32CD32']
      });
    }, 250);
  };

  const handleClose = () => {
    setIsOpen(false);
    onClose?.();
  };

  const handleTakeSnapshot = () => {
    handleClose();
    navigate("/snapshot");
  };

  const handleViewPricing = () => {
    handleClose();
    navigate("/pricing");
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md text-center">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center animate-bounce">
                <Trophy className="h-10 w-10 text-white" />
              </div>
              <div className="absolute -top-1 -right-1">
                <Sparkles className="h-6 w-6 text-amber-500 animate-pulse" />
              </div>
              <div className="absolute -bottom-1 -left-1">
                <Star className="h-5 w-5 text-amber-500 animate-pulse" />
              </div>
            </div>
          </div>
          <DialogTitle className="text-2xl">
            You Did It! 🎉
          </DialogTitle>
          <DialogDescription className="text-base">
            You've explored all the key features of Compliance Hub!
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <span className="font-semibold">Demo Tour Complete</span>
            </div>
            <p className="text-sm text-muted-foreground">
              You've visited {pagesVisited.length} of {totalPages} key pages
            </p>
            <div className="flex flex-wrap gap-1 justify-center mt-3">
              {pagesVisited.map((page, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {page}
                </Badge>
              ))}
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">What's Next?</p>
            <p>Ready to see how your agency really stacks up? Take a real compliance snapshot!</p>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={handleTakeSnapshot} className="w-full gap-2">
            <Camera className="h-4 w-4" />
            Take Real Snapshot
            <ArrowRight className="h-4 w-4" />
          </Button>
          <div className="flex gap-2 w-full">
            <Button onClick={handleViewPricing} variant="outline" className="flex-1">
              View Plans
            </Button>
            <Button onClick={handleClose} variant="ghost" className="flex-1">
              Keep Exploring
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function useDemoCompletion() {
  const [pagesVisited, setPagesVisited] = useState<string[]>(() => {
    const saved = localStorage.getItem("demo-pages-visited");
    return saved ? JSON.parse(saved) : [];
  });

  const trackPageVisit = (pageName: string) => {
    setPagesVisited(prev => {
      if (prev.includes(pageName)) return prev;
      const updated = [...prev, pageName];
      localStorage.setItem("demo-pages-visited", JSON.stringify(updated));
      return updated;
    });
  };

  const resetCompletion = () => {
    localStorage.removeItem("demo-pages-visited");
    localStorage.removeItem(DEMO_COMPLETION_KEY);
    setPagesVisited([]);
  };

  return { pagesVisited, trackPageVisit, resetCompletion };
}

export function resetDemoCompletion() {
  localStorage.removeItem("demo-pages-visited");
  localStorage.removeItem(DEMO_COMPLETION_KEY);
}
