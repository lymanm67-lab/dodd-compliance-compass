import { FlaskConical, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface DemoDataBadgeProps {
  className?: string;
  variant?: "default" | "subtle" | "inline";
}

export function DemoDataBadge({ className, variant = "default" }: DemoDataBadgeProps) {
  const { isDemoMode } = useDemo();
  
  if (!isDemoMode) return null;
  
  if (variant === "inline") {
    return (
      <span className={cn(
        "inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400",
        className
      )}>
        <FlaskConical className="h-3 w-3" />
        Demo
      </span>
    );
  }
  
  if (variant === "subtle") {
    return (
      <Badge 
        variant="outline" 
        className={cn(
          "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] px-1.5 py-0",
          className
        )}
      >
        <FlaskConical className="h-2.5 w-2.5 mr-0.5" />
        Demo
      </Badge>
    );
  }
  
  return (
    <Badge 
      variant="outline" 
      className={cn(
        "border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400 gap-1",
        className
      )}
    >
      <FlaskConical className="h-3 w-3" />
      Sample Data
    </Badge>
  );
}

interface DemoDataIndicatorProps {
  show?: boolean;
  label?: string;
  clearedLabel?: string;
  className?: string;
  showGlow?: boolean;
  showActions?: boolean;
  showEndDemo?: boolean;
}

export function DemoDataIndicator({ 
  show = true, 
  label = "Viewing sample demo data", 
  clearedLabel = "Demo mode active — data cleared",
  className,
  showGlow = false,
  showActions = true,
  showEndDemo = true,
}: DemoDataIndicatorProps) {
  const { isDemoMode, demoDataCleared, refreshDemoData, clearDemoDataState, disableDemoMode } = useDemo();
  
  if (!isDemoMode || !show) return null;

  const handleLoadDemo = () => {
    refreshDemoData();
    toast.success("Demo data loaded!");
  };

  const handleClearData = () => {
    clearDemoDataState();
    toast.success("Demo data cleared!");
  };

  const handleEndDemo = () => {
    disableDemoMode();
    toast.info("Demo mode ended. Your real data is now displayed.");
  };

  const displayLabel = demoDataCleared ? clearedLabel : label;
  
  return (
    <div className={cn(
      "flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm transition-all duration-500",
      showGlow && "animate-demo-glow shadow-[0_0_20px_rgba(245,158,11,0.3)]",
      className
    )}>
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <FlaskConical className={cn(
          "h-4 w-4 text-amber-500 shrink-0",
          showGlow && "animate-spin"
        )} />
        <span className="text-amber-700 dark:text-amber-300 font-medium text-xs sm:text-sm whitespace-nowrap">Demo</span>
        <span className="text-amber-600 dark:text-amber-400 text-xs hidden md:inline truncate">
          — {displayLabel}
        </span>
      </div>
      
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {showActions && (
          <>
            {demoDataCleared ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLoadDemo}
                className="h-7 w-7 sm:w-auto p-0 sm:px-2 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">Load</span>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearData}
                className="h-7 w-7 sm:w-auto p-0 sm:px-2 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 gap-1"
              >
                <Trash2 className="h-3 w-3" />
                <span className="hidden sm:inline">Clear</span>
              </Button>
            )}
          </>
        )}
        
        {showEndDemo && (
          <div className="flex items-center gap-1 sm:gap-2 pl-1 sm:pl-2 border-l border-amber-400/30">
            <span className="text-xs text-amber-700 dark:text-amber-300 hidden md:inline">End</span>
            <Switch 
              checked={true}
              onCheckedChange={(checked) => {
                if (!checked) handleEndDemo();
              }}
              className="data-[state=checked]:bg-amber-500 scale-90 sm:scale-100"
            />
          </div>
        )}
      </div>
    </div>
  );
}

// Hook to check if demo data should be shown (considering cleared state)
export function useDemoDataVisible() {
  const { isDemoMode, demoDataCleared } = useDemo();
  return isDemoMode && !demoDataCleared;
}