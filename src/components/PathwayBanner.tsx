import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ArrowLeft, Check, CheckCircle2, ChevronDown, ChevronUp, Circle, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import {
  findInstructionForPath,
  isStepManuallyDone,
  PATHWAY_BANNER_DISMISS_KEY,
  PATHWAY_INSTRUCTIONS,
  setStepManuallyDone,
} from "@/lib/pathwayInstructions";

const PATHWAY_BANNER_EXPANDED_KEY = "pathwayBannerExpanded";

/**
 * Tween a number from its previous value to the target over `duration` ms.
 * Cancels in-flight animations when the target changes.
 */
function useCountUp(target: number, duration = 600): number {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    if (from === to) return;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(from + (to - from) * eased);
      setValue(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      fromRef.current = to;
    };
  }, [target, duration]);

  return value;
}

/** Returns true briefly each time `value` changes — used to flash UI. */
function usePulseOnChange(value: number, duration = 600): boolean {
  const [pulsing, setPulsing] = useState(false);
  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    setPulsing(true);
    const id = window.setTimeout(() => setPulsing(false), duration);
    return () => window.clearTimeout(id);
  }, [value, duration]);
  return pulsing;
}

/**
 * PathwayBanner
 *
 * Permanent inline banner shown at the top of any page that maps to a
 * My Pathway step. Lists the actions to complete and provides a one-click
 * way back to /pathway plus a manual "Mark this step done" button.
 */
