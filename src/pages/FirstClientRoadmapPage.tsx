import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CheckCircle2, Circle, Target, Calendar, Lightbulb, Rocket, Download } from "lucide-react";
import { useProviderType } from "@/hooks/useProviderType";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { getRoadmapForProvider } from "@/data/firstClientRoadmap";
import { Helmet } from "react-helmet-async";
import { AdminOnly } from "@/components/AdminOnly";

export default function FirstClientRoadmapPage() {
  const { providerType } = useProviderType();
  const roadmap = getRoadmapForProvider(providerType);
  const providerConfig = providerType ? PROVIDER_TYPE_CONFIG[providerType] : null;

  const [completedTasks, setCompletedTasks] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("first-client-roadmap-progress");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch { return new Set(); }
  });

  const totalTasks = roadmap.weeks.reduce((sum, w) => sum + w.tasks.length, 0);
  const progress = (completedTasks.size / totalTasks) * 100;

  const toggleTask = (taskKey: string) => {
    setCompletedTasks(prev => {
      const next = new Set(prev);
      if (next.has(taskKey)) next.delete(taskKey);
      else next.add(taskKey);
      localStorage.setItem("first-client-roadmap-progress", JSON.stringify([...next]));
      return next;
    });
  };

  const weekColors = ["text-emerald-500", "text-blue-500", "text-violet-500", "text-orange-500"];

  return (
    <>
      <Helmet>
        <title>First Client Roadmap | FocusOS</title>
        <meta name="description" content="A 30-day roadmap to get your first client, tailored to your provider type." />
      </Helmet>

      <div className="container max-w-4xl mx-auto py-8 px-4 space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Target className="h-3 w-3" /> 30-Day Roadmap
            </Badge>
            {providerConfig && (
              <Badge variant="outline" className={providerConfig.color}>
                {providerConfig.shortLabel}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{roadmap.headline}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Target: <span className="font-medium text-foreground">{roadmap.targetClient}</span>
          </p>
        </div>

        {/* Progress */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">
                {completedTasks.size} of {totalTasks} tasks completed
              </span>
              <Badge variant={progress === 100 ? "default" : "secondary"}>
                {Math.round(progress)}%
              </Badge>
            </div>
            <Progress value={progress} className="h-2" />
            {progress === 100 && (
              <p className="text-sm text-primary font-medium mt-2 flex items-center gap-1">
                <Rocket className="h-4 w-4" /> Roadmap complete! You're ready to land your first client.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Weekly Accordion */}
        <Accordion type="multiple" defaultValue={["week-1"]} className="space-y-3">
          {roadmap.weeks.map((week) => {
            const weekTaskKeys = week.tasks.map((_, i) => `w${week.week}-t${i}`);
            const weekCompleted = weekTaskKeys.filter(k => completedTasks.has(k)).length;
            const weekTotal = week.tasks.length;
            const isWeekDone = weekCompleted === weekTotal;

            return (
              <AccordionItem key={`week-${week.week}`} value={`week-${week.week}`} className="border rounded-lg">
                <AccordionTrigger className="hover:no-underline px-4 py-3">
                  <div className="flex items-center gap-3 text-left w-full">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full ${isWeekDone ? "bg-primary/10" : "bg-muted"}`}>
                      {isWeekDone ? (
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                      ) : (
                        <Calendar className={`h-5 w-5 ${weekColors[week.week - 1] || "text-muted-foreground"}`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">Week {week.week}: {week.title}</p>
                        <Badge variant="outline" className="text-xs">{week.days}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{weekCompleted}/{weekTotal} tasks</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="space-y-2 ml-[52px]">
                    {week.tasks.map((task, i) => {
                      const key = `w${week.week}-t${i}`;
                      const isDone = completedTasks.has(key);

                      return (
                        <button
                          key={key}
                          onClick={() => toggleTask(key)}
                          className={`flex items-start gap-3 w-full text-left p-3 rounded-lg border transition-all ${
                            isDone
                              ? "bg-primary/5 border-primary/20"
                              : "bg-background hover:bg-muted border-border hover:border-primary/30"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${isDone ? "line-through text-muted-foreground" : "text-foreground"}`}>
                              {task.action}
                            </p>
                            {task.tip && (
                              <div className="flex items-start gap-1.5 mt-1">
                                <Lightbulb className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                                <p className="text-xs text-muted-foreground">{task.tip}</p>
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>

        {/* Download prompt */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1">
              <p className="font-semibold text-foreground">Need a printable version?</p>
              <p className="text-sm text-muted-foreground">Download the full 30-day roadmap as a document to share with your team.</p>
            </div>
            <AdminOnly>
              <Button variant="outline" size="sm" className="gap-2 shrink-0" asChild>
                <a href="/admin/onboarding-guide" target="_blank">
                  <Download className="h-4 w-4" /> View Guides
                </a>
              </Button>
            </AdminOnly>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
