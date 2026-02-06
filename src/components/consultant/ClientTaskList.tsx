import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useConsultantTasks, type NewTaskInput } from "@/hooks/useConsultantTasks";
import { format, isPast, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import {
  ListTodo,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Calendar,
} from "lucide-react";

const priorityConfig: Record<string, { label: string; class: string }> = {
  low: { label: "Low", class: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
  medium: { label: "Med", class: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  high: { label: "High", class: "bg-red-500/20 text-red-400 border-red-500/30" },
};

interface Props {
  clientId: string;
  clientName: string;
}

export function ClientTaskList({ clientId, clientName }: Props) {
  const { tasks, isLoading, addTask, updateTask, deleteTask } = useConsultantTasks(clientId);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<NewTaskInput, "client_id">>({
    title: "",
    description: "",
    due_date: "",
    priority: "medium",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addTask.mutate({ ...form, client_id: clientId }, {
      onSuccess: () => {
        setForm({ title: "", description: "", due_date: "", priority: "medium" });
        setShowForm(false);
      },
    });
  };

  const toggleStatus = (task: { id: string; status: string }) => {
    updateTask.mutate({
      id: task.id,
      status: task.status === "completed" ? "pending" : "completed",
    });
  };

  const pendingTasks = tasks.filter(t => t.status !== "completed");
  const completedTasks = tasks.filter(t => t.status === "completed");

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <ListTodo className="h-4 w-4 text-amber-400" />
            Tasks & Follow-ups
            {pendingTasks.length > 0 && (
              <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{pendingTasks.length}</Badge>
            )}
          </CardTitle>
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setShowForm(!showForm)}>
            <Plus className="h-3 w-3" />
            Add Task
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-2 p-3 rounded-lg border border-border bg-muted/30">
            <Input
              value={form.title}
              onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Task title..."
              className="h-8 text-xs"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={form.due_date || ""}
                onChange={e => setForm(prev => ({ ...prev, due_date: e.target.value }))}
                className="h-8 text-xs"
              />
              <Select value={form.priority} onValueChange={v => setForm(prev => ({ ...prev, priority: v }))}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="h-7 text-xs" disabled={addTask.isPending}>
                {addTask.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
              </Button>
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {isLoading ? (
          <div className="py-4 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" /></div>
        ) : tasks.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No tasks yet</p>
        ) : (
          <ScrollArea className="max-h-[350px]">
            <div className="space-y-1">
              {pendingTasks.map(task => {
                const overdue = task.due_date && isPast(new Date(task.due_date)) && !isToday(new Date(task.due_date));
                const dueToday = task.due_date && isToday(new Date(task.due_date));
                return (
                  <div key={task.id} className="flex items-start gap-2 p-2 rounded-md hover:bg-muted/50 group">
                    <Checkbox
                      checked={false}
                      onCheckedChange={() => toggleStatus(task)}
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium">{task.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <Badge variant="outline" className={cn("text-[10px] h-4 px-1.5", priorityConfig[task.priority]?.class)}>
                          {priorityConfig[task.priority]?.label || task.priority}
                        </Badge>
                        {task.due_date && (
                          <span className={cn(
                            "text-[10px] flex items-center gap-0.5",
                            overdue && "text-destructive font-medium",
                            dueToday && "text-amber-500 font-medium",
                            !overdue && !dueToday && "text-muted-foreground"
                          )}>
                            {overdue && <AlertCircle className="h-2.5 w-2.5" />}
                            <Calendar className="h-2.5 w-2.5" />
                            {format(new Date(task.due_date), "MMM d")}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTask.mutate(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
              {completedTasks.length > 0 && (
                <>
                  <p className="text-[10px] text-muted-foreground pt-2 px-2">Completed ({completedTasks.length})</p>
                  {completedTasks.map(task => (
                    <div key={task.id} className="flex items-start gap-2 p-2 rounded-md hover:bg-muted/50 group opacity-50">
                      <Checkbox
                        checked={true}
                        onCheckedChange={() => toggleStatus(task)}
                        className="mt-0.5"
                      />
                      <p className="text-xs line-through flex-1">{task.title}</p>
                      <button
                        onClick={() => deleteTask.mutate(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
