import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Lock, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type WizardStep = {
  id: string;
  label: string;
  shortLabel?: string;
  icon: React.ElementType;
  description: string;
  color: string; // tailwind text color like "text-sky-500"
  locked?: boolean;
  lockedReason?: string;
};

type Props = {
  steps: WizardStep[];
  currentIndex: number;
  onChange: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
  children: React.ReactNode;
  rightSlot?: React.ReactNode; // optional override button etc.
};

export function ESSWizardChrome({
  steps,
  currentIndex,
  onChange,
  onNext,
  onPrev,
  children,
  rightSlot,
}: Props) {
  const step = steps[currentIndex];
  const pct = ((currentIndex + 1) / steps.length) * 100;
  const Icon = step.icon;

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-slate-900">
          <span className="font-medium">
            Step {currentIndex + 1} of {steps.length}
            <span className="text-slate-500"> · {step.label}</span>
          </span>
          <span className="text-slate-500">{Math.round(pct)}% complete</span>
        </div>
        <Progress value={pct} className="h-2" />
      </div>

      {/* Step pills (desktop) */}
      <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {steps.map((s, i) => {
          const SIcon = s.icon;
          const isActive = i === currentIndex;
          const isDone = i < currentIndex;
          return (
            <button
              key={s.id}
              onClick={() => onChange(i)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm whitespace-nowrap transition-all",
                isActive && "bg-primary text-primary-foreground border-primary shadow-sm",
                !isActive && isDone && "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400",
                !isActive && !isDone && "bg-card border-border text-foreground hover:bg-muted"
              )}
            >
              <div className={cn("flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold",
                isActive ? "bg-primary-foreground/20" : isDone ? "bg-emerald-500/20" : "bg-muted"
              )}>
                {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <SIcon className={cn("h-4 w-4", isActive ? "" : s.color)} />
              <span>{s.shortLabel || s.label}</span>
              {s.locked && <Lock className="h-3 w-3 opacity-70" />}
            </button>
          );
        })}
      </div>

      {/* Step pills (mobile - compact dot row) */}
      <div className="flex md:hidden items-center gap-1 overflow-x-auto pb-1">
        {steps.map((s, i) => (
          <button
            key={s.id}
            onClick={() => onChange(i)}
            className={cn(
              "flex-shrink-0 h-9 px-3 rounded-full border text-xs font-medium",
              i === currentIndex
                ? "bg-primary text-primary-foreground border-primary"
                : i < currentIndex
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                : "bg-card border-border text-muted-foreground"
            )}
          >
            {i + 1}. {s.shortLabel || s.label.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Active step card */}
      <motion.div
        key={step.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-xl border bg-card p-4 md:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-start gap-3">
            <div className={cn("p-2 rounded-lg bg-muted")}>
              <Icon className={cn("h-6 w-6", step.color)} />
            </div>
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                {step.label}
                {step.locked && (
                  <Badge variant="outline" className="gap-1 border-amber-500/40 text-amber-700 dark:text-amber-400">
                    <Lock className="h-3 w-3" /> Locked
                  </Badge>
                )}
              </h2>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          </div>
          {rightSlot}
        </div>

        <div>{children}</div>
      </motion.div>

      {/* Nav */}
      <div className="flex items-center justify-between gap-2 pt-2">
        <Button variant="outline" onClick={onPrev} disabled={currentIndex === 0} className="gap-1">
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
        <div className="text-xs text-muted-foreground hidden sm:block">
          Tip: click any step pill above to jump.
        </div>
        <Button onClick={onNext} disabled={currentIndex === steps.length - 1} className="gap-1">
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
