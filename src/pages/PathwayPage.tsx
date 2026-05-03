import { useEffect, useMemo, useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AddToolsDrawer } from "@/components/AddToolsDrawer";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { useHRLifecycleProgress } from "@/hooks/useHRLifecycleProgress";
import { useJourneyCompletion } from "@/hooks/useJourneyCompletion";
import { useProviderType } from "@/hooks/useProviderType";
import {
  Rocket,
  Users,
  TrendingUp,
  Heart,
  ClipboardList,
  CheckCircle2,
  Circle,
  ArrowRight,
  MapPin,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
} from "lucide-react";

type PhaseStep = {
  id: string;
  label: string;
  to: string;
  done: boolean;
  description?: string;
};

type Phase = {
  id: "start" | "operate" | "hire" | "sustain" | "exit";
  title: string;
  tagline: string;
  icon: typeof Rocket;
  accent: string;
  steps: PhaseStep[];
};

// Default landing for any HR step if no explicit resumeTo is set
// and as a final fallback when no progress data is available yet.
const HR_HUB_DEFAULT = "/hr-hub?tab=forms";

// Per-step HR Hub tab fallback, used when `resumeTo` is missing.
// Keeps the Continue CTA pointed at the most relevant tab for that lifecycle step.
const HR_HUB_FALLBACKS: Record<string, string> = {
  requirements: "/hr-hub?tab=forms",
  sourcing: "/hr-hub?tab=recruiting",
  screening: "/hr-hub?tab=recruiting",
  interviewing: "/hr-hub?tab=recruiting",
  background: "/hr-hub?tab=compliance",
  onboarding: "/hr-hub?tab=onboarding",
  performance: "/hr-hub?tab=performance",
  corrective: "/hr-hub?tab=performance",
  termination: "/hr-hub?tab=offboarding",
};

const HR_STEPS: { id: string; number: number; title: string; resumeTo?: string }[] = [
  { id: "requirements", number: 1, title: "Job Requirements", resumeTo: "/hr-hub?tab=forms" },
  { id: "sourcing", number: 2, title: "Sourcing & Posting" },
  { id: "screening", number: 3, title: "Application Screening" },
  { id: "interviewing", number: 4, title: "Interviewing" },
  { id: "background", number: 5, title: "Background Checks" },
  { id: "onboarding", number: 6, title: "Onboarding" },
  { id: "performance", number: 7, title: "Performance Management" },
  { id: "corrective", number: 8, title: "Corrective Action" },
  { id: "termination", number: 9, title: "Termination & Offboarding" },
];

// Resolve the best route for an HR step:
// 1. explicit resumeTo, 2. per-step HR hub tab, 3. global HR hub default.
const resolveHrStepRoute = (s: { id: string; resumeTo?: string }) =>
  s.resumeTo ?? HR_HUB_FALLBACKS[s.id] ?? HR_HUB_DEFAULT;

// Known top-level routes registered in src/App.tsx. We only validate the pathname,
// query strings (e.g. ?tab=forms) are stripped before lookup.
const KNOWN_ROUTES: ReadonlySet<string> = new Set([
  "/welcome",
  "/provider-types",
  "/teams",
  "/snapshot",
  "/start-agency",
  "/command-center",
  "/first-client-roadmap",
  "/ehr",
  "/evv",
  "/hr-hub",
  "/hr-lifecycle",
  "/compliance",
  "/billing",
  "/workspace",
  "/sustaining-agency",
  "/leadership",
  "/succession-planning",
]);

const PATHWAY_FALLBACK_ROUTE = "/hr-lifecycle";

