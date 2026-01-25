import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { gamePlanPhases, GamePlanPhase, getPhaseForDaysRemaining } from "@/data/gamePlanContent";
import { format, addDays, differenceInDays } from "date-fns";
import {
  Building,
  FileText,
  Search,
  MessageCircle,
  Clock,
  Sunrise,
  Coffee,
  ClipboardCheck,
  CheckCircle2,
  Circle,
  ArrowRight,
} from "lucide-react";

interface GamePlanTimelineProps {
  siteVisitDate?: Date | null;
  completedTasks: string[];
  onPhaseClick?: (phaseId: string) => void;
}

const phaseIcons: Record<string, React.ElementType> = {
  Building,
  FileText,
  Search,
  MessageCircle,
  Clock,
  Sunrise,
  Coffee,
  ClipboardCheck,
};

const phaseColors: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
  slate: { bg: "bg-slate-100 dark:bg-slate-900", border: "border-slate-300 dark:border-slate-700", text: "text-slate-600 dark:text-slate-400", gradient: "from-slate-500 to-slate-600" },
  blue: { bg: "bg-blue-100 dark:bg-blue-900", border: "border-blue-300 dark:border-blue-700", text: "text-blue-600 dark:text-blue-400", gradient: "from-blue-500 to-blue-600" },
  purple: { bg: "bg-purple-100 dark:bg-purple-900", border: "border-purple-300 dark:border-purple-700", text: "text-purple-600 dark:text-purple-400", gradient: "from-purple-500 to-purple-600" },
  amber: { bg: "bg-amber-100 dark:bg-amber-900", border: "border-amber-300 dark:border-amber-700", text: "text-amber-600 dark:text-amber-400", gradient: "from-amber-500 to-amber-600" },
  orange: { bg: "bg-orange-100 dark:bg-orange-900", border: "border-orange-300 dark:border-orange-700", text: "text-orange-600 dark:text-orange-400", gradient: "from-orange-500 to-orange-600" },
  red: { bg: "bg-red-100 dark:bg-red-900", border: "border-red-300 dark:border-red-700", text: "text-red-600 dark:text-red-400", gradient: "from-red-500 to-red-600" },
  green: { bg: "bg-green-100 dark:bg-green-900", border: "border-green-300 dark:border-green-700", text: "text-green-600 dark:text-green-400", gradient: "from-green-500 to-green-600" },
  cyan: { bg: "bg-cyan-100 dark:bg-cyan-900", border: "border-cyan-300 dark:border-cyan-700", text: "text-cyan-600 dark:text-cyan-400", gradient: "from-cyan-500 to-cyan-600" },
  indigo: { bg: "bg-indigo-100 dark:bg-indigo-900", border: "border-indigo-300 dark:border-indigo-700", text: "text-indigo-600 dark:text-indigo-400", gradient: "from-indigo-500 to-indigo-600" },
};

export function GamePlanTimeline({ siteVisitDate, completedTasks, onPhaseClick }: GamePlanTimelineProps) {
  const daysRemaining = useMemo(() => {
    if (!siteVisitDate) return null;
    return differenceInDays(siteVisitDate, new Date());
  }, [siteVisitDate]);

  const currentPhase = useMemo(() => {
    if (daysRemaining === null) return null;
    return getPhaseForDaysRemaining(daysRemaining);
  }, [daysRemaining]);

  const getPhaseProgress = (phase: GamePlanPhase): number => {
    const taskIds = phase.modules.flatMap(m => m.tasks.map(t => t.id));
    if (taskIds.length === 0) return 0;
    const completed = taskIds.filter(id => completedTasks.includes(id)).length;
    return Math.round((completed / taskIds.length) * 100);
  };

  const getPhaseDate = (phase: GamePlanPhase): string => {
    if (!siteVisitDate) return phase.daysRange;
    const startDate = addDays(siteVisitDate, -phase.daysStart);
    const endDate = addDays(siteVisitDate, -phase.daysEnd);
    return `${format(startDate, "MMM d")} - ${format(endDate, "MMM d")}`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            90-Day Timeline View
          </span>
          {daysRemaining !== null && (
            <Badge variant="outline" className="text-sm">
              {daysRemaining < 0 
                ? "Visit Complete" 
                : daysRemaining === 0 
                  ? "Today!" 
                  : `${daysRemaining} days left`}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Visual Timeline */}
        <div className="relative">
          {/* Timeline bar */}
          <div className="absolute left-[22px] top-0 bottom-0 w-1 bg-gradient-to-b from-primary/20 via-primary/40 to-primary/20 rounded-full" />

          {/* Phases */}
          <div className="space-y-4">
            {gamePlanPhases.map((phase, index) => {
              const Icon = phaseIcons[phase.icon] || FileText;
              const colors = phaseColors[phase.color] || phaseColors.blue;
              const progress = getPhaseProgress(phase);
              const isCurrent = currentPhase?.id === phase.id;
              const isComplete = progress === 100;
              const isPast = daysRemaining !== null && daysRemaining < phase.daysEnd;

              return (
                <div
                  key={phase.id}
                  className={cn(
                    "relative flex gap-4 cursor-pointer group transition-all",
                    onPhaseClick && "hover:scale-[1.01]"
                  )}
                  onClick={() => onPhaseClick?.(phase.id)}
                >
                  {/* Timeline node */}
                  <div className="relative z-10 flex-shrink-0">
                    <div
                      className={cn(
                        "w-11 h-11 rounded-full flex items-center justify-center border-2 transition-all",
                        isCurrent && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                        isComplete
                          ? "bg-traffic-green border-traffic-green text-white"
                          : isPast && !isCurrent
                            ? `${colors.bg} ${colors.border} ${colors.text} opacity-60`
                            : `${colors.bg} ${colors.border} ${colors.text}`
                      )}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    {/* Phase number */}
                    <span className={cn(
                      "absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center",
                      isComplete 
                        ? "bg-traffic-green text-white" 
                        : isCurrent 
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    )}>
                      {phase.phase}
                    </span>
                  </div>

                  {/* Phase content */}
                  <div className={cn(
                    "flex-1 pb-4 border-b border-border/50 group-last:border-b-0",
                    isCurrent && "pr-2"
                  )}>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <h4 className={cn(
                          "font-semibold flex items-center gap-2",
                          isPast && !isCurrent && "text-muted-foreground"
                        )}>
                          {phase.title}
                          {isCurrent && (
                            <Badge className="text-xs">Current</Badge>
                          )}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {siteVisitDate ? getPhaseDate(phase) : phase.daysRange}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={cn(
                          "text-lg font-bold",
                          isComplete 
                            ? "text-traffic-green" 
                            : progress > 0 
                              ? colors.text 
                              : "text-muted-foreground"
                        )}>
                          {progress}%
                        </span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={progress} 
                        className={cn("h-2 flex-1", isComplete && "[&>div]:bg-traffic-green")} 
                      />
                      {onPhaseClick && (
                        <ArrowRight className={cn(
                          "h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity",
                          isCurrent && "text-primary"
                        )} />
                      )}
                    </div>

                    {/* Subtitle */}
                    <p className={cn(
                      "text-xs mt-1",
                      isPast && !isCurrent ? "text-muted-foreground/60" : "text-muted-foreground"
                    )}>
                      {phase.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-primary" />
            Current Phase
          </span>
          <span className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-traffic-green" />
            Complete
          </span>
          <span className="flex items-center gap-1">
            <Circle className="h-3 w-3" />
            Upcoming
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
