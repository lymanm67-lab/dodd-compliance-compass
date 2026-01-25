import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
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
  Flag,
  Target,
  Sparkles,
  ChevronRight,
} from "lucide-react";

interface GamePlanVisualTimelineProps {
  siteVisitDate?: Date | null;
  completedTasks: string[];
  onPhaseClick?: (phaseId: string) => void;
  activePhase?: string;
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

const phaseColorClasses: Record<string, { 
  bg: string; 
  border: string; 
  text: string; 
  gradient: string;
  light: string;
  ring: string;
}> = {
  slate: { 
    bg: "bg-slate-500", 
    border: "border-slate-400", 
    text: "text-slate-600 dark:text-slate-300", 
    gradient: "from-slate-500 to-slate-600",
    light: "bg-slate-100 dark:bg-slate-900/50",
    ring: "ring-slate-400"
  },
  blue: { 
    bg: "bg-blue-500", 
    border: "border-blue-400", 
    text: "text-blue-600 dark:text-blue-300", 
    gradient: "from-blue-500 to-blue-600",
    light: "bg-blue-100 dark:bg-blue-900/50",
    ring: "ring-blue-400"
  },
  purple: { 
    bg: "bg-purple-500", 
    border: "border-purple-400", 
    text: "text-purple-600 dark:text-purple-300", 
    gradient: "from-purple-500 to-purple-600",
    light: "bg-purple-100 dark:bg-purple-900/50",
    ring: "ring-purple-400"
  },
  amber: { 
    bg: "bg-amber-500", 
    border: "border-amber-400", 
    text: "text-amber-600 dark:text-amber-300", 
    gradient: "from-amber-500 to-amber-600",
    light: "bg-amber-100 dark:bg-amber-900/50",
    ring: "ring-amber-400"
  },
  orange: { 
    bg: "bg-orange-500", 
    border: "border-orange-400", 
    text: "text-orange-600 dark:text-orange-300", 
    gradient: "from-orange-500 to-orange-600",
    light: "bg-orange-100 dark:bg-orange-900/50",
    ring: "ring-orange-400"
  },
  red: { 
    bg: "bg-red-500", 
    border: "border-red-400", 
    text: "text-red-600 dark:text-red-300", 
    gradient: "from-red-500 to-red-600",
    light: "bg-red-100 dark:bg-red-900/50",
    ring: "ring-red-400"
  },
  green: { 
    bg: "bg-green-500", 
    border: "border-green-400", 
    text: "text-green-600 dark:text-green-300", 
    gradient: "from-green-500 to-green-600",
    light: "bg-green-100 dark:bg-green-900/50",
    ring: "ring-green-400"
  },
  cyan: { 
    bg: "bg-cyan-500", 
    border: "border-cyan-400", 
    text: "text-cyan-600 dark:text-cyan-300", 
    gradient: "from-cyan-500 to-cyan-600",
    light: "bg-cyan-100 dark:bg-cyan-900/50",
    ring: "ring-cyan-400"
  },
  indigo: { 
    bg: "bg-indigo-500", 
    border: "border-indigo-400", 
    text: "text-indigo-600 dark:text-indigo-300", 
    gradient: "from-indigo-500 to-indigo-600",
    light: "bg-indigo-100 dark:bg-indigo-900/50",
    ring: "ring-indigo-400"
  },
};

export function GamePlanVisualTimeline({ 
  siteVisitDate, 
  completedTasks, 
  onPhaseClick,
  activePhase = "all"
}: GamePlanVisualTimelineProps) {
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

  const getPhaseTaskCounts = (phase: GamePlanPhase) => {
    const taskIds = phase.modules.flatMap(m => m.tasks.map(t => t.id));
    const completed = taskIds.filter(id => completedTasks.includes(id)).length;
    return { completed, total: taskIds.length };
  };

  const overallProgress = useMemo(() => {
    const totalTasks = gamePlanPhases.reduce((sum, phase) => 
      sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0), 0);
    if (totalTasks === 0) return 0;
    return Math.round((completedTasks.length / totalTasks) * 100);
  }, [completedTasks]);

