import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useDigitalLaborTasks, DigitalLaborTask } from "@/hooks/useDigitalLaborTasks";
import { useDemo } from "@/contexts/DemoContext";
import { DEMO_TASKS } from "@/data/demoDigitalLaborData";
import { CheckCircle2, XCircle, Send, Bell, RefreshCw, Loader2, ShieldCheck, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface PendingAction {
  id: string;
  task: DigitalLaborTask;
  actionType: "send_reminder" | "apply_fix" | "update_status" | "generate_report";
  description: string;
  approved: boolean | null;
}

const actionIcons: Record<string, typeof Send> = {
  send_reminder: Bell,
  apply_fix: RefreshCw,
  update_status: CheckCircle2,
  generate_report: Send,
};

const actionLabels: Record<string, string> = {
  send_reminder: "Send Staff Reminder",
  apply_fix: "Apply Draft Fix",
  update_status: "Update Task Status",
  generate_report: "Generate Evidence Packet",
};

export function DigitalLaborApprovals() {
  const { isDemoMode } = useDemo();
  const { tasks, updateTaskStatus } = useDigitalLaborTasks();
  const [approvalMode, setApprovalMode] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const effectiveTasks = isDemoMode ? DEMO_TASKS : tasks;

  // Generate pending actions from open tasks that have draft fixes
  const pendingActions: PendingAction[] = effectiveTasks
    .filter(t => (t.status === "open" || t.status === "in_progress") && t.draft_fix)
    .map(t => ({
      id: t.id,
      task: t,
      actionType: "apply_fix" as const,
      description: `Apply suggested fix: "${t.draft_fix?.substring(0, 100)}..."`,
      approved: null,
    }));

  const escalatedActions: PendingAction[] = effectiveTasks
    .filter(t => t.status === "escalated")
    .map(t => ({
      id: `esc-${t.id}`,
      task: t,
      actionType: "send_reminder" as const,
      description: `Escalated item requires human review: ${t.title.substring(0, 80)}`,
      approved: null,
    }));

  const allActions = [...pendingActions, ...escalatedActions];

  const handleApprove = async (action: PendingAction) => {
    if (isDemoMode) {
      toast.info("Approvals are disabled in Demo Mode");
      return;
    }
    setProcessing(action.id);
    await new Promise(r => setTimeout(r, 800));
    
    if (action.actionType === "apply_fix") {
      await updateTaskStatus(action.task.id, "resolved");
      toast.success(`Fix applied and task resolved: ${action.task.title.substring(0, 50)}...`);
    } else {
      toast.success(`Action approved: ${actionLabels[action.actionType]}`);
    }
    setProcessing(null);
  };

  const handleReject = (action: PendingAction) => {
    if (isDemoMode) {
      toast.info("Rejections are disabled in Demo Mode");
      return;
    }
    toast.info("Action rejected. No changes made.");
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-lg">Act with Approval</h2>
              <p className="text-sm text-muted-foreground">
                AI suggests actions. You approve before anything happens.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="approval-mode" className="text-sm">
                {approvalMode ? "Approval Required" : "Auto-Apply"}
              </Label>
              <Switch
                id="approval-mode"
                checked={approvalMode}
                onCheckedChange={setApprovalMode}
              />
            </div>
          </div>
          {!approvalMode && (
            <div className="mt-3 p-3 rounded-lg bg-orange-500/10 border border-orange-200 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
              <p className="text-xs text-orange-700 dark:text-orange-400">
                Auto-Apply mode will execute AI-suggested fixes without confirmation. Not recommended for production use.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Actions */}
      {allActions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ShieldCheck className="h-10 w-10 mx-auto text-green-500 mb-3" />
            <p className="font-medium">No pending actions</p>
            <p className="text-sm text-muted-foreground mt-1">
              Run an audit scan to generate AI-suggested actions for review.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              {allActions.length} action{allActions.length !== 1 ? "s" : ""} awaiting review
            </h3>
          </div>

          {allActions.map((action) => {
            const Icon = actionIcons[action.actionType] || Send;
            const isProcessing = processing === action.id;
            return (
              <Card key={action.id} className={cn(
                action.task.status === "escalated" && "border-red-300 bg-red-50/30 dark:bg-red-950/10"
              )}>
                <CardContent className="py-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {actionLabels[action.actionType]}
                        </Badge>
                        <Badge variant="outline" className={cn("text-xs",
                          action.task.severity === "critical" ? "bg-red-500/10 text-red-600" :
                          action.task.severity === "high" ? "bg-orange-500/10 text-orange-600" :
                          "bg-yellow-500/10 text-yellow-600"
                        )}>
                          {action.task.severity}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium">{action.task.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
                      {action.task.rule_reference && (
                        <p className="text-xs text-muted-foreground mt-1">{action.task.rule_reference}</p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="default"
                        className="gap-1"
                        disabled={isProcessing}
                        onClick={() => handleApprove(action)}
                      >
                        {isProcessing ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1"
                        disabled={isProcessing}
                        onClick={() => handleReject(action)}
                      >
                        <XCircle className="h-3 w-3" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
