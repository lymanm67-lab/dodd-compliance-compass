import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, X, MapPin } from "lucide-react";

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
 */

type Instruction = {
  /** Step id used in PathwayPage */
  stepId: string;
  /** Human label for the step */
  label: string;
  /** Pathnames where this coach should show */
  pathnames: string[];
  /** What to do on this page, in order */
  steps: string[];
  /** Optional localStorage key set when the user marks this step done */
  doneKey?: string;
};

const INSTRUCTIONS: Instruction[] = [
  {
    stepId: "start-welcome",
    label: "Agency Setup Wizard",
    pathnames: ["/welcome"],
    steps: [
      "Fill in agency name, provider type, and state.",
      "Pick the services you offer (Adult Day, HPC, etc.).",
      "Click Save / Finish at the bottom — that marks this step complete.",
    ],
  },
  {
    stepId: "start-snapshot",
    label: "FocusOS Snapshot",
    pathnames: ["/snapshot"],
    steps: [
      "Answer all snapshot questions across each domain.",
      "Click Submit at the end of the assessment.",
      "Review your results — the step auto-completes once a result is saved.",
    ],
  },
  {
    stepId: "start-startup",
    label: "Starting an Agency Roadmap",
    pathnames: ["/start-agency"],
    steps: [
      "Pick the module that matches where you are (Formation, Licensing, etc.).",
      "Mark each step done as you complete it.",
      "Completing at least one step ticks this off on My Pathway.",
    ],
  },
  {
    stepId: "start-command",
    label: "Open Command Center",
    pathnames: ["/", "/command-center"],
    steps: [
      "Review the Overview tab — Survival Index, cash, alerts.",
      "Open Operations: today's shifts, EVV exceptions, tasks.",
      "Open Compliance: clear any red/yellow Audit Readiness items.",
      "Visiting this page already marked the step done — head back when ready.",
    ],
    doneKey: "commandCenterVisited",
  },
  // Hire phase — all routes funnel through /hr-hub or /hr-lifecycle
  {
    stepId: "hire-requirements",
    label: "Job Requirements",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Open the Forms tab and pick the role you're hiring for.",
      "Fill in required qualifications, hours, and pay range.",
      "Save the requirements doc — the step marks complete in HR Lifecycle.",
    ],
  },
  {
    stepId: "hire-sourcing",
    label: "Sourcing & Posting",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Use the Recruiting tab to draft and post the job.",
      "Track applicants as they come in.",
      "Mark this lifecycle step done once the post is live.",
    ],
  },
  {
    stepId: "hire-screening",
    label: "Application Screening",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Review applicants in the Recruiting tab.",
      "Disposition each candidate (advance / reject).",
      "Mark this step done in HR Lifecycle when triage is complete.",
    ],
  },
  {
    stepId: "hire-interviewing",
    label: "Interviewing",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Schedule interviews from the Recruiting tab.",
      "Log notes/scores against each candidate.",
      "Mark the interviewing step complete in HR Lifecycle.",
    ],
  },
  {
    stepId: "hire-background",
    label: "Background Checks",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Open the Compliance tab and start a BCI/FBI check.",
      "Upload results to the candidate's file.",
      "Mark this step done once the check clears.",
    ],
  },
  {
    stepId: "hire-onboarding",
    label: "Onboarding",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Use the Onboarding tab to send the new-hire packet.",
      "Verify I-9, W-4, training acknowledgements.",
      "Mark complete once the employee is active.",
    ],
  },
  {
    stepId: "hire-performance",
    label: "Performance Management",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Open Performance and create a review for the employee.",
      "Log goals, scores, and feedback.",
      "Mark this step done in HR Lifecycle when the review is filed.",
    ],
  },
  {
    stepId: "hire-corrective",
    label: "Corrective Action",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Use Performance → Corrective Action to draft a written notice.",
      "Have the employee acknowledge and store the signed copy.",
      "Mark complete in HR Lifecycle.",
    ],
  },
  {
    stepId: "hire-termination",
    label: "Termination & Offboarding",
    pathnames: ["/hr-hub", "/hr-lifecycle"],
    steps: [
      "Use the Offboarding tab to start the separation checklist.",
      "Collect equipment, revoke access, file final paperwork.",
      "Mark this step done in HR Lifecycle when offboarding is complete.",
    ],
  },
];

const ACTIVE_KEY = "pathwayActiveStep";
const DISMISS_KEY_PREFIX = "pathwayCoachDismissed:";

export function PathwayCoach() {
  const location = useLocation();
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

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

  // Reset the per-step dismiss flag when the active step changes.
  useEffect(() => {
    if (!activeStepId) {
      setDismissed(false);
      return;
    }
    try {
      setDismissed(
        window.sessionStorage.getItem(DISMISS_KEY_PREFIX + activeStepId) === "true"
      );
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

          {instruction.doneKey && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 mb-3">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>This step is now marked done on My Pathway.</span>
            </div>
          )}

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
      </Card>
    </div>
  );
}

export default PathwayCoach;
