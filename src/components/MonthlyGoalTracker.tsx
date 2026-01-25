import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Target, 
  Plus, 
  Save, 
  Trash2, 
  CheckCircle2, 
  Calendar,
  TrendingUp,
  Award,
  Edit2,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { toast } from "@/hooks/use-toast";

export interface MonthlyGoal {
  id: string;
  title: string;
  description: string;
  category: "wellness" | "leadership" | "development" | "personal";
  targetDate: string;
  milestones: { id: string; text: string; completed: boolean }[];
  completed: boolean;
  createdAt: string;
}

interface MonthlyGoalTrackerProps {
  goals: MonthlyGoal[];
  onSaveGoals: (goals: MonthlyGoal[]) => void;
}

const categoryConfig = {
  wellness: { label: "Wellness", color: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30" },
  leadership: { label: "Leadership", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30" },
  development: { label: "Development", color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30" },
  personal: { label: "Personal", color: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30" },
};

export function MonthlyGoalTracker({ goals, onSaveGoals }: MonthlyGoalTrackerProps) {
  const [localGoals, setLocalGoals] = useState<MonthlyGoal[]>(goals);
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    category: "wellness" as MonthlyGoal["category"],
    milestones: [""],
  });

  // Get current month's goals
  const currentMonthGoals = localGoals.filter(goal => {
    const goalDate = new Date(goal.createdAt);
    return isWithinInterval(goalDate, {
      start: startOfMonth(new Date()),
      end: endOfMonth(new Date()),
    });
  });

  const completedGoals = currentMonthGoals.filter(g => g.completed).length;
  const totalGoals = currentMonthGoals.length;
  const progressPercentage = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  const handleAddGoal = () => {
    if (!newGoal.title.trim()) {
      toast({ title: "Please enter a goal title", variant: "destructive" });
      return;
    }

    const goal: MonthlyGoal = {
      id: `goal-${Date.now()}`,
      title: newGoal.title,
      description: newGoal.description,
      category: newGoal.category,
      targetDate: format(endOfMonth(new Date()), "yyyy-MM-dd"),
      milestones: newGoal.milestones
        .filter(m => m.trim())
        .map((m, i) => ({ id: `milestone-${i}`, text: m, completed: false })),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const updatedGoals = [...localGoals, goal];
    setLocalGoals(updatedGoals);
    onSaveGoals(updatedGoals);
    setNewGoal({ title: "", description: "", category: "wellness", milestones: [""] });
    setIsAddingGoal(false);
    toast({ title: "Goal added!", description: "Your new goal has been saved." });
  };

  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    const updatedGoals = localGoals.map(goal => {
      if (goal.id !== goalId) return goal;
      
      const updatedMilestones = goal.milestones.map(m => 
        m.id === milestoneId ? { ...m, completed: !m.completed } : m
      );
      
      // Auto-complete goal if all milestones are done
      const allCompleted = updatedMilestones.length > 0 && updatedMilestones.every(m => m.completed);
      
      return { ...goal, milestones: updatedMilestones, completed: allCompleted };
    });

    setLocalGoals(updatedGoals);
    onSaveGoals(updatedGoals);
  };

  const handleToggleGoalComplete = (goalId: string) => {
    const updatedGoals = localGoals.map(goal => {
      if (goal.id !== goalId) return goal;
      const newCompleted = !goal.completed;
      // Also mark all milestones as complete if completing the goal
      const updatedMilestones = newCompleted 
        ? goal.milestones.map(m => ({ ...m, completed: true }))
        : goal.milestones;
      return { ...goal, completed: newCompleted, milestones: updatedMilestones };
    });

    setLocalGoals(updatedGoals);
    onSaveGoals(updatedGoals);
  };

  const handleDeleteGoal = (goalId: string) => {
    const updatedGoals = localGoals.filter(g => g.id !== goalId);
    setLocalGoals(updatedGoals);
    onSaveGoals(updatedGoals);
    toast({ title: "Goal deleted" });
  };

  const addMilestoneField = () => {
    setNewGoal({ ...newGoal, milestones: [...newGoal.milestones, ""] });
  };

  const updateMilestone = (index: number, value: string) => {
    const updated = [...newGoal.milestones];
    updated[index] = value;
    setNewGoal({ ...newGoal, milestones: updated });
  };

  const removeMilestoneField = (index: number) => {
    const updated = newGoal.milestones.filter((_, i) => i !== index);
    setNewGoal({ ...newGoal, milestones: updated.length ? updated : [""] });
  };

  return (
    <div className="space-y-6">
      {/* Monthly Progress Overview */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">
                {format(new Date(), "MMMM yyyy")} Goals
              </CardTitle>
            </div>
            <Badge variant="outline" className="gap-1">
              <Award className="w-3 h-3" />
              {completedGoals}/{totalGoals} Complete
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Progress value={progressPercentage} className="flex-1" />
            <span className="text-lg font-bold text-primary">{progressPercentage}%</span>
          </div>
          {totalGoals === 0 && (
            <p className="text-sm text-muted-foreground mt-2">
              Set your first goal for this month to start tracking progress!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Add Goal Form */}
      {isAddingGoal ? (
        <Card className="border-2 border-dashed border-primary/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Plus className="w-5 h-5" />
              New Monthly Goal
            </CardTitle>
            <CardDescription>
              Set a meaningful goal for {format(new Date(), "MMMM")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="goal-title">Goal Title</Label>
              <Input
                id="goal-title"
                placeholder="e.g., Complete weekly self-care check-ins"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-description">Description (optional)</Label>
              <Textarea
                id="goal-description"
                placeholder="Why is this goal important to you?"
                value={newGoal.description}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(categoryConfig).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setNewGoal({ ...newGoal, category: key as MonthlyGoal["category"] })}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-sm font-medium border transition-all",
                      newGoal.category === key
                        ? config.color + " ring-2 ring-offset-2 ring-primary"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                  >
                    {config.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Milestones (optional)</Label>
              <div className="space-y-2">
                {newGoal.milestones.map((milestone, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder={`Milestone ${index + 1}`}
                      value={milestone}
                      onChange={(e) => updateMilestone(index, e.target.value)}
                    />
                    {newGoal.milestones.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMilestoneField(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addMilestoneField}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add Milestone
                </Button>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleAddGoal} className="gap-2">
                <Save className="w-4 h-4" />
                Save Goal
              </Button>
              <Button variant="outline" onClick={() => setIsAddingGoal(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button
          variant="outline"
          className="w-full border-dashed gap-2"
          onClick={() => setIsAddingGoal(true)}
        >
          <Plus className="w-4 h-4" />
          Add New Goal
        </Button>
      )}

      {/* Goals List */}
      <div className="space-y-4">
        {currentMonthGoals.map((goal) => {
          const config = categoryConfig[goal.category];
          const completedMilestones = goal.milestones.filter(m => m.completed).length;
          const milestonesProgress = goal.milestones.length > 0
            ? Math.round((completedMilestones / goal.milestones.length) * 100)
            : 0;

          return (
            <Card
              key={goal.id}
              className={cn(
                "transition-all",
                goal.completed && "bg-green-500/5 border-green-500/30"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleGoalComplete(goal.id)}
                    className={cn(
                      "mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all",
                      goal.completed
                        ? "bg-green-500 border-green-500 text-white"
                        : "border-muted-foreground hover:border-primary"
                    )}
                  >
                    {goal.completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className={cn(
                        "font-medium",
                        goal.completed && "line-through text-muted-foreground"
                      )}>
                        {goal.title}
                      </h3>
                      <Badge variant="outline" className={cn("text-xs", config.color)}>
                        {config.label}
                      </Badge>
                    </div>

                    {goal.description && (
                      <p className="text-sm text-muted-foreground mb-3">
                        {goal.description}
                      </p>
                    )}

                    {goal.milestones.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Progress value={milestonesProgress} className="h-1.5 flex-1" />
                          <span>{completedMilestones}/{goal.milestones.length}</span>
                        </div>
                        <div className="space-y-1">
                          {goal.milestones.map((milestone) => (
                            <div
                              key={milestone.id}
                              className="flex items-center gap-2"
                            >
                              <Checkbox
                                id={milestone.id}
                                checked={milestone.completed}
                                onCheckedChange={() => handleToggleMilestone(goal.id, milestone.id)}
                              />
                              <label
                                htmlFor={milestone.id}
                                className={cn(
                                  "text-sm cursor-pointer",
                                  milestone.completed && "line-through text-muted-foreground"
                                )}
                              >
                                {milestone.text}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteGoal(goal.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {currentMonthGoals.length === 0 && !isAddingGoal && (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center">
              <Target className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-medium mb-2">No goals set for {format(new Date(), "MMMM")}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Setting monthly goals helps you track your leadership growth and self-care journey.
              </p>
              <Button onClick={() => setIsAddingGoal(true)} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Set Your First Goal
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
