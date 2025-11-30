import { useOnboardingProgress } from "@/hooks/useOnboardingProgress";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingProgressIndicatorProps {
  showSteps?: boolean;
  compact?: boolean;
  className?: string;
}

export function OnboardingProgressIndicator({ 
  showSteps = true, 
  compact = false,
  className 
}: OnboardingProgressIndicatorProps) {
  const { steps, percentComplete, isLoading, isComplete } = useOnboardingProgress();

  if (isLoading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className={cn("flex items-center gap-2 text-primary", className)}>
        <CheckCircle2 className="w-5 h-5" />
        <span className="text-sm font-medium">Setup Complete</span>
      </div>
    );
  }

  if (compact) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <Progress value={percentComplete} className="h-2 w-24" />
        <span className="text-sm text-muted-foreground">{percentComplete}%</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Setup Progress</span>
        <span className="text-sm text-muted-foreground">{percentComplete}%</span>
      </div>
      <Progress value={percentComplete} className="h-2" />
      
      {showSteps && (
        <div className="grid grid-cols-2 gap-2 mt-4">
          {steps.map((step) => (
            <div 
              key={step.step_id}
              className={cn(
                "flex items-center gap-2 p-2 rounded-lg text-sm",
                step.completed 
                  ? "bg-primary/10 text-primary" 
                  : step.skipped
                    ? "bg-muted text-muted-foreground line-through"
                    : "text-muted-foreground"
              )}
            >
              {step.completed ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <Circle className="w-4 h-4 flex-shrink-0" />
              )}
              <span className="truncate">{step.step_name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