const getPathname = (to: string) => {
  const [path] = to.split(/[?#]/);
  return path || "/";
};

const isKnownRoute = (to: string) => KNOWN_ROUTES.has(getPathname(to));

export default function PathwayPage() {
  const navigate = useNavigate();
  const [collapsedPhases, setCollapsedPhases] = useState<Record<string, boolean>>({});
  const togglePhase = useCallback((id: string) => {
    setCollapsedPhases((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);
  const { progress: hrProgress, completedCount: hrCompleted } = useHRLifecycleProgress();
  const { completionStatus } = useJourneyCompletion();
  const { providerType } = useProviderType();
  const [commandCenterVisited, setCommandCenterVisited] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("commandCenterVisited") === "true";
  });

  // Re-check the flag whenever this page becomes visible (e.g. after navigating back).
  useEffect(() => {
    const sync = () => {
      try {
        setCommandCenterVisited(window.localStorage.getItem("commandCenterVisited") === "true");
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Pull agency startup progress to drive Start + Sustain checks
  const { data: agencySteps = [] } = useQuery({
    queryKey: ["pathway-agency-startup-progress"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [] as { step_id: string; completed: boolean | null }[];
      const { data, error } = await supabase
        .from("agency_startup_progress")
        .select("step_id, completed")
        .eq("user_id", user.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  const agencyDoneCount = agencySteps.filter((s) => s.completed).length;
  const hasAgencyStep = (key: string) =>
    agencySteps.some((s) => s.step_id?.toLowerCase().includes(key) && s.completed);

  const { data: onboardingSteps = [] } = useQuery({
    queryKey: ["pathway-onboarding-progress"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [] as { step_id: string; completed: boolean | null; skipped: boolean | null }[];
      const { data, error } = await supabase
        .from("onboarding_progress")
        .select("step_id, completed, skipped")
        .eq("user_id", user.id);
      if (error) throw error;
      return data ?? [];
    },
  });

  const hasOnboardingStep = (key: string) =>
    onboardingSteps.some((s) => s.step_id?.toLowerCase().includes(key) && (s.completed || s.skipped));

  const hasStoredProviderType = () => {
    try {
      return Boolean(
        providerType ||
        window.localStorage.getItem("selected-provider-type") ||
        window.localStorage.getItem("fdc_selectedProvider")
      );
    } catch {
      return Boolean(providerType);
    }
  };

  // Track manual-done flags so the "Mark this step done" button (in PathwayBanner /
  // PathwayCoach) reflects on the map immediately.
  const [manualDoneVersion, setManualDoneVersion] = useState(0);
  useEffect(() => {
    const bump = () => setManualDoneVersion((v) => v + 1);
    window.addEventListener("pathway:manual-done-changed", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("pathway:manual-done-changed", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);
  const manualDone = useCallback((id: string) => {
    try {
      return window.localStorage.getItem("pathwayManualDone:" + id) === "true";
    } catch {
      return false;
    }
    // manualDoneVersion intentionally read via closure to refresh on bump
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manualDoneVersion]);

  // Solo vs Team work mode (consultants/coaches typically have no agency staff).
  // Persisted in localStorage so it survives refreshes; cleared via the prompt.
  const WORK_MODE_KEY = "pathway:workMode";
  const [workMode, setWorkMode] = useState<"solo" | "team" | null>(() => {
    if (typeof window === "undefined") return null;
    const v = window.localStorage.getItem(WORK_MODE_KEY);
    return v === "solo" || v === "team" ? v : null;
  });
  const setWorkModePersisted = useCallback((mode: "solo" | "team") => {
    setWorkMode(mode);
    try {
      window.localStorage.setItem(WORK_MODE_KEY, mode);
      if (mode === "solo") {
        window.localStorage.setItem("solo_operator", "true");
      } else {
        window.localStorage.removeItem("solo_operator");
      }
    } catch { /* ignore */ }
  }, []);
  const isConsultant = providerType === "consultant";
  // Consultants default to solo unless they explicitly switch to team mode.
  const isSolo = workMode === "solo" || (isConsultant && workMode !== "team");

  // Service delivery mode controls whether Operate phase auto-completes.
  // Consultants default to "advisory" (no service delivery); others default to "delivers".
  const SERVICE_MODE_KEY = "pathway:serviceMode";
  const [serviceMode, setServiceMode] = useState<"delivers" | "advisory" | null>(() => {
    if (typeof window === "undefined") return null;
    const v = window.localStorage.getItem(SERVICE_MODE_KEY);
    return v === "delivers" || v === "advisory" ? v : null;
  });
  const setServiceModePersisted = useCallback((mode: "delivers" | "advisory") => {
    setServiceMode(mode);
    try { window.localStorage.setItem(SERVICE_MODE_KEY, mode); } catch { /* ignore */ }
  }, []);
  const isAdvisoryOnly = serviceMode === "advisory" || (isConsultant && serviceMode !== "delivers");
  const showWorkModePrompt = false;


  const phases: Phase[] = useMemo(() => {
    const hireSteps: PhaseStep[] = HR_STEPS.map((s) => ({
      id: `hire-${s.id}`,
      label: `${s.number}. ${s.title}`,
      to: resolveHrStepRoute(s),
      done: isSolo || !!hrProgress.find((p) => p.step_id === s.id && p.completed) || manualDone(`hire-${s.id}`),
    }));

    return [
      {
        id: "start",
        title: "Start",
        tagline: "Set the agency up the right way.",
        icon: Rocket,
        accent: "text-emerald-500",
        steps: [
          { id: "start-provider-type", label: "Choose Your Provider Type", to: "/provider-types", done: hasAgencyStep("provider_type") || hasOnboardingStep("provider_type") || hasStoredProviderType() || manualDone("start-provider-type"), description: "Pick your service line (Group Home, Home Health, NMT, ADS, etc.) so the whole app personalizes to you." },
          { id: "start-startup", label: "Starting an Agency Roadmap", to: "/start-agency", done: agencyDoneCount > 0 || manualDone("start-startup"), description: "Learn the journey: legal entity, DODD certification, Medicaid, insurance, and first hire." },
          { id: "start-welcome", label: "Agency Setup Wizard", to: "/welcome", done: hasAgencyStep("welcome") || hasAgencyStep("setup") || manualDone("start-welcome"), description: "Enter your agency profile, locations, services, and billing info to make FocusOS yours." },
          { id: "start-snapshot", label: "FocusOS™ Snapshot", to: "/snapshot", done: completionStatus.snapshot || hasAgencyStep("snapshot") || manualDone("start-snapshot"), description: "Get a baseline Survival Index — see strengths, gaps, and your audit-readiness score." },
          { id: "start-invite-team", label: "Invite Your Team", to: "/teams", done: providerType === "consultant" || (typeof window !== "undefined" && window.localStorage.getItem("solo_operator") === "true") || manualDone("start-invite-team"), description: providerType === "consultant" ? "Solo consultant — no team needed. Mark complete or invite collaborators anytime." : "Bring staff into the workspace and assign roles (owner, QA lead, DSP, admin). Solo? Skip this step." },
          { id: "start-command", label: "Open Command Center", to: "/command-center", done: commandCenterVisited || manualDone("start-command"), description: "Your daily home base: shifts, alerts, compliance status, and quick actions." },
        ],
      },
      {
        id: "operate",
        title: "Operate",
        tagline: "Onboard your first client and prove you can deliver service.",
        icon: ClipboardList,
        accent: "text-amber-500",
        steps: [
          { id: "operate-first-client", label: "1. Onboard Your First Client", to: "/first-client-roadmap", done: isAdvisoryOnly || manualDone("operate-first-client"), description: "Walk through intake, eligibility, county board referral, and authorization to land your first paying client." },
          { id: "operate-care-plan", label: "2. Build Your First ISP / Care Plan", to: "/ehr", done: isAdvisoryOnly || manualDone("operate-care-plan"), description: "Create the Individual Service Plan in the EHR — goals, supports, signatures, and POC alignment." },
          { id: "operate-first-shift", label: "3. Log Your First Shift (EVV)", to: "/evv", done: isAdvisoryOnly || manualDone("operate-first-shift"), description: "Capture an EVV-compliant visit: clock in/out, service codes, and required documentation." },
          { id: "operate-first-claim", label: "4. Submit Your First Claim", to: "/billing", done: isAdvisoryOnly || manualDone("operate-first-claim"), description: "Generate and submit a clean Medicaid/waiver claim — confirm payment hits your account." },
        ],
      },
      {
        id: "hire",
        title: "Hire",
        tagline: "Run the full HR Lifecycle, step by step.",
        icon: Users,
        accent: "text-sky-500",
        steps: hireSteps,
      },
      {
        id: "sustain",
        title: "Sustain",
        tagline: "Day-to-day operations, compliance, and growth.",
        icon: TrendingUp,
        accent: "text-violet-500",
        steps: [
          { id: "sustain-compliance", label: "Compliance Hub", to: "/compliance", done: manualDone("sustain-compliance") },
          { id: "sustain-billing", label: "Finance & Billing", to: "/billing", done: manualDone("sustain-billing") },
          { id: "sustain-workspace", label: "Daily Workspace", to: "/workspace", done: manualDone("sustain-workspace") },
          { id: "sustain-growth", label: "Growth Playbook", to: "/sustaining-agency", done: manualDone("sustain-growth") },
          { id: "sustain-leadership", label: "Leadership Tools", to: "/leadership", done: manualDone("sustain-leadership") },
        ],
      },
      {
        id: "exit",
        title: "Exit",
        tagline: "Plan succession, transfers, and graceful close-out.",
        icon: Heart,
        accent: "text-rose-500",
        steps: [
          { id: "exit-succession", label: "Succession Planning", to: "/succession-planning", done: manualDone("exit-succession") },
        ],
      },
    ];
  }, [hrProgress, agencySteps, agencyDoneCount, onboardingSteps, providerType, completionStatus.snapshot, commandCenterVisited, manualDone, isSolo, isAdvisoryOnly]);

  const totalSteps = phases.reduce((sum, p) => sum + p.steps.length, 0);
  const totalDone = phases.reduce((sum, p) => sum + p.steps.filter((s) => s.done).length, 0);
  const overallPct = totalSteps > 0 ? Math.round((totalDone / totalSteps) * 100) : 0;

  // Flat list of incomplete steps in pathway order (used for resume + Next 3).
  const incompleteSteps = useMemo(
    () =>
      phases.flatMap((phase) => phase.steps.map((step) => ({ phase, step })))
        .filter((x) => !x.step.done),
    [phases],
  );

  // Find the next incomplete step across the whole pathway.
  // Prefer a previously-saved resume step (from localStorage) if it's still incomplete,
  // so a refresh doesn't jump the user forward when progress is computed async.
  const RESUME_KEY = "pathway:lastResumeStepId";
  const resumeStep = useMemo(() => {
    if (incompleteSteps.length === 0) return null;
    let savedId: string | null = null;
    try {
      savedId = typeof window !== "undefined" ? window.localStorage.getItem(RESUME_KEY) : null;
    } catch {
      savedId = null;
    }
    const saved = savedId ? incompleteSteps.find((x) => x.step.id === savedId) : undefined;
    return saved ?? incompleteSteps[0];
  }, [incompleteSteps]);

  // The "next 3" set: resume step + the next two incomplete steps after it (deduped).
  const nextSteps = useMemo(() => {
    if (!resumeStep) return [];
    const startIdx = incompleteSteps.findIndex((x) => x.step.id === resumeStep.step.id);
    const slice = startIdx >= 0 ? incompleteSteps.slice(startIdx, startIdx + 3) : incompleteSteps.slice(0, 3);
    return slice;
  }, [incompleteSteps, resumeStep]);

  // Current phase index (1-based) for the headline.
  const currentPhaseIdx = useMemo(() => {
    if (!resumeStep) return phases.length;
    return phases.findIndex((p) => p.id === resumeStep.phase.id) + 1;
  }, [phases, resumeStep]);

  // Default-collapse every phase that isn't the current one. Run once when the
  // current phase is identified; user toggles persist after that.
  const [didInitCollapse, setDidInitCollapse] = useState(false);
  useEffect(() => {
    if (didInitCollapse || !resumeStep) return;
    const next: Record<string, boolean> = {};
    for (const p of phases) {
      if (p.id !== resumeStep.phase.id) next[p.id] = true;
    }
    setCollapsedPhases(next);
    setDidInitCollapse(true);
  }, [didInitCollapse, resumeStep, phases]);

  // Persist whenever the resume step changes so refresh restores the same target.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (resumeStep) {
        window.localStorage.setItem(RESUME_KEY, resumeStep.step.id);
      } else {
        window.localStorage.removeItem(RESUME_KEY);
      }
    } catch {
      // ignore storage errors (private mode, quota)
    }
  }, [resumeStep]);

  // Dev-only: log a validation summary of every pathway step's route and
  // warn loudly if any point at routes not registered in App.tsx.
  useEffect(() => {
    if (import.meta.env.PROD) return;

    const rows = phases.flatMap((phase) =>
      phase.steps.map((step) => {
        const ok = isKnownRoute(step.to);
        return {
          phase: phase.title,
          step: step.label,
          to: step.to,
          status: ok ? "✅ pass" : "❌ fail → fallback",
        };
      }),
    );
    const broken = rows.filter((r) => r.status.startsWith("❌"));

    /* eslint-disable no-console */
    console.groupCollapsed(
      `[PathwayPage] Route validation — ${rows.length - broken.length}/${rows.length} passed`,
    );
    console.table(rows);
    if (broken.length > 0) {
      console.warn(
        `${broken.length} step(s) point at unknown routes. ` +
          `Clicks will fall back to ${PATHWAY_FALLBACK_ROUTE}.`,
        broken,
      );
    }
    console.groupEnd();
    /* eslint-enable no-console */
  }, [phases]);

  // Guarded navigation: if a step's `to` doesn't match any registered route,
  // intercept the click and route the user to the safe HR Lifecycle fallback
  // instead of letting React Router land on the catch-all 404.
  const handleGuardedNav = useCallback(
    (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      // Allow modifier-clicks / middle-click to behave normally (new tab etc.)
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      if (!isKnownRoute(to)) {
        e.preventDefault();
        if (!import.meta.env.PROD) {
          // eslint-disable-next-line no-console
          console.warn(
            `[PathwayPage] Blocked navigation to unknown route "${to}". ` +
              `Falling back to ${PATHWAY_FALLBACK_ROUTE}.`,
          );
        }
        navigate(PATHWAY_FALLBACK_ROUTE);
      }
    },
    [navigate],
  );

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-6xl">
      <PageHeader
        title="Start Here: Your Pathway to Success"
        subtitle="Your step-by-step roadmap through the entire agency lifecycle — from launch and hiring to ongoing operations and succession. Pick up wherever you left off."
        icon={MapPin}
        phase="neutral"
      />

      {/* Solo vs Team prompt — only for consultants who haven't chosen yet */}
      {showWorkModePrompt && (
        <Card variant="feature">
          <CardContent className="pt-6 space-y-3">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-widest text-primary font-semibold">Quick question</div>
              <div className="text-lg font-bold">Are you working solo or with a team?</div>
              <p className="text-sm text-muted-foreground">
                You're set up as a <span className="font-medium text-foreground">Consultant/Coach</span>. If you work alone, we'll auto-complete the
                Operate and Hire phases (those are for agencies delivering direct services). You can change this later.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setWorkModePersisted("solo")} className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Solo / Independent
              </Button>
              <Button variant="outline" onClick={() => setWorkModePersisted("team")} className="gap-2">
                <Users className="h-4 w-4" />
                I have a team
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {(isSolo || isAdvisoryOnly) && !showWorkModePrompt && (
        <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
          {isSolo && (
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Solo mode — Hire phase auto-completed.
              <button onClick={() => setWorkModePersisted("team")} className="underline hover:text-foreground">
                Switch to team
              </button>
            </span>
          )}
          {isAdvisoryOnly ? (
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Advisory-only — Operate phase auto-completed.
              <button onClick={() => setServiceModePersisted("delivers")} className="underline hover:text-foreground">
                I deliver services
              </button>
            </span>
          ) : isConsultant && (
            <span className="flex items-center gap-1.5">
              Delivering services?{" "}
              <button onClick={() => setServiceModePersisted("advisory")} className="underline hover:text-foreground">
                Switch to advisory-only
              </button>
            </span>
          )}
        </div>
      )}

      {/* Browse more tools — progressive disclosure */}
      <Card variant="dashed">
        <CardContent className="py-4 flex flex-wrap items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-primary to-primary/60 p-2 flex-shrink-0">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-semibold text-foreground">Need more tools?</p>
            <p className="text-xs text-muted-foreground">
              We're showing you the essentials. Add HR, scheduling, audit prep, billing extras, and more as you grow.
            </p>
          </div>
          <AddToolsDrawer
            trigger={
              <Button size="sm" variant="outline" className="gap-2 flex-shrink-0">
                <Plus className="h-4 w-4" />
                Browse 40+ tools
              </Button>
            }
          />
        </CardContent>
      </Card>

      {/* Resume card */}
      <Card variant="feature">
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                Where you are
              </div>
              <div className="text-2xl font-bold">
                {resumeStep
                  ? `Phase ${currentPhaseIdx} of ${phases.length}: ${resumeStep.phase.title}`
                  : "All phases complete"}
              </div>
              <div className="text-xs text-muted-foreground">
                {totalDone}/{totalSteps} total steps · take them one at a time
              </div>
            </div>
            <Badge variant="outline" className="text-base px-3 py-1">
              {overallPct}%
            </Badge>
          </div>
          <Progress value={overallPct} />

          {resumeStep ? (
            <div className="space-y-3 pt-2">
              {/* Distinct, full-width on mobile, prominent resume CTA */}
              <Link
                to={resumeStep.step.to || HR_HUB_DEFAULT}
                onClick={(e) => {
                  // Mirror the per-step click behavior: tell PathwayCoach which
                  // step is now active so the floating helper appears on the
                  // destination page.
                  try {
                    window.localStorage.setItem("pathwayActiveStep", resumeStep.step.id);
                    window.sessionStorage.removeItem(
                      "pathwayCoachDismissed:" + resumeStep.step.id
                    );
                  } catch {
                    // ignore
                  }
                  handleGuardedNav(resumeStep.step.to || HR_HUB_DEFAULT)(e);
                }}
                className={cn(
                  "group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
                  "rounded-xl border-2 border-primary/60 bg-primary/10 hover:bg-primary/15",
                  "px-4 py-4 sm:px-5 sm:py-4 transition-all",
                  "shadow-sm hover:shadow-md ring-1 ring-primary/20 hover:ring-primary/40",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                )}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="shrink-0 rounded-lg bg-primary text-primary-foreground p-2">
                    <PlayCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] uppercase tracking-widest font-semibold text-primary">
                      Resume next resource
                    </div>
                    <div className="text-base font-semibold text-foreground leading-snug truncate">
                      {resumeStep.step.label}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      in {resumeStep.phase.title}
                    </div>
                  </div>
                </div>
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:w-auto pointer-events-none shrink-0"
                >
                  <span>
                    Continue
                    <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Button>
              </Link>

              {resumeStep.step.id === "hire-requirements" && (
                <p className="text-xs text-muted-foreground italic border-l-2 border-primary/40 pl-3">
                  Routing you to <span className="font-medium text-foreground">HR Forms & Templates</span> first —
                  job descriptions are the foundation for posting, screening, and onboarding, so it's the right
                  starting point before the Hub checklist.
                </p>
              )}

              {nextSteps.length > 1 && (
                <div className="pt-1">
                  <div className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-2">
                    Do these next
                  </div>
                  <ol className="space-y-1.5">
                    {nextSteps.map((x, i) => (
                      <li key={x.step.id}>
                        <Link
                          to={x.step.to || HR_HUB_DEFAULT}
                          onClick={(e) => {
                            try {
                              window.localStorage.setItem("pathwayActiveStep", x.step.id);
                              window.sessionStorage.removeItem(
                                "pathwayCoachDismissed:" + x.step.id,
                              );
                            } catch {
                              // ignore
                            }
                            handleGuardedNav(x.step.to || HR_HUB_DEFAULT)(e);
                          }}
                          className="group flex items-center gap-3 rounded-md border border-border bg-card hover:bg-accent/40 hover:border-primary/40 px-3 py-2 transition-colors"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                            {i + 1}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-medium text-foreground truncate">
                              {x.step.label}
                            </span>
                            <span className="block text-[11px] text-muted-foreground">
                              {x.phase.title}
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    The full map is below — phases are collapsed so you can focus on what's next.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium pt-2">
              <CheckCircle2 className="h-4 w-4" />
              You've completed every step in your pathway. 🎉
            </div>
          )}
        </CardContent>
      </Card>

      {/* Phase cards */}
      <div className="space-y-4">
        {phases.map((phase, idx) => {
          const PhaseIcon = phase.icon;
          const doneCount = phase.steps.filter((s) => s.done).length;
          const phasePct = phase.steps.length > 0
            ? Math.round((doneCount / phase.steps.length) * 100)
            : 0;

          return (
            <Card key={phase.id} className="overflow-hidden">
              <Collapsible
                open={!collapsedPhases[phase.id]}
                onOpenChange={() => togglePhase(phase.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className={cn("p-2 rounded-lg bg-muted", phase.accent)}>
                        <PhaseIcon className="h-6 w-6" />
                      </div>
                      <div>
                        <CardTitle className="text-xl flex items-center gap-2">
                          <span className="text-muted-foreground text-sm font-mono">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          {phase.title}
                        </CardTitle>
                        <CardDescription>{phase.tagline}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono">
                        {doneCount}/{phase.steps.length}
                      </Badge>
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          aria-label={collapsedPhases[phase.id] ? `Expand ${phase.title}` : `Collapse ${phase.title}`}
                        >
                          {collapsedPhases[phase.id] ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronUp className="h-4 w-4" />
                          )}
                        </Button>
                      </CollapsibleTrigger>
                    </div>
                  </div>
                  <Progress value={phasePct} className="mt-3 h-1.5" />
                </CardHeader>
                <CollapsibleContent>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {phase.steps.map((step, stepIndex) => (
                        <Link
                          key={step.id}
                          to={step.to}
                          onClick={(e) => {
                            // Tell the floating PathwayCoach which step the user
                            // is now working on so it can show contextual help
                            // and a one-click way back.
                            try {
                              window.localStorage.setItem("pathwayActiveStep", step.id);
                              // Reset any previous "hide" choice for this step.
                              window.sessionStorage.removeItem(
                                "pathwayCoachDismissed:" + step.id
                              );
                            } catch {
                              // ignore (private browsing / quota)
                            }
                            if (step.id === "start-command") {
                              try {
                                window.localStorage.setItem("commandCenterVisited", "true");
                              } catch {
                                // ignore
                              }
                              setCommandCenterVisited(true);
                            }
                            handleGuardedNav(step.to)(e);
                          }}
                          className={cn(
                            "flex items-start justify-between gap-3 p-3 rounded-md border transition-colors group",
                            step.done
                              ? "bg-emerald-500/5 border-emerald-500/30 hover:bg-emerald-500/10"
                              : "bg-card border-border hover:bg-accent/40 hover:border-primary/40"
                          )}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className={cn(
                                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                                step.done
                                  ? "bg-emerald-500/15 text-emerald-700"
                                  : "bg-primary/10 text-primary"
                              )}
                            >
                              {step.done ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                stepIndex + 1
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div
                                className={cn(
                                  "text-sm font-medium",
                                  step.done && "text-muted-foreground"
                                )}
                              >
                                {step.label}
                              </div>
                              {step.description && (
                                <div className="text-xs text-muted-foreground mt-0.5 leading-snug">
                                  {step.description}
                                </div>
                              )}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center pt-2">
        Lost? Bookmark this page — it's your map back to wherever you were in the journey.
      </p>
    </div>
  );
}
