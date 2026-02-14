import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDigitalLaborTasks, DigitalLaborTask } from "@/hooks/useDigitalLaborTasks";
import { Loader2, CheckCircle2, AlertTriangle, ArrowUpRight, Clock, ListChecks } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";

const severityColors: Record<string, string> = {
  critical: "bg-red-500/10 text-red-600 border-red-200",
  high: "bg-orange-500/10 text-orange-600 border-orange-200",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  low: "bg-blue-500/10 text-blue-600 border-blue-200",
  info: "bg-muted text-muted-foreground",
};

const statusIcons: Record<string, typeof CheckCircle2> = {
  open: Clock,
  in_progress: ArrowUpRight,
  resolved: CheckCircle2,
  escalated: AlertTriangle,
  dismissed: CheckCircle2,
};

export function DigitalLaborTaskList() {
  const { tasks, loading, updateTaskStatus } = useDigitalLaborTasks();
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");

  const filtered = tasks.filter(t => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterSeverity !== "all" && t.severity !== filterSeverity) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="escalated">Escalated</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="dismissed">Dismissed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterSeverity} onValueChange={setFilterSeverity}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="outline" className="h-9 px-3 flex items-center">
          {filtered.length} task{filtered.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ListChecks className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No tasks found. Run an audit scan to generate tasks.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => (
            <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} />
          ))}
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onStatusChange }: { task: DigitalLaborTask; onStatusChange: (id: string, status: string) => void }) {
  const [open, setOpen] = useState(false);
  const StatusIcon = statusIcons[task.status] || Clock;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className={cn(
        "transition-colors",
        task.status === "escalated" && "border-red-300 bg-red-50/30 dark:bg-red-950/10",
      )}>
        <CollapsibleTrigger asChild>
          <CardContent className="py-3 cursor-pointer hover:bg-accent/50 transition-colors">
            <div className="flex items-start gap-3">
              <StatusIcon className={cn("h-4 w-4 mt-1 shrink-0", 
                task.status === "resolved" ? "text-green-500" : 
                task.status === "escalated" ? "text-red-500" : "text-muted-foreground"
              )} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-tight">{task.title}</p>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <Badge variant="outline" className={cn("text-xs", severityColors[task.severity])}>
                    {task.severity}
                  </Badge>
                  <Badge variant="outline" className="text-xs">{task.source}</Badge>
                  {task.rule_reference && (
                    <span className="text-xs text-muted-foreground">{task.rule_reference}</span>
                  )}
                  {task.ai_confidence != null && (
                    <span className="text-xs text-muted-foreground">
                      AI: {Math.round(Number(task.ai_confidence) * 100)}%
                    </span>
                  )}
                </div>
              </div>
              <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
            </div>
          </CardContent>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 pb-4 border-t">
            {task.description && (
              <p className="text-sm text-muted-foreground mt-3 whitespace-pre-line">{task.description}</p>
            )}
            {task.draft_fix && (
              <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/10">
                <p className="text-xs font-medium text-primary mb-1">Suggested Fix</p>
                <p className="text-sm">{task.draft_fix}</p>
              </div>
            )}
            {task.escalation_notes && (
              <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-xs font-medium text-red-600 mb-1">⚠️ Escalation Note</p>
                <p className="text-sm">{task.escalation_notes}</p>
              </div>
            )}
            <div className="flex gap-2 mt-4 flex-wrap">
              {task.status !== "resolved" && (
                <Button size="sm" variant="default" onClick={() => onStatusChange(task.id, "resolved")}>
                  Mark Resolved
                </Button>
              )}
              {task.status === "open" && (
                <Button size="sm" variant="outline" onClick={() => onStatusChange(task.id, "in_progress")}>
                  Start Working
                </Button>
              )}
              {task.status !== "dismissed" && task.status !== "resolved" && (
                <Button size="sm" variant="ghost" onClick={() => onStatusChange(task.id, "dismissed")}>
                  Dismiss
                </Button>
              )}
            </div>
            {task.due_date && (
              <p className="text-xs text-muted-foreground mt-3">
                Due: {format(new Date(task.due_date), "MMM d, yyyy")}
              </p>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
