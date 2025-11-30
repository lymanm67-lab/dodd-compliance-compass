import { FlaskConical, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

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
        "inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400",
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
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] px-1.5 py-0",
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
        "border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 gap-1",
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
  className?: string;
  showGlow?: boolean;
}

export function DemoDataIndicator({ 
  show = true, 
  label = "Viewing sample demo data", 
  className,
  showGlow = false 
}: DemoDataIndicatorProps) {
  const { isDemoMode } = useDemo();
  
  if (!isDemoMode || !show) return null;
  
  return (
    <div className={cn(
      "flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm transition-all duration-500",
      showGlow && "animate-demo-glow shadow-[0_0_20px_rgba(16,185,129,0.3)]",
      className
    )}>
      <Sparkles className={cn(
        "h-4 w-4 text-emerald-500",
        showGlow && "animate-spin"
      )} />
      <span className="text-emerald-700 dark:text-emerald-300">{label}</span>
    </div>
  );
}