export function PathwayBanner() {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const v = window.localStorage.getItem(PATHWAY_BANNER_EXPANDED_KEY);
      return v === null ? true : v === "true";
    } catch {
      return true;
    }
  });
  const [manualDone, setManualDoneState] = useState(false);
  const [progressVersion, setProgressVersion] = useState(0);

  const instruction = useMemo(
    () => findInstructionForPath(location.pathname),
    [location.pathname]
  );

  // Re-read dismiss + expanded + manual-done state per route
  useEffect(() => {
    if (!instruction) return;
    try {
      setDismissed(
        window.sessionStorage.getItem(
          PATHWAY_BANNER_DISMISS_KEY + ":" + instruction.stepId
        ) === "true"
      );
      const exp = window.localStorage.getItem(PATHWAY_BANNER_EXPANDED_KEY);
      setExpanded(exp === null ? true : exp === "true");
      setManualDoneState(isStepManuallyDone(instruction.stepId));
    } catch {
      setDismissed(false);
    }
  }, [instruction]);

  // Refresh progress when manual-done flags change in this tab or another.
  useEffect(() => {
    const bump = () => setProgressVersion((v) => v + 1);
    window.addEventListener("pathway:manual-done-changed", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("pathway:manual-done-changed", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  // Lightweight progress: count steps done via client-side signals only
  // (manual-done flag + any instruction.doneKey set in localStorage).
  const { doneCount, totalCount, stepStatuses } = useMemo(() => {
    const total = PATHWAY_INSTRUCTIONS.length;
    const statuses = PATHWAY_INSTRUCTIONS.map((i) => {
      let done = false;
      if (typeof window !== "undefined") {
        try {
          if (isStepManuallyDone(i.stepId)) done = true;
          else if (i.doneKey && window.localStorage.getItem(i.doneKey) === "true") done = true;
        } catch {
          // ignore
        }
      }
      return {
        stepId: i.stepId,
        label: i.label,
        path: i.pathnames[0],
        done,
      };
    });
    return {
      doneCount: statuses.filter((s) => s.done).length,
      totalCount: total,
      stepStatuses: statuses,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressVersion, manualDone]);

  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  // Animated displayed values that count up/down toward the real values.
  const displayedDone = useCountUp(doneCount);
  const displayedPct = useCountUp(pct);
  const pulse = usePulseOnChange(doneCount);

  if (!instruction || dismissed) return null;

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(
        PATHWAY_BANNER_DISMISS_KEY + ":" + instruction.stepId,
        "true"
      );
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  const toggleExpanded = () => {
    const next = !expanded;
    setExpanded(next);
    try {
      window.localStorage.setItem(PATHWAY_BANNER_EXPANDED_KEY, String(next));
    } catch {
      // ignore
    }
  };

  const handleMarkDone = () => {
    const next = !manualDone;
    setStepManuallyDone(instruction.stepId, next);
    setManualDoneState(next);
    toast.success(
      next ? `"${instruction.label}" marked done` : `"${instruction.label}" marked not done`
    );
  };

  return (
    <div className="border-b border-primary/30 bg-primary/5">
      <div className="container max-w-7xl mx-auto px-4 py-3 flex items-start gap-3">
        <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
          <MapPin className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
            <span className="text-[10px] uppercase tracking-wide font-semibold text-primary">
              My Pathway · {instruction.label}
            </span>
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-primary/80 bg-primary/10 hover:bg-primary/20 transition-all px-1.5 py-0.5 rounded focus:outline-none focus:ring-2 focus:ring-primary/40 ${
                    pulse ? "scale-110 bg-primary/20 ring-2 ring-primary/40" : "scale-100"
                  }`}
                  aria-label={`${doneCount} of ${totalCount} pathway steps complete — view list`}
                >
                  <span
                    key={displayedDone}
                    className="inline-block tabular-nums animate-fade-in"
                  >
                    {displayedDone}
                  </span>
                  /{totalCount} done
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80 p-0">
                <div className="p-3 border-b">
                  <p className="text-sm font-semibold">My Pathway progress</p>
                  <p className="text-xs text-muted-foreground">
                    {doneCount} of {totalCount} steps complete · {pct}%
                  </p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-primary/10 overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <ul className="max-h-64 overflow-y-auto py-1">
                  {stepStatuses.map((s) => (
                    <li key={s.stepId}>
                      <Link
                        to={s.path}
                        className="flex items-start gap-2 px-3 py-1.5 text-xs hover:bg-muted/60 transition-colors"
                      >
                        {s.done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                        )}
                        <span className={s.done ? "text-foreground" : "text-muted-foreground"}>
                          {s.label}
                          <span className="block text-[10px] text-muted-foreground/80">
                            {s.done ? "Done · click to review" : `Open ${s.path}`}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="p-2 border-t">
                  <Button asChild size="sm" variant="outline" className="w-full">
                    <Link to="/pathway">
                      <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
                      Open My Pathway map
                    </Link>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            {manualDone && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-600">
                <CheckCircle2 className="h-3 w-3" /> Done
              </span>
            )}
            {!expanded && (
              <span className="text-xs text-muted-foreground truncate">
                — {instruction.steps.length} step{instruction.steps.length === 1 ? "" : "s"} to complete
              </span>
            )}
          </div>
          <div
            className="mt-1 mb-1.5 h-1 w-full max-w-xs rounded-full bg-primary/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="My Pathway completion"
            title={`${pct}% complete — click the chip above for details`}
          >
            <div
              className="h-full bg-primary transition-all duration-700 ease-out"
              style={{ width: `${displayedPct}%` }}
            />
          </div>
          {expanded && (
            <>
              <p className="text-xs font-medium text-muted-foreground mb-1">
                What to do on this page:
              </p>
              <ol className="list-decimal list-inside space-y-0.5 text-xs text-foreground/90">
                {instruction.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </>
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant={manualDone ? "outline" : "secondary"}
            onClick={handleMarkDone}
          >
            <Check className="h-4 w-4 mr-1.5" />
            {manualDone ? "Mark not done" : "Mark this step done"}
          </Button>
          <Button asChild size="sm" variant="default">
            <Link to="/pathway">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back to My Pathway
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={toggleExpanded}
            aria-label={expanded ? "Collapse pathway banner" : "Expand pathway banner"}
            title={expanded ? "Show short version" : "Show full steps"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleDismiss}
            aria-label="Hide pathway banner"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PathwayBanner;