  const getPhaseDate = (phase: GamePlanPhase): string => {
    if (!siteVisitDate) return phase.daysRange;
    const startDate = addDays(siteVisitDate, -phase.daysStart);
    return format(startDate, "MMM d");
  };

  return (
    <Card className="overflow-hidden border-primary/20 bg-gradient-to-b from-card to-muted/20">
      <CardHeader className="pb-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <div>
              <span className="text-xl font-bold">90-Day Journey Overview</span>
              <p className="text-sm font-normal text-muted-foreground mt-0.5">
                Track your compliance preparation across all phases
              </p>
            </div>
          </CardTitle>
          <div className="flex items-center gap-3">
            {daysRemaining !== null && (
              <Badge 
                variant="outline" 
                className={cn(
                  "text-sm px-3 py-1",
                  daysRemaining < 0 
                    ? "border-green-500 text-green-600 bg-green-50 dark:bg-green-950" 
                    : daysRemaining <= 7 
                      ? "border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950"
                      : "border-primary text-primary bg-primary/5"
                )}
              >
                <Flag className="h-3.5 w-3.5 mr-1.5" />
                {daysRemaining < 0 
                  ? "Visit Complete" 
                  : daysRemaining === 0 
                    ? "Today!" 
                    : `${daysRemaining} days left`}
              </Badge>
            )}
            <div className="text-right">
              <span className="text-2xl font-bold text-foreground">{overallProgress}%</span>
              <p className="text-xs text-muted-foreground">Overall</p>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6 pb-6">
        {/* Horizontal Timeline Progress Bar */}
        <div className="relative mb-8">
          {/* Background track */}
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary via-primary/80 to-primary rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
          
          {/* Phase markers on track */}
          <div className="absolute top-0 left-0 right-0 h-3 flex">
            {gamePlanPhases.map((phase, index) => {
              const position = ((index + 0.5) / gamePlanPhases.length) * 100;
              const progress = getPhaseProgress(phase);
              const isComplete = progress === 100;
              const isCurrent = currentPhase?.id === phase.id;
              
              return (
                <div
                  key={phase.id}
                  className="absolute transform -translate-x-1/2"
                  style={{ left: `${position}%` }}
                >
                  <div 
                    className={cn(
                      "w-4 h-4 rounded-full border-2 border-background -mt-0.5",
                      isComplete 
                        ? "bg-green-500" 
                        : isCurrent 
                          ? "bg-primary animate-pulse" 
                          : progress > 0 
                            ? "bg-primary/50" 
                            : "bg-muted-foreground/30"
                    )}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Phase Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
          {gamePlanPhases.map((phase, index) => {
            const Icon = phaseIcons[phase.icon] || FileText;
            const colors = phaseColorClasses[phase.color] || phaseColorClasses.blue;
            const progress = getPhaseProgress(phase);
            const isCurrent = currentPhase?.id === phase.id;
            const isComplete = progress === 100;
            const isActive = activePhase === phase.id;
            const { completed, total } = getPhaseTaskCounts(phase);

            return (
              <button
                key={phase.id}
                onClick={() => onPhaseClick?.(phase.id)}
                className={cn(
                  "group relative p-4 rounded-xl border-2 transition-all duration-200 text-left",
                  "hover:scale-[1.02] hover:shadow-lg",
                  isActive && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                  isCurrent && !isActive && `${colors.ring} ring-2 ring-offset-2 ring-offset-background`,
                  isComplete 
                    ? "border-green-400 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/50 dark:to-green-900/30" 
                    : isCurrent 
                      ? `border-primary/50 ${colors.light}`
                      : "border-border/50 bg-card hover:border-border"
                )}
              >
                {/* Phase number badge */}
                <div className={cn(
                  "absolute -top-2 -left-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-sm",
                  isComplete 
                    ? "bg-green-500 text-white" 
                    : isCurrent 
                      ? "bg-primary text-primary-foreground" 
                      : `${colors.bg} text-white`
                )}>
                  {phase.phase}
                </div>

                {/* Current indicator */}
                {isCurrent && (
                  <div className="absolute -top-2 -right-2">
                    <Badge className="text-[10px] px-1.5 py-0 bg-primary shadow-sm">
                      NOW
                    </Badge>
                  </div>
                )}

                {/* Complete indicator */}
                {isComplete && (
                  <div className="absolute -top-2 -right-2">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-sm">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="pt-2">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center mb-3",
                    isComplete 
                      ? "bg-green-100 dark:bg-green-900/30" 
                      : colors.light
                  )}>
                    <Icon className={cn(
                      "h-5 w-5",
                      isComplete ? "text-green-600 dark:text-green-400" : colors.text
                    )} />
                  </div>

                  <h4 className={cn(
                    "font-semibold text-sm mb-1 line-clamp-1",
                    isComplete && "text-green-700 dark:text-green-300"
                  )}>
                    {phase.title}
                  </h4>
                  
                  <p className="text-[10px] text-muted-foreground mb-3">
                    {siteVisitDate ? getPhaseDate(phase) : phase.daysRange}
                  </p>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          isComplete 
                            ? "bg-green-500" 
                            : `bg-gradient-to-r ${colors.gradient}`
                        )}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-muted-foreground">{completed}/{total} tasks</span>
                      <span className={cn(
                        "font-semibold",
                        isComplete ? "text-green-600 dark:text-green-400" : colors.text
                      )}>
                        {progress}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hover arrow */}
                <ChevronRight className={cn(
                  "absolute bottom-4 right-3 h-4 w-4 opacity-0 group-hover:opacity-100 transition-all",
                  "transform translate-x-0 group-hover:translate-x-1",
                  isComplete ? "text-green-600" : "text-muted-foreground"
                )} />
              </button>
            );
          })}
        </div>

        {/* Milestones Section */}
        <div className="mt-8 pt-6 border-t border-border/50">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h4 className="text-sm font-semibold text-foreground">Key Milestones</h4>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { 
                label: "Binder Setup", 
                phase: 1, 
                icon: FileText, 
                complete: getPhaseProgress(gamePlanPhases[0]) >= 50 
              },
              { 
                label: "Mock Audit", 
                phase: 3, 
                icon: Search, 
                complete: getPhaseProgress(gamePlanPhases[2]) === 100 
              },
              { 
                label: "Staff Ready", 
                phase: 4, 
                icon: MessageCircle, 
                complete: getPhaseProgress(gamePlanPhases[3]) === 100 
              },
              { 
                label: "Visit Day", 
                phase: 7, 
                icon: Coffee, 
                complete: getPhaseProgress(gamePlanPhases[6]) === 100 
              },
            ].map((milestone, idx) => (
              <div 
                key={idx}
                className={cn(
                  "flex items-center gap-2 p-2.5 rounded-lg border transition-all",
                  milestone.complete 
                    ? "border-green-300 bg-green-50 dark:bg-green-950/30 dark:border-green-800" 
                    : "border-border/50 bg-muted/30"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center",
                  milestone.complete 
                    ? "bg-green-100 dark:bg-green-900/50" 
                    : "bg-muted"
                )}>
                  {milestone.complete ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <milestone.icon className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium",
                    milestone.complete ? "text-green-700 dark:text-green-300" : "text-foreground"
                  )}>
                    {milestone.label}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Phase {milestone.phase}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 pt-4 border-t border-border/30 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
            Current Phase
          </span>
          <span className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            Completed
          </span>
          <span className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-primary/50" />
            In Progress
          </span>
          <span className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
            Upcoming
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
