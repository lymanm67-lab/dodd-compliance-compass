import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, UserPlus, FileCheck, Users, Stethoscope, CheckCircle2, Circle, RotateCcw, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const STORAGE_KEY = "hr_hub_quickstart_v1";

const STEPS = [
  {
    id: "staffing",
    label: "Staffing Tools",
    description: "Salary benchmarks & recruitment",
    to: "/staffing-tools",
    icon: Briefcase,
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/30",
  },
  {
    id: "onboarding",
    label: "Staff Onboarding",
    description: "New hire checklists & setup",
    to: "/staff-onboarding",
    icon: UserPlus,
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/30",
  },
  {
    id: "certifications",
    label: "Certifications",
    description: "Track required staff credentials",
    to: "/certifications",
    icon: FileCheck,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  },
  {
    id: "teams",
    label: "Teams",
    description: "Organize roles & permissions",
    to: "/teams",
    icon: Users,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
  },
  {
    id: "dsp-survey",
    label: "DSP Survey",
    description: "Workforce & compensation data",
    to: "/dsp-analytics?tab=survey",
    icon: Stethoscope,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
  },
] as const;

export function HRQuickStartChecklist() {
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });
  const [collapsed, setCollapsed] = useState(false);

  const persist = (next: Record<string, boolean>) => {
    setCompleted(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleVisit = (id: string) => {
    if (completed[id]) return;
    persist({ ...completed, [id]: true });
  };

  const handleToggle = (id: string) => {
    persist({ ...completed, [id]: !completed[id] });
  };

  const handleReset = () => {
    persist({});
    toast.success("Quick-start checklist reset");
  };

  const doneCount = STEPS.filter((s) => completed[s.id]).length;
  const pct = Math.round((doneCount / STEPS.length) * 100);
  const allDone = doneCount === STEPS.length;
  const nextStep = STEPS.find((s) => !completed[s.id]);

  // Auto-collapse once everything is done
  useEffect(() => {
    if (allDone) setCollapsed(true);
  }, [allDone]);

  return (
    <Card className="bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-pink-500/5 border-purple-500/30">
      <CardContent className="py-4 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground">HR Quick-Start Checklist</h3>
              <p className="text-xs text-muted-foreground truncate">
                {allDone
                  ? "All set — your HR foundation is in place 🎉"
                  : `Start here: ${nextStep?.label}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge className="text-[10px] bg-purple-500/20 text-purple-300 border-0">
              {doneCount} / {STEPS.length}
            </Badge>
            {doneCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5 px-2"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed((v) => !v)}
              className="h-7 text-xs px-2"
            >
              {collapsed ? "Show" : "Hide"}
            </Button>
          </div>
        </div>

        <Progress value={pct} className="h-1.5" />

        {!collapsed && (
          <ol className="space-y-2 pt-1">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = !!completed[step.id];
              return (
                <li
                  key={step.id}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors",
                    done ? "bg-muted/20 border-border opacity-70" : cn(step.bg, step.border)
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(step.id)}
                    aria-label={done ? `Mark ${step.label} as not done` : `Mark ${step.label} as done`}
                    className="shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
                    )}
                  </button>
                  <div className="w-6 h-6 rounded-md bg-background/40 flex items-center justify-center shrink-0">
                    <Icon className={cn("w-3.5 h-3.5", step.color)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "text-sm font-medium truncate",
                          done ? "line-through text-muted-foreground" : "text-foreground"
                        )}
                      >
                        {step.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{step.description}</p>
                  </div>
                  <Link
                    to={step.to}
                    onClick={() => handleVisit(step.id)}
                    className="shrink-0"
                  >
                    <Button
                      variant={done ? "ghost" : "outline"}
                      size="sm"
                      className="h-8 text-xs gap-1"
                    >
                      {done ? "Revisit" : "Open"}
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
