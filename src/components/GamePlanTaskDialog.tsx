import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, User, Clock, FileCode, BookOpen, Lightbulb } from "lucide-react";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import type { GamePlanTask } from "@/data/gamePlanContent";
import type { GamePlanTaskDetail } from "@/hooks/useGamePlanTaskDetails";

interface GamePlanTaskDialogProps {
  task: GamePlanTask | null;
  detail: GamePlanTaskDetail | undefined;
  isCompleted: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (taskId: string, updates: Partial<GamePlanTaskDetail>) => void;
  onToggleComplete: (taskId: string) => void;
}

export function GamePlanTaskDialog({
  task,
  detail,
  isCompleted,
  open,
  onOpenChange,
  onUpdate,
  onToggleComplete,
}: GamePlanTaskDialogProps) {
  const [assignedTo, setAssignedTo] = useState("");
  const [startedAt, setStartedAt] = useState<Date | undefined>();
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (detail) {
      setAssignedTo(detail.assignedTo || "");
      setStartedAt(detail.startedAt ? parseISO(detail.startedAt) : undefined);
      setNotes(detail.notes || "");
    } else {
      setAssignedTo("");
      setStartedAt(undefined);
      setNotes("");
    }
  }, [detail, open]);

  if (!task) return null;

  const handleSave = () => {
    onUpdate(task.id, {
      assignedTo,
      startedAt: startedAt?.toISOString() || null,
      notes,
    });
    onOpenChange(false);
  };

  const completedAt = detail?.completedAt ? parseISO(detail.completedAt) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {task.title}
            {task.isRequired && (
              <Badge variant="destructive" className="text-xs">Required</Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Task Description */}
          <div>
            <p className="text-sm text-muted-foreground">{task.description}</p>
          </div>

          {/* OAC Reference */}
          {task.oacReference && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs font-mono bg-primary/5 border-primary/20">
                <FileCode className="h-3 w-3 mr-1" />
                {task.oacReference}
              </Badge>
            </div>
          )}

          {/* Example */}
          {task.example && (
            <div className="p-3 bg-accent/50 rounded-lg border border-accent">
              <div className="flex items-center gap-1 text-xs font-medium text-accent-foreground mb-1">
                <BookOpen className="h-3 w-3" />
                Example
              </div>
              <p className="text-sm text-muted-foreground italic">"{task.example}"</p>
            </div>
          )}

          {/* Tips */}
          {task.tips && task.tips.length > 0 && (
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/10">
              <div className="flex items-center gap-1 text-xs font-medium text-primary mb-1">
                <Lightbulb className="h-3 w-3" />
                Tips
              </div>
              <ul className="text-sm text-muted-foreground space-y-0.5">
                {task.tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Assigned To */}
          <div className="space-y-2">
            <Label htmlFor="assignedTo" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Assigned To
            </Label>
            <Input
              id="assignedTo"
              placeholder="Enter name of responsible person"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            />
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              Started Date
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !startedAt && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startedAt ? format(startedAt, "PPP") : "Select start date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startedAt}
                  onSelect={setStartedAt}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Completed Date (read-only) */}
          {completedAt && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Completed Date
              </Label>
              <div className="p-2 border rounded-md bg-traffic-green/10 text-traffic-green font-medium">
                {format(completedAt, "PPP 'at' p")}
              </div>
            </div>
          )}

          {/* Duration */}
          {startedAt && completedAt && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-sm font-medium">Time to Complete</div>
              <div className="text-lg font-bold text-primary">
                {formatDuration(completedAt.getTime() - startedAt.getTime())}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes or observations..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-0">
          <Button
            variant={isCompleted ? "destructive" : "default"}
            onClick={() => {
              onToggleComplete(task.id);
              if (!isCompleted && !startedAt) {
                // Auto-set start date if marking complete without one
                onUpdate(task.id, { startedAt: new Date().toISOString() });
              }
            }}
          >
            {isCompleted ? "Mark Incomplete" : "Mark Complete"}
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function formatDuration(ms: number): string {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days > 1 ? "s" : ""}, ${hours % 24}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes} minutes`;
}
