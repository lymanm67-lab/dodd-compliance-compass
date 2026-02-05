import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Trash2, ChevronRight, User } from "lucide-react";
import { format, parseISO, isPast, differenceInDays } from "date-fns";
import type { Project } from "@/hooks/useProjects";

interface ProjectCardProps {
  project: Project;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

const statusColors: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-primary/20 text-primary",
  on_hold: "bg-amber-500/20 text-amber-600",
  completed: "bg-emerald-500/20 text-emerald-600",
  cancelled: "bg-destructive/20 text-destructive",
};

const priorityColors: Record<string, string> = {
  low: "border-muted-foreground/30",
  medium: "border-primary/30",
  high: "border-amber-500/50",
  critical: "border-destructive/50",
};

const statusLabels: Record<string, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  on_hold: "On Hold",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function ProjectCard({ project, isSelected, onSelect, onDelete }: ProjectCardProps) {
  const isOverdue = project.target_end_date && isPast(parseISO(project.target_end_date)) && project.status !== "completed";
  const daysLeft = project.target_end_date
    ? differenceInDays(parseISO(project.target_end_date), new Date())
    : null;

  return (
    <div
      onClick={onSelect}
      className={cn(
        "p-4 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md bg-card",
        priorityColors[project.priority] || "border-muted",
        isSelected && "ring-2 ring-primary shadow-md"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground truncate">{project.name}</h3>
          {project.client_name && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <User className="h-3 w-3" /> {project.client_name}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Badge className={cn("text-[10px]", statusColors[project.status])}>
            {statusLabels[project.status]}
          </Badge>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </div>

      {project.description && (
        <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{project.description}</p>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-foreground">{project.percent_complete}%</span>
        </div>
        <Progress value={project.percent_complete} className="h-1.5" />
      </div>

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {project.target_end_date && (
            <>
              <Calendar className="h-3 w-3" />
              <span className={cn(isOverdue && "text-destructive font-medium")}>
                {isOverdue
                  ? "Overdue"
                  : daysLeft !== null && daysLeft <= 7
                  ? `${daysLeft}d left`
                  : format(parseISO(project.target_end_date), "MMM d")}
              </span>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:opacity-100"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
        </Button>
      </div>
    </div>
  );
}
