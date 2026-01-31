import { GraduationCap, X, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/contexts/DemoContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export function DemoNavigationButton() {
  const { isDemoMode } = useDemo();
  const navigate = useNavigate();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);

  // Don't show on the demo training page itself
  const isOnDemoPage = location.pathname === "/demo-training";

  // Reset visibility when demo mode changes
  useEffect(() => {
    if (isDemoMode) {
      setIsVisible(true);
      setIsMinimized(false);
    }
  }, [isDemoMode]);

  if (!isDemoMode || isOnDemoPage || !isVisible) {
    return null;
  }

  const handleNavigate = () => {
    navigate("/demo-training");
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMinimized(true);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
  };

  if (isMinimized) {
    return (
      <Button
        onClick={() => setIsMinimized(false)}
        size="icon"
        className={cn(
          "fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full shadow-lg",
          "bg-primary hover:bg-primary/90 text-primary-foreground",
          "animate-in slide-in-from-bottom-4 duration-300"
        )}
        title="Show demo navigation"
      >
        <GraduationCap className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 z-50",
        "animate-in slide-in-from-bottom-4 duration-500"
      )}
    >
      <div className="relative">
        {/* Back button */}
        <Button
          onClick={handleBack}
          size="icon"
          variant="outline"
          className="absolute -top-2 -left-2 h-6 w-6 rounded-full bg-muted border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors z-10"
          title="Go back"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </Button>

        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-muted border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors z-10"
          title="Dismiss for this session"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Main button */}
        <Button
          onClick={handleNavigate}
          className={cn(
            "flex items-center gap-3 px-5 py-6 rounded-xl shadow-lg",
            "bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70",
            "text-primary-foreground font-medium",
            "border border-primary-foreground/20",
            "transition-all duration-200 hover:scale-105 hover:shadow-xl"
          )}
        >
          <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary-foreground/20">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold">Demo Mode Active</p>
            <p className="text-xs opacity-80">Return to App Training</p>
          </div>
        </Button>

        {/* Minimize hint */}
        <button
          onClick={handleDismiss}
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 translate-y-full text-xs text-muted-foreground hover:text-foreground mt-2 opacity-70 hover:opacity-100 transition-opacity"
        >
          Minimize
        </button>
      </div>
    </div>
  );
}
