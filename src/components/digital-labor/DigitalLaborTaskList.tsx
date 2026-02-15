import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDigitalLaborTasks, DigitalLaborTask } from "@/hooks/useDigitalLaborTasks";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_TASKS } from "@/data/demoDigitalLaborData";
import { Loader2, CheckCircle2, AlertTriangle, ArrowUpRight, Clock, ListChecks, Copy, Pencil, Send, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";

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
  const { isDemoMode } = useDemo();
  const { tasks, loading, updateTaskStatus } = useDigitalLaborTasks();
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");

  const effectiveTasks = isDemoMode ? DEMO_TASKS : tasks;

  const filtered = effectiveTasks.filter(t => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterSeverity !== "all" && t.severity !== filterSeverity) return false;
    return true;
  });

  if (!isDemoMode && loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleStatusChange = (id: string, status: string) => {
    if (isDemoMode) {
      toast.info("Status changes are disabled in Demo Mode");
      return;
    }
    updateTaskStatus(id, status);
  };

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
            <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} isDemo={isDemoMode} />
          ))}
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onStatusChange, isDemo }: { task: DigitalLaborTask; onStatusChange: (id: string, status: string) => void; isDemo?: boolean }) {
  const [open, setOpen] = useState(false);
  const [editingFix, setEditingFix] = useState(false);
  const [editedFix, setEditedFix] = useState(task.draft_fix || "");
  const StatusIcon = statusIcons[task.status] || Clock;

  const handleCopyFix = () => {
    if (task.draft_fix) {
      navigator.clipboard.writeText(task.draft_fix);
      toast.success("Draft fix copied to clipboard");
    }
  };

  const handleApplyFix = () => {
    if (isDemo) {
      toast.info("Apply actions are disabled in Demo Mode");
      return;
    }
    toast.success("Draft fix marked as applied. Task moved to resolved.");
    onStatusChange(task.id, "resolved");
  };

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
                  {task.draft_fix && (
                    <Badge variant="secondary" className="text-xs gap-1">
                      <Pencil className="h-3 w-3" /> Draft Fix
                    </Badge>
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

            {/* Draft Fix Section */}
            {task.draft_fix && (
              <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/10">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-primary">AI Draft Fix</p>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-xs gap-1" onClick={handleCopyFix}>
                      <Copy className="h-3 w-3" /> Copy
                    </Button>
                    {!isDemo && (
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-xs gap-1" onClick={() => setEditingFix(!editingFix)}>
                        <Pencil className="h-3 w-3" /> {editingFix ? "Cancel" : "Edit"}
                      </Button>
                    )}
                  </div>
                </div>
                {editingFix && !isDemo ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editedFix}
                      onChange={(e) => setEditedFix(e.target.value)}
                      className="text-sm min-h-[80px]"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" className="text-xs gap-1" onClick={handleApplyFix}>
                        <CheckCircle2 className="h-3 w-3" /> Apply & Resolve
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => setEditingFix(false)}>
                        <X className="h-3 w-3" /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm whitespace-pre-line">{task.draft_fix}</p>
                    {!isDemo && (
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="default" className="text-xs gap-1" onClick={handleApplyFix}>
                          <CheckCircle2 className="h-3 w-3" /> Apply Fix & Resolve
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {task.escalation_notes && (
              <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-xs font-medium text-red-600 mb-1">⚠️ Escalation Note</p>
                <p className="text-sm">{task.escalation_notes}</p>
              </div>
            )}

            {!isDemo && (
              <div className="flex gap-2 mt-4 flex-wrap">
                {task.status !== "resolved" && !task.draft_fix && (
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
            )}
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
