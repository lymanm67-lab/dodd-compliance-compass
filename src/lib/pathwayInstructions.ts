/**
 * Shared pathway instructions used by both:
 *  - PathwayCoach (floating helper that appears after clicking a step on /pathway)
 *  - PathwayBanner (permanent inline banner at the top of every destination page)
 *
 * Keeping these in one place means we only have to edit step copy once.
 */

export type PathwayInstruction = {
  /** Step id used in PathwayPage */
  stepId: string;
  /** Human label for the step */
  label: string;
  /** Pathnames where this instruction set applies */
  pathnames: string[];
  /** What to do on this page, in order */
  steps: string[];
  /** Optional localStorage key set when the user marks this step done */
  doneKey?: string;
};

export const PATHWAY_INSTRUCTIONS: PathwayInstruction[] = [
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
      "Scroll down to the dashboard tabs and review Overview — Survival Index, cash, alerts.",
      "Switch to the Operations tab: today's shifts, EVV exceptions, tasks.",
      "Switch to the Compliance tab: clear any red/yellow Audit Readiness items.",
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

export const PATHWAY_ACTIVE_KEY = "pathwayActiveStep";
export const PATHWAY_DISMISS_KEY_PREFIX = "pathwayCoachDismissed:";
export const PATHWAY_BANNER_DISMISS_KEY = "pathwayBannerDismissed";
export const PATHWAY_MANUAL_DONE_PREFIX = "pathwayManualDone:";

/** Find the first instruction matching a given pathname. */
export function findInstructionForPath(
  pathname: string
): PathwayInstruction | undefined {
  return PATHWAY_INSTRUCTIONS.find((i) => i.pathnames.includes(pathname));
}

/** Find a specific instruction by step id. */
export function findInstructionById(
  stepId: string
): PathwayInstruction | undefined {
  return PATHWAY_INSTRUCTIONS.find((i) => i.stepId === stepId);
}

/** Check if a step has been manually marked done by the user. */
export function isStepManuallyDone(stepId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PATHWAY_MANUAL_DONE_PREFIX + stepId) === "true";
  } catch {
    return false;
  }
}

/** Mark a step as manually done (or undo). Dispatches an event for same-tab listeners. */
export function setStepManuallyDone(stepId: string, done: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (done) {
      window.localStorage.setItem(PATHWAY_MANUAL_DONE_PREFIX + stepId, "true");
    } else {
      window.localStorage.removeItem(PATHWAY_MANUAL_DONE_PREFIX + stepId);
    }
    window.dispatchEvent(
      new CustomEvent("pathway:manual-done-changed", { detail: { stepId, done } })
    );
  } catch {
    // ignore
  }
}
