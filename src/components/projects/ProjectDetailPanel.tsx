import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
  Plus,
  Trash2,
  Check,
  Calendar,
  Loader2,
  ListTodo,
  GripVertical,
} from "lucide-react";
import { format, parseISO, isPast } from "date-fns";
import type { Project, ProjectTask } from "@/hooks/useProjects";

interface ProjectDetailPanelProps {
  project: Project;
  tasks: ProjectTask[];
  tasksLoading: boolean;
  onUpdateProject: (id: string, updates: Partial<Project>) => Promise<boolean>;
  onCreateTask: (task: Partial<ProjectTask>) => Promise<ProjectTask | null>;
  onUpdateTask: (id: string, updates: Partial<ProjectTask>) => Promise<boolean>;
  onDeleteTask: (id: string) => Promise<boolean>;
}

const taskStatusColors: Record<string, string> = {
  todo: "bg-muted text-muted-foreground",
  in_progress: "bg-primary/20 text-primary",
  done: "bg-emerald-500/20 text-emerald-600",
  blocked: "bg-destructive/20 text-destructive",
};

export function ProjectDetailPanel({
  project,
  tasks,
  tasksLoading,
  onUpdateProject,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: ProjectDetailPanelProps) {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newAssignee, setNewAssignee] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;
    setAdding(true);
    await onCreateTask({
      title: newTaskTitle.trim(),
      assigned_to: newAssignee || null,
      due_date: newDueDate || null,
      sort_order: tasks.length,
    });
    setNewTaskTitle("");
    setNewAssignee("");
    setNewDueDate("");
    setAdding(false);
  };

  const handleStatusChange = async (taskId: string, status: string) => {
    const pc = status === "done" ? 100 : status === "in_progress" ? 50 : 0;
    await onUpdateTask(taskId, { status, percent_complete: pc });
    recalcProjectProgress();
  };

  const handleTaskPercentChange = async (taskId: string, value: number[]) => {
    const pc = value[0];
    const status = pc === 100 ? "done" : pc > 0 ? "in_progress" : "todo";
    await onUpdateTask(taskId, { percent_complete: pc, status });
    recalcProjectProgress();
  };

  const recalcProjectProgress = async () => {
    // Recompute from current tasks + the just-updated one
    // We do a simple average
    const total = tasks.length || 1;
    const sum = tasks.reduce((acc, t) => acc + t.percent_complete, 0);
    const avg = Math.round(sum / total);
    await onUpdateProject(project.id, { percent_complete: avg });
  };

  const completedCount = tasks.filter((t) => t.status === "done").length;

  return (
    <Card className="border-0 shadow-lg h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{project.name}</CardTitle>
            {project.client_name && (
              <p className="text-sm text-muted-foreground mt-0.5">{project.client_name}</p>
            )}
          </div>
          <Select
            value={project.status}
            onValueChange={(v) => onUpdateProject(project.id, { status: v })}
          >
            <SelectTrigger className="w-[140px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {project.description && (
          <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
        )}
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          {project.start_date && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Start: {format(parseISO(project.start_date), "MMM d, yyyy")}
            </span>
          )}
          {project.target_end_date && (
            <span className={cn("flex items-center gap-1", isPast(parseISO(project.target_end_date)) && project.status !== "completed" && "text-destructive")}>
              <Calendar className="h-3 w-3" /> Due: {format(parseISO(project.target_end_date), "MMM d, yyyy")}
            </span>
          )}
        </div>
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{project.percent_complete}% · {completedCount}/{tasks.length} tasks</span>
          </div>
          <Progress value={project.percent_complete} className="h-2" />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <ListTodo className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-sm font-medium">Tasks</h4>
        </div>

        {tasksLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={cn(
                  "p-3 rounded-lg border bg-muted/30 space-y-2 group"
                )}
              >
                <div className="flex items-center gap-2">
                  <GripVertical className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />
                  <button
                    onClick={() =>
                      handleStatusChange(task.id, task.status === "done" ? "todo" : "done")
                    }
                    className={cn(
                      "h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                      task.status === "done"
                        ? "bg-emerald-500 border-emerald-500"
                        : "border-muted-foreground/40 hover:border-primary"
                    )}
                  >
                    {task.status === "done" && <Check className="h-2.5 w-2.5 text-white" />}
                  </button>
                  <span className={cn("text-sm flex-1", task.status === "done" && "line-through text-muted-foreground")}>
                    {task.title}
                  </span>
                  <Badge className={cn("text-[10px]", taskStatusColors[task.status])}>
                    {task.status.replace("_", " ")}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={() => onDeleteTask(task.id)}
                  >
                    <Trash2 className="h-3 w-3 text-muted-foreground" />
                  </Button>
                </div>
                <div className="flex items-center gap-3 pl-9">
                  <Slider
                    value={[task.percent_complete]}
                    onValueCommit={(v) => handleTaskPercentChange(task.id, v)}
                    max={100}
                    step={5}
                    className="flex-1"
                  />
                  <span className="text-xs text-muted-foreground w-8 text-right">{task.percent_complete}%</span>
                </div>
                <div className="flex items-center gap-3 pl-9 text-xs text-muted-foreground">
                  {task.assigned_to && <span>👤 {task.assigned_to}</span>}
                  {task.due_date && (
                    <span className={cn(isPast(parseISO(task.due_date)) && task.status !== "done" && "text-destructive")}>
                      📅 {format(parseISO(task.due_date), "MMM d")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add task form */}
        <div className="p-3 rounded-lg border border-dashed border-muted-foreground/30 space-y-2">
          <Input
            placeholder="Add a task..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="h-8 text-sm"
            onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
          />
          <div className="flex items-center gap-2">
            <Input
              placeholder="Assigned to"
              value={newAssignee}
              onChange={(e) => setNewAssignee(e.target.value)}
              className="h-7 text-xs flex-1"
            />
            <Input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="h-7 text-xs w-[130px]"
            />
            <Button size="sm" className="h-7 text-xs" onClick={handleAddTask} disabled={adding || !newTaskTitle.trim()}>
              {adding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
