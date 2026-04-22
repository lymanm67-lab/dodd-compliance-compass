import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Check, CheckCircle2, X, MapPin } from "lucide-react";
import { toast } from "sonner";
import {
  PATHWAY_INSTRUCTIONS,
  PATHWAY_ACTIVE_KEY as ACTIVE_KEY,
  PATHWAY_DISMISS_KEY_PREFIX as DISMISS_KEY_PREFIX,
  isStepManuallyDone,
  setStepManuallyDone,
} from "@/lib/pathwayInstructions";

/**
 * PathwayCoach
 *
 * A small floating helper that appears on destination pages a user opens from
 * the My Pathway map. It tells them exactly what to do on the page they just
 * landed on and gives a one-click path back to /pathway.
 *
 * Activation: PathwayPage writes `pathwayActiveStep` (a step id) to localStorage
 * when a user clicks a step. This widget reads that key, matches the current
 * route, and renders contextual instructions.
 *
 * For users who DIDN'T arrive from /pathway, see PathwayBanner — a permanent
 * inline banner shown at the top of the same destination pages.
 */
const INSTRUCTIONS = PATHWAY_INSTRUCTIONS;

export function PathwayCoach() {
  const location = useLocation();
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [manualDone, setManualDoneState] = useState(false);

  // Re-read the active step on route changes (and on focus, in case another tab set it).
  useEffect(() => {
    const sync = () => {
      try {
        setActiveStepId(window.localStorage.getItem(ACTIVE_KEY));
      } catch {
        setActiveStepId(null);
      }
    };
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [location.pathname]);

  // Reset the per-step dismiss flag + sync manual-done when the active step changes.
  useEffect(() => {
    if (!activeStepId) {
      setDismissed(false);
      setManualDoneState(false);
      return;
    }
    try {
      setDismissed(
        window.sessionStorage.getItem(DISMISS_KEY_PREFIX + activeStepId) === "true"
      );
      setManualDoneState(isStepManuallyDone(activeStepId));
    } catch {
      setDismissed(false);
    }
  }, [activeStepId]);

  const instruction = useMemo(() => {
    if (!activeStepId) return null;
    const match = INSTRUCTIONS.find((i) => i.stepId === activeStepId);
    if (!match) return null;
    if (!match.pathnames.includes(location.pathname)) return null;
    return match;
  }, [activeStepId, location.pathname]);

  // Hide on the pathway page itself.
  if (location.pathname === "/pathway") return null;
  if (!instruction || dismissed) return null;

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(
        DISMISS_KEY_PREFIX + instruction.stepId,
        "true"
      );
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  const handleClear = () => {
    try {
      window.localStorage.removeItem(ACTIVE_KEY);
    } catch {
      // ignore
    }
    setActiveStepId(null);
  };

  const handleMarkDone = () => {
    if (!instruction) return;
    const next = !manualDone;
    setStepManuallyDone(instruction.stepId, next);
    setManualDoneState(next);
    toast.success(
      next ? `"${instruction.label}" marked done` : `"${instruction.label}" marked not done`
    );
  };

  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 w-[min(360px,calc(100vw-2rem))] animate-in fade-in slide-in-from-bottom-4 duration-300">
      <Card className="border-primary/40 shadow-xl bg-card/95 backdrop-blur">
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <Badge variant="secondary" className="mb-1 text-[10px] uppercase tracking-wide">
                  My Pathway · Current Step
                </Badge>
                <p className="text-sm font-semibold text-foreground truncate">
                  {instruction.label}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={handleDismiss}
              aria-label="Hide pathway coach"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-xs font-medium text-muted-foreground mb-2">
            What to do on this page:
          </p>
          <ol className="list-decimal list-inside space-y-1 text-xs text-foreground/90 mb-4">
            {instruction.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>

          {(instruction.doneKey || manualDone) && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 mb-3">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>This step is marked done on My Pathway.</span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Button
              size="sm"
              variant={manualDone ? "outline" : "secondary"}
              onClick={handleMarkDone}
              className="w-full"
            >
              <Check className="h-4 w-4 mr-1.5" />
              {manualDone ? "Mark not done" : "Mark this step done"}
            </Button>
            <div className="flex items-center gap-2">
              <Button asChild size="sm" className="flex-1" onClick={handleClear}>
                <Link to="/pathway">
                  <ArrowLeft className="h-4 w-4 mr-1.5" />
                  Back to My Pathway
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDismiss}
                className="shrink-0"
              >
                Hide
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default PathwayCoach;
