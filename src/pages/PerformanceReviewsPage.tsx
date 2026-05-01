import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award, Target, TrendingUp, Calendar, Plus, Star, MessageSquare, BarChart3, Users } from "lucide-react";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";

interface ReviewCycle {
  id: string;
  name: string;
  period: string;
  status: "active" | "completed" | "upcoming";
  completedReviews: number;
  totalReviews: number;
}

interface Goal {
  id: string;
  employee: string;
  title: string;
  category: "performance" | "development" | "compliance";
  progress: number;
  dueDate: string;
  status: "on-track" | "at-risk" | "completed";
}

const reviewCycles: ReviewCycle[] = [
  { id: "1", name: "Q2 2026 Performance Reviews", period: "Apr–Jun 2026", status: "active", completedReviews: 2, totalReviews: 5 },
  { id: "2", name: "Q1 2026 Performance Reviews", period: "Jan–Mar 2026", status: "completed", completedReviews: 5, totalReviews: 5 },
  { id: "3", name: "Q3 2026 Performance Reviews", period: "Jul–Sep 2026", status: "upcoming", completedReviews: 0, totalReviews: 5 },
];

const goals: Goal[] = [
  { id: "1", employee: "Maria Gonzalez", title: "Complete DSP Leadership Certification", category: "development", progress: 75, dueDate: "2026-06-30", status: "on-track" },
  { id: "2", employee: "James Williams", title: "Achieve 95% Documentation Compliance", category: "compliance", progress: 88, dueDate: "2026-05-31", status: "on-track" },
  { id: "3", employee: "Aisha Patel", title: "Reduce Audit Findings by 50%", category: "performance", progress: 60, dueDate: "2026-06-30", status: "at-risk" },
  { id: "4", employee: "David Chen", title: "Complete Onboarding Training", category: "development", progress: 30, dueDate: "2026-05-15", status: "on-track" },
  { id: "5", employee: "Lisa Thompson", title: "Process 100% Claims Within 48hrs", category: "performance", progress: 100, dueDate: "2026-03-31", status: "completed" },
];

const statusColors: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  completed: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  upcoming: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "on-track": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "at-risk": "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

const categoryColors: Record<string, string> = {
  performance: "text-primary",
  development: "text-violet-400",
  compliance: "text-rose-400",
};

export default function PerformanceReviewsPage() {
  const [showGoalDialog, setShowGoalDialog] = useState(false);

  return (
    <AppLayout>
      <DemoDataBadge className="mb-4" />
      <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
              <Award className="h-7 w-7 text-amber-400" />
              Performance Reviews
            </h1>
            <p className="text-muted-foreground mt-1">Review cycles, goals/OKRs & feedback management</p>
          </div>
          <Dialog open={showGoalDialog} onOpenChange={setShowGoalDialog}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Add Goal</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Goal</DialogTitle>
                <DialogDescription>Set a performance or development goal</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div><Label>Goal Title</Label><Input placeholder="e.g. Complete certification" /></div>
                <div><Label>Employee</Label><Input placeholder="Employee name" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Category</Label>
                    <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="performance">Performance</SelectItem>
                        <SelectItem value="development">Development</SelectItem>
                        <SelectItem value="compliance">Compliance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Due Date</Label><Input type="date" /></div>
                </div>
                <div><Label>Description</Label><Textarea placeholder="Goal details and success criteria..." /></div>
                <Button onClick={() => { setShowGoalDialog(false); toast.success("Goal created"); }}>Create Goal</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Review Cycle", value: "Q2 2026", icon: Calendar, color: "text-primary" },
            { label: "Reviews Completed", value: "2/5", icon: Star, color: "text-amber-400" },
            { label: "Goals On Track", value: `${goals.filter(g => g.status === "on-track").length}`, icon: Target, color: "text-emerald-400" },
            { label: "Avg Goal Progress", value: `${Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)}%`, icon: TrendingUp, color: "text-sky-400" },
          ].map(s => (
            <Card key={s.label} className="bg-card border-border">
              <CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div>
                  <p className="text-sm text-foreground">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="cycles">
          <TabsList>
            <TabsTrigger value="cycles">Review Cycles</TabsTrigger>
            <TabsTrigger value="goals">Goals & OKRs</TabsTrigger>
            <TabsTrigger value="templates">Feedback Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="cycles" className="mt-4 space-y-4">
            {reviewCycles.map(cycle => (
              <Card key={cycle.id} className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-foreground">{cycle.name}</h3>
                      <p className="text-sm text-foreground">{cycle.period}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={statusColors[cycle.status]}>{cycle.status}</Badge>
                      <Button size="sm" variant="outline">View Details</Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-foreground">{cycle.completedReviews}/{cycle.totalReviews} reviews</span>
                    </div>
                    <Progress value={(cycle.completedReviews / cycle.totalReviews) * 100} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="goals" className="mt-4 space-y-4">
            {goals.map(goal => (
              <Card key={goal.id} className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-foreground">{goal.title}</h3>
                      <p className="text-sm text-foreground">{goal.employee} · Due {goal.dueDate}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={statusColors[goal.status]}>{goal.status}</Badge>
                      <Badge variant="outline" className={categoryColors[goal.category]}>{goal.category}</Badge>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-foreground font-medium">{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="templates" className="mt-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Quarterly Performance Review", desc: "Standard performance evaluation covering KPIs, competencies, and growth areas", sections: 5, icon: BarChart3 },
                { title: "90-Day Onboarding Check-in", desc: "New hire assessment focusing on training completion and cultural fit", sections: 4, icon: Users },
                { title: "Self-Assessment Form", desc: "Employee self-evaluation with reflection prompts and goal-setting", sections: 3, icon: MessageSquare },
                { title: "DSP Competency Review", desc: "Role-specific assessment for Direct Support Professionals", sections: 6, icon: Star },
              ].map(template => (
                <Card key={template.title} className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <template.icon className="h-8 w-8 text-primary mt-1" />
                      <div>
                        <h3 className="font-semibold text-foreground">{template.title}</h3>
                        <p className="text-sm text-foreground mt-1">{template.desc}</p>
                        <p className="text-xs text-muted-foreground mt-2">{template.sections} sections</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
