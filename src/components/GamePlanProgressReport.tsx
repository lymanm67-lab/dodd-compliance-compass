import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { gamePlanPhases } from "@/data/gamePlanContent";
import type { GamePlanTaskDetail } from "@/hooks/useGamePlanTaskDetails";
import { format, parseISO, differenceInDays } from "date-fns";
import { Clock, Users, CheckCircle2, TrendingUp, AlertTriangle, Trophy } from "lucide-react";

interface GamePlanProgressReportProps {
  taskDetails: GamePlanTaskDetail[];
  completedTasks: string[];
}

export function GamePlanProgressReport({ taskDetails, completedTasks }: GamePlanProgressReportProps) {
  const stats = useMemo(() => {
    // Total tasks across all phases
    const totalTasks = gamePlanPhases.reduce((sum, phase) => 
      sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0), 0);

    // Completed tasks with timing data
    const completedWithTiming = taskDetails.filter(d => d.completedAt && d.startedAt);
    
    // Calculate total preparation time
    const totalPrepTimeMs = completedWithTiming.reduce((sum, d) => {
      return sum + (new Date(d.completedAt!).getTime() - new Date(d.startedAt!).getTime());
    }, 0);

    // Average time per task
    const avgTimeMs = completedWithTiming.length > 0 
      ? totalPrepTimeMs / completedWithTiming.length 
      : 0;

    // Tasks by assignee
    const byAssignee: Record<string, { total: number; completed: number }> = {};
    taskDetails.forEach(d => {
      const name = d.assignedTo || "Unassigned";
      if (!byAssignee[name]) {
        byAssignee[name] = { total: 0, completed: 0 };
      }
      byAssignee[name].total++;
      if (d.completedAt) {
        byAssignee[name].completed++;
      }
    });

    // Phase completion
    const phaseStats = gamePlanPhases.map(phase => {
      const phaseTasks = phase.modules.flatMap(m => m.tasks.map(t => t.id));
      const completed = phaseTasks.filter(id => completedTasks.includes(id)).length;
      return {
        phase: phase.phase,
        title: phase.title,
        total: phaseTasks.length,
        completed,
        percent: Math.round((completed / phaseTasks.length) * 100),
      };
    });

    // Find earliest start and latest completion
    let earliestStart: Date | null = null;
    let latestCompletion: Date | null = null;
    
    taskDetails.forEach(d => {
      if (d.startedAt) {
        const start = parseISO(d.startedAt);
        if (!earliestStart || start < earliestStart) {
          earliestStart = start;
        }
      }
      if (d.completedAt) {
        const complete = parseISO(d.completedAt);
        if (!latestCompletion || complete > latestCompletion) {
          latestCompletion = complete;
        }
      }
    });

    const prepDays = earliestStart && latestCompletion 
      ? differenceInDays(latestCompletion, earliestStart) + 1
      : 0;

    return {
      totalTasks,
      completedCount: completedTasks.length,
      completionPercent: Math.round((completedTasks.length / totalTasks) * 100),
      totalPrepTimeMs,
      avgTimeMs,
      byAssignee,
      phaseStats,
      prepDays,
      earliestStart,
      latestCompletion,
    };
  }, [taskDetails, completedTasks]);

  const formatDuration = (ms: number): string => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
      return `${days}d ${hours % 24}h`;
    }
    return `${hours}h`;
  };

  // Recommendations based on progress
  const recommendations = useMemo(() => {
    const recs: string[] = [];

    if (stats.completionPercent < 50) {
      recs.push("Focus on completing Phase 1 (Documentation) tasks first - these are foundational.");
    }
    if (stats.completionPercent >= 50 && stats.completionPercent < 80) {
      recs.push("Great progress! Prioritize any tasks marked as 'Required' before your visit.");
    }
    if (stats.completionPercent >= 80) {
      recs.push("Excellent preparation! Focus on practicing Q&A responses with your team.");
    }

    const unassignedCount = stats.byAssignee["Unassigned"]?.total || 0;
    if (unassignedCount > 5) {
      recs.push(`Consider assigning the ${unassignedCount} unassigned tasks to specific team members.`);
    }

    const slowPhases = stats.phaseStats.filter(p => p.percent < 30);
    if (slowPhases.length > 0) {
      recs.push(`Phase ${slowPhases[0].phase} (${slowPhases[0].title}) needs attention - only ${slowPhases[0].percent}% complete.`);
    }

    return recs;
  }, [stats]);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.completionPercent}%</p>
                <p className="text-sm text-muted-foreground">Overall Complete</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-traffic-green/10">
                <Trophy className="h-5 w-5 text-traffic-green" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.completedCount}/{stats.totalTasks}</p>
                <p className="text-sm text-muted-foreground">Tasks Done</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.prepDays}</p>
                <p className="text-sm text-muted-foreground">Days Preparing</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatDuration(stats.avgTimeMs)}</p>
                <p className="text-sm text-muted-foreground">Avg per Task</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Phase Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Progress by Phase
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.phaseStats.map((phase) => (
              <div key={phase.phase} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Phase {phase.phase}: {phase.title}</span>
                  <span className="text-sm text-muted-foreground">
                    {phase.completed}/{phase.total} ({phase.percent}%)
                  </span>
                </div>
                <Progress value={phase.percent} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Contributions */}
      {Object.keys(stats.byAssignee).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Team Contributions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats.byAssignee)
                .sort((a, b) => b[1].completed - a[1].completed)
                .map(([name, data]) => (
                  <div key={name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium">{name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={data.completed === data.total ? "default" : "secondary"}>
                        {data.completed}/{data.total} completed
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-amber-600">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Timeline Summary */}
      {stats.earliestStart && stats.latestCompletion && (
        <Card>
          <CardHeader>
            <CardTitle>Preparation Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between text-sm">
              <div>
                <p className="text-muted-foreground">Started</p>
                <p className="font-medium">{format(stats.earliestStart, "PPP")}</p>
              </div>
              <div className="flex-1 mx-4 border-t-2 border-dashed border-primary/30" />
              <div className="text-right">
                <p className="text-muted-foreground">Last Activity</p>
                <p className="font-medium">{format(stats.latestCompletion, "PPP")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
