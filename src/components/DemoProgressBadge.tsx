import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { FlaskConical, Eye, Clock, Sparkles } from "lucide-react";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

const ALL_FEATURES = [
  "Dashboard",
  "Compliance Calendar",
  "Site Prep",
  "Certification Tracker",
  "Compliance Snapshot",
  "POC Helper",
  "DODD Updates",
  "Training Library",
  "Game Plan",
];

interface DemoProgressBadgeProps {
  className?: string;
  variant?: "compact" | "detailed";
}

export function DemoProgressBadge({ className, variant = "compact" }: DemoProgressBadgeProps) {
  const { isDemoMode } = useDemo();
  const { summary, startSession } = useDemoAnalytics();
  const [animate, setAnimate] = useState(false);

  // Start session tracking when badge mounts in demo mode
  useEffect(() => {
    if (isDemoMode) {
      startSession();
    }
  }, [isDemoMode, startSession]);

  // Animate when features visited changes
  useEffect(() => {
    if (summary?.featuresVisited.length) {
      setAnimate(true);
      const timer = setTimeout(() => setAnimate(false), 500);
      return () => clearTimeout(timer);
    }
  }, [summary?.featuresVisited.length]);

  if (!isDemoMode) return null;

  const featuresVisited = summary?.featuresVisited.length || 0;
  const totalFeatures = ALL_FEATURES.length;
  const progressPercent = Math.round((featuresVisited / totalFeatures) * 100);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    return `${mins}m`;
  };

  if (variant === "detailed") {
    return (
      <div className={cn("flex items-center gap-3 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20", className)}>
        <FlaskConical className="h-4 w-4 text-emerald-600" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium">Demo Progress</span>
            <span className="text-muted-foreground">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-1.5" />
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {featuresVisited}/{totalFeatures}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatTime(summary?.timeSpentSeconds || 0)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className={cn(
              "gap-1.5 cursor-default transition-all border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
              animate && "scale-110",
              className
            )}
          >
            <FlaskConical className="h-3 w-3" />
            <span className="font-medium">{featuresVisited}</span>
            <span className="text-emerald-600/70 dark:text-emerald-400/70">/</span>
            <span className="text-emerald-600/70 dark:text-emerald-400/70">{totalFeatures}</span>
            {progressPercent === 100 && (
              <Sparkles className="h-3 w-3 ml-0.5 text-emerald-500" />
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium">Demo Progress</span>
              <span className="text-primary">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-1.5" />
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {featuresVisited} features explored
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTime(summary?.timeSpentSeconds || 0)} spent
              </span>
            </div>
            {featuresVisited < totalFeatures && (
              <p className="text-xs text-muted-foreground pt-1 border-t">
                {totalFeatures - featuresVisited} more features to discover!
              </p>
            )}
            {progressPercent === 100 && (
              <p className="text-xs text-primary pt-1 border-t flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                You've explored all features!
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
