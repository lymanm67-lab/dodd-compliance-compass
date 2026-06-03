import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Building2, BookOpen, ClipboardCheck, CheckCircle2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PauseCountdown } from "@/components/pausePrep/PauseCountdown";
import { usePausePrepConfig } from "@/hooks/usePausePrepConfig";
import { PAUSE_PREP_PHASES } from "@/config/pausePrep";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PHASE_ICONS = {
  foundation: Building2,
  mastery: BookOpen,
  ready: ClipboardCheck,
} as const;

type ProgressMap = Record<string, boolean>; // key: `${phase}:${task}`

export default function PausePrepHubPage() {
  const { user } = useAuth();
  const { config } = usePausePrepConfig();
  const [progress, setProgress] = useState<ProgressMap>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    supabase
      .from("aspiring_provider_progress")
      .select("phase, task_key, completed")
      .eq("user_id", user.id)
      .then(({ data }) => {
        const map: ProgressMap = {};
        (data ?? []).forEach((r: any) => {
          map[`${r.phase}:${r.task_key}`] = !!r.completed;
        });
        setProgress(map);
        setLoading(false);
      });
  }, [user]);

  const toggleTask = async (phase: string, task: string) => {
    if (!user) {
      toast.error("Sign in to save progress");
      return;
    }
    const key = `${phase}:${task}`;
    const next = !progress[key];
    setProgress((p) => ({ ...p, [key]: next }));
    const { error } = await supabase.from("aspiring_provider_progress").upsert(
      {
        user_id: user.id,
        phase,
        task_key: task,
        completed: next,
        completed_at: next ? new Date().toISOString() : null,
      },
      { onConflict: "user_id,phase,task_key" }
    );
    if (error) {
      setProgress((p) => ({ ...p, [key]: !next }));
      toast.error("Could not save");
    }
  };

  const totalTasks = PAUSE_PREP_PHASES.reduce((sum, p) => sum + p.tasks.length, 0);
  const completedTasks = Object.values(progress).filter(Boolean).length;
  const pct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="container max-w-6xl py-6 md:py-8 space-y-6">
      <Helmet>
        <title>Pause Prep Hub | FocusOS™</title>
      </Helmet>

      <PageHeader
        title="DODD Pause Prep Hub"
        subtitle="Your 6-month roadmap to be application-ready the day DODD reopens."
        icon={ClipboardCheck}
        phase="start"
        badge={<Badge variant="secondary" className="bg-amber-100 text-amber-900">{pct}% complete</Badge>}
      />

      <div className="grid md:grid-cols-3 gap-4">
        {config && (
          <div className="md:col-span-1">
            <PauseCountdown liftDate={config.pause_lift_date} />
          </div>
        )}
        <Card className="md:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Overall progress</h3>
              <span className="text-sm text-muted-foreground">
                {completedTasks} / {totalTasks} tasks
              </span>
            </div>
            <Progress value={pct} className="h-3 mb-4" />
            <p className="text-sm text-muted-foreground">
              Complete each phase in order — every task maps to a DODD application or OAC 5123 requirement.
            </p>
          </CardContent>
        </Card>
      </div>

      {PAUSE_PREP_PHASES.map((phase) => {
        const Icon = PHASE_ICONS[phase.key];
        const phaseDone = phase.tasks.filter((t) => progress[`${phase.key}:${t.key}`]).length;
        return (
          <Card key={phase.key}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="text-xl font-bold">{phase.label}</h2>
                    <Badge variant="outline" className="text-xs">{phase.months}</Badge>
                    <Badge variant="secondary" className="text-xs">
                      {phaseDone} / {phase.tasks.length}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{phase.description}</p>
                </div>
              </div>

              <ul className="space-y-2 pl-2">
                {phase.tasks.map((task) => {
                  const key = `${phase.key}:${task.key}`;
                  const done = !!progress[key];
                  return (
                    <li
                      key={task.key}
                      className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        checked={done}
                        onCheckedChange={() => toggleTask(phase.key, task.key)}
                        disabled={loading}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className={`font-medium text-sm ${done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                          {task.title}
                        </div>
                        <div className="text-xs text-muted-foreground">{task.description}</div>
                      </div>
                      {task.link && (
                        <Button asChild size="sm" variant="ghost" className="shrink-0">
                          {task.link.startsWith("http") ? (
                            <a href={task.link} target="_blank" rel="noreferrer">
                              Open <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          ) : (
                            <Link to={task.link}>Open</Link>
                          )}
                        </Button>
                      )}
                      {done && !task.link && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
