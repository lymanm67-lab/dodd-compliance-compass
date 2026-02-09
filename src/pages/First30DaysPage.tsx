import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronDown, ChevronUp, CheckCircle2, Circle, Rocket, 
  Settings, Zap, TrendingUp, Volume2, VolumeX, PartyPopper,
  Calendar, Target, Lightbulb, ExternalLink, ArrowLeft, ArrowRight,
  Star, Trophy, Users
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useProviderType } from "@/hooks/useProviderType";
import { useDemo } from "@/contexts/DemoContext";
import { useUserAchievements, ACHIEVEMENT_DEFINITIONS } from "@/hooks/useUserAchievements";
import { useUserPoints } from "@/hooks/useUserPoints";
import { PROVIDER_TYPE_CONFIG, type ProviderTypeId } from "@/constants/providerTypes";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { ReminderOptInCard } from "@/components/first30days/ReminderOptInCard";
import { toast } from "sonner";
import confetti from "canvas-confetti";

// ─── TTS Button ─────────────────────────────────────────────
function TTSButton({ text, label }: { text: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) { stopSpeaking(); setPlaying(false); }
    else { speakText(text); setPlaying(true); }
  };
  return (
    <Button variant="ghost" size="sm" onClick={handleToggle} className="h-7 text-xs gap-1 shrink-0">
      {playing ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {label}
    </Button>
  );
}

// ─── Types ──────────────────────────────────────────────────
interface TaskItem {
  id: string;
  label: string;
  detail: string;
  link?: string;
  linkLabel?: string;
}

interface PhaseData {
  id: string;
  title: string;
  days: string;
  icon: React.ReactNode;
  color: string;
  badge: string;
  points: number;
  achievementId: keyof typeof ACHIEVEMENT_DEFINITIONS;
  tasks: TaskItem[];
}

// ─── Provider-Specific Examples ─────────────────────────────
function getProviderExamples(providerType: ProviderTypeId | null): Record<string, Record<string, string>> {
  const pt = providerType ?? "group-home";
  const examples: Record<string, Record<string, Record<string, string>>> = {
    "group-home": {
      foundation: {
        setup: "Configure your Group Home with bed count, staffing ratios, and DODD certification details.",
        snapshot: "Run the FocusOS Snapshot to assess your residential compliance across fire safety, medication administration, and ISP documentation.",
      },
      operations: {
        evv: "Set up EVV for daily residential support shifts — clock-in for morning personal care, day program transport, and evening routines.",
        billing: "Submit your first Homemaker Personal Care (HPC) or Residential billing claim to your MCO.",
        staffing: "Use Salary Benchmarks to compare your DSP wages against Ohio Group Home averages ($14-$18/hr).",
      },
      golive: {
        realdata: "Enter your first real resident roster with ISP goals, medications, and guardian contacts.",
        staff: "Onboard your first DSP team with required trainings: First Aid, CPR, Medication Administration, and Rights & Dignity.",
      },
      optimize: {
        demo: "Run a mock state survey using the Mock Audit tool — test your incident reporting and MUI documentation.",
        review: "Review your billing dashboard for denied claims and use Denial Prevention Alerts to fix common Group Home billing errors.",
      },
    },
    "icf": {
      foundation: {
        setup: "Configure your ICF with licensed bed capacity, active certification number, and CMS survey cycle dates.",
        snapshot: "Assess your ICF compliance across all 8 Conditions of Participation — from governance to client protections.",
      },
      operations: {
        evv: "Set up visit tracking for nursing, therapy, and active treatment sessions across your facility.",
        billing: "Submit your first per-diem ICF billing claim through your fiscal intermediary.",
        staffing: "Benchmark your QIDP, nursing, and DSP wages — ICFs typically require higher credentials ($16-$22/hr for DSPs).",
      },
      golive: {
        realdata: "Enter your census with active treatment plans, interdisciplinary team notes, and quarterly review schedules.",
        staff: "Onboard clinical staff with ICF-specific trainings: Active Treatment, Behavior Support Plans, and CMS Conditions of Participation.",
      },
      optimize: {
        demo: "Simulate a CMS recertification survey — test your active treatment documentation and condition compliance.",
        review: "Analyze your per-diem revenue vs. actual costs to ensure your ICF margin stays sustainable.",
      },
    },
    "home-health": {
      foundation: {
        setup: "Configure your Home Health agency with ODH license number, service area counties, and payer contracts.",
        snapshot: "Assess your compliance across ODH licensure requirements, OASIS documentation, and aide supervision protocols.",
      },
      operations: {
        evv: "Set up EVV for skilled nursing visits, therapy sessions, and home health aide shifts — Ohio requires GPS verification.",
        billing: "Submit your first Home Health claim with proper OASIS assessment and plan of care authorization.",
        staffing: "Compare your RN, LPN, and HHA wages against regional Home Health benchmarks ($18-$35/hr depending on credential).",
      },
      golive: {
        realdata: "Enter your active patient census with physician orders, care plans, and visit frequency schedules.",
        staff: "Onboard nurses and aides with Home Health-specific training: infection control, OASIS scoring, and patient rights.",
      },
      optimize: {
        demo: "Run a mock ODH survey focused on aide supervision logs, patient complaint resolution, and emergency protocols.",
        review: "Review your payer mix and visit utilization rates to optimize scheduling and reduce no-show losses.",
      },
    },
  };

  // Default fallback for provider types without specific examples
  const defaultExamples: Record<string, Record<string, string>> = {
    foundation: {
      setup: `Configure your ${PROVIDER_TYPE_CONFIG[pt]?.shortLabel ?? "agency"} profile with licensing details and service area.`,
      snapshot: "Run the FocusOS Snapshot to get a baseline compliance score across all five domains.",
    },
    operations: {
      evv: "Set up Electronic Visit Verification for your service delivery shifts and visits.",
      billing: "Submit your first billing claim to your payer using the Billing module.",
      staffing: "Use Salary Benchmarks to compare your staff wages against Ohio provider averages.",
    },
    golive: {
      realdata: "Enter your real client roster with service plans, contacts, and authorization details.",
      staff: "Onboard your first staff members with all required trainings and certifications.",
    },
    optimize: {
      demo: "Run a mock audit to test your documentation completeness and identify gaps.",
      review: "Review your billing dashboard and compliance metrics for optimization opportunities.",
    },
  };

  return examples[pt] ?? defaultExamples;
}

// ─── Phase Data Builder ─────────────────────────────────────
function buildPhases(providerType: ProviderTypeId | null): PhaseData[] {
  const ex = getProviderExamples(providerType);
  const f = ex.foundation ?? {};
  const o = ex.operations ?? {};
  const g = ex.golive ?? {};
  const opt = ex.optimize ?? {};

  return [
    {
      id: "foundation",
      title: "Foundation",
      days: "Days 1–2",
      icon: <Settings className="h-5 w-5" />,
      color: "text-blue-500",
      badge: "Setup",
      points: 150,
      achievementId: "roadmap_foundation" as keyof typeof ACHIEVEMENT_DEFINITIONS,
      tasks: [
        { id: "f1", label: "Complete Agency Setup Wizard", detail: f.setup ?? "", link: "/welcome", linkLabel: "Agency Setup" },
        { id: "f2", label: "Take the Provider Type Quiz", detail: "Confirm your provider category and unlock personalized content across the platform.", link: "/provider-types", linkLabel: "Provider Types" },
        { id: "f3", label: "Run the FocusOS Snapshot", detail: f.snapshot ?? "", link: "/snapshot", linkLabel: "FocusOS Snapshot" },
        { id: "f4", label: "Enable Demo Mode & explore the dashboard", detail: "Toggle Demo Mode ON to see sample data across EVV, billing, staffing, and compliance modules without affecting real records.", link: "/command-center", linkLabel: "Command Center" },
      ],
    },
    {
      id: "operations",
      title: "Core Operations",
      days: "Days 3–5",
      icon: <Zap className="h-5 w-5" />,
      color: "text-amber-500",
      badge: "Build",
      points: 250,
      achievementId: "roadmap_operations" as keyof typeof ACHIEVEMENT_DEFINITIONS,
      tasks: [
        { id: "o1", label: "Set up EVV tracking", detail: o.evv ?? "", link: "/evv", linkLabel: "EVV System" },
        { id: "o2", label: "Configure billing & submit first claim", detail: o.billing ?? "", link: "/billing", linkLabel: "Billing" },
        { id: "o3", label: "Run Salary Benchmarks for your roles", detail: o.staffing ?? "", link: "/staffing-tools", linkLabel: "Staffing Tools" },
        { id: "o4", label: "Set up Compliance Calendar reminders", detail: "Add your key regulatory dates — certification renewals, training deadlines, and audit prep milestones.", link: "/calendar", linkLabel: "Calendar" },
        { id: "o5", label: "Upload core documents to Document Vault", detail: "Store your policies, emergency plans, fire inspection reports, and vehicle records in the secure vault.", link: "/documents", linkLabel: "Documents" },
      ],
    },
    {
      id: "golive",
      title: "Go Live",
      days: "Days 6–7",
      icon: <Rocket className="h-5 w-5" />,
      color: "text-green-500",
      badge: "Launch",
      points: 500,
      achievementId: "roadmap_golive" as keyof typeof ACHIEVEMENT_DEFINITIONS,
      tasks: [
        { id: "g1", label: "Enter real client/resident data", detail: g.realdata ?? "", link: "/evv", linkLabel: "EVV Clients" },
        { id: "g2", label: "Onboard your first staff members", detail: g.staff ?? "", link: "/staff-onboarding", linkLabel: "Staff Onboarding" },
        { id: "g3", label: "Turn off Demo Mode — you're live!", detail: "Disable Demo Mode so all modules show your real data. You're now fully operational.", link: "/command-center", linkLabel: "Command Center" },
        { id: "g4", label: "Run your first real billing cycle", detail: "Submit actual claims, track submissions, and verify your billing workflow is end-to-end.", link: "/billing", linkLabel: "Billing" },
      ],
    },
    {
      id: "optimize",
      title: "Test & Optimize",
      days: "Days 8–30",
      icon: <TrendingUp className="h-5 w-5" />,
      color: "text-purple-500",
      badge: "Refine",
      points: 300,
      achievementId: "roadmap_optimize" as keyof typeof ACHIEVEMENT_DEFINITIONS,
      tasks: [
        { id: "t1", label: "Run a Mock Audit / demo survey", detail: opt.demo ?? "", link: "/site-prep", linkLabel: "Site Prep" },
        { id: "t2", label: "Review reports & fix billing gaps", detail: opt.review ?? "", link: "/billing", linkLabel: "Billing" },
        { id: "t3", label: "Explore advanced tools (Staffing Scanner, Game Plan)", detail: "Dive into the Salary Intelligence Scanner, Competitor Comparison, and your SCALE Effect Blueprint for long-term strategy.", link: "/game-plan", linkLabel: "Game Plan" },
        { id: "t4", label: "Set weekly review cadence", detail: "Block 30 minutes each week to check your Compliance Score, billing metrics, and staffing benchmarks in the Command Center.", link: "/command-center", linkLabel: "Command Center" },
        { id: "t5", label: "Share FocusOS with your team", detail: "Use Staff Onboarding to invite team members, assign trainings, and set up role-based access.", link: "/staff-onboarding", linkLabel: "Staff Onboarding" },
      ],
    },
  ];
}

// ─── TTS Script Builder ─────────────────────────────────────
function buildTtsScript(phase: PhaseData, providerLabel: string): string {
  const taskList = phase.tasks.map((t, i) => `Step ${i + 1}: ${t.label}. ${t.detail}${t.linkLabel ? ` You can navigate directly to the ${t.linkLabel} page to get started.` : ""}`).join(". ");
  return `Welcome to ${phase.title}, covering ${phase.days}. As a ${providerLabel} provider, here's your focus. ${taskList}. When you're done with this phase, use the Next Phase button at the bottom to continue your journey.`;
}

// ─── Storage ────────────────────────────────────────────────
const STORAGE_KEY = "focusos-first30-progress";

function loadProgress(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveProgress(data: Record<string, boolean>) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ─── Demo Progress Generator ────────────────────────────────
/** Returns demo completion data showing realistic progress based on provider type */
function getDemoProgress(providerType: ProviderTypeId | null): Record<string, boolean> {
  const base: Record<string, boolean> = {
    f1: true, f2: true, f3: true, f4: true,
    o1: true, o2: true, o3: true, o4: false, o5: false,
    g1: false, g2: false, g3: false, g4: false,
    t1: false, t2: false, t3: false, t4: false, t5: false,
  };

  const pt = providerType ?? "group-home";
  // More established / complex providers show further progress
  if (pt === "icf" || pt === "home-health") {
    base.o4 = true; base.o5 = true; base.g1 = true;
  } else if (pt === "agency-nonmed") {
    base.o4 = true; base.o5 = true;
  } else if (pt === "shared-living" || pt === "independent") {
    base.o4 = true;
  } else if (pt === "youth-housing") {
    base.o4 = true; base.o5 = true; base.g1 = true; base.g2 = true;
  } else if (pt === "medical-transport") {
    base.o4 = true;
  } else if (pt === "adult-day") {
    base.o4 = true; base.o5 = true;
  } else if (pt === "money-manager") {
    base.o4 = true;
  }

  return base;
}

/** Provider-specific demo tips shown in a banner */
function getDemoTip(providerType: ProviderTypeId | null): string {
  const pt = providerType ?? "group-home";
  const tips: Record<string, string> = {
    "group-home": "Demo shows a Group Home completing setup in 4 days — DSP onboarding and residential billing are pre-configured with sample shift schedules.",
    "icf": "Demo shows an ICF facility at Day 6 — active treatment documentation and per-diem billing are populated with sample census data.",
    "home-health": "Demo shows a Home Health agency at Day 6 — skilled nursing visits and OASIS assessments are pre-loaded with sample patient data.",
    "shared-living": "Demo shows a Shared Living provider on Day 4 — host home profiles and individualized budgets are pre-configured.",
    "independent": "Demo shows an Independent Provider at Day 4 — self-directed service plans and EVV tracking are set up with sample visits.",
    "agency-nonmed": "Demo shows a Non-Medical Agency completing operations — staffing benchmarks and multi-service billing are configured with 25 caregiver profiles.",
    "youth-housing": "Demo shows a Youth Housing provider at Day 7 — transitional living plans, PCSA referrals, and youth-specific compliance checks are active.",
    "medical-transport": "Demo shows a NEMT provider on Day 4 — trip logs, vehicle records, and Medicaid transport billing are pre-configured for 8 vehicles.",
    "adult-day": "Demo shows an Adult Day Services center completing operations — attendance tracking, activity programming, and meal counts are set up for 30 daily participants.",
    "money-manager": "Demo shows a Money Manager on Day 4 — beneficiary accounts, monthly reconciliation templates, and rep-payee reports are pre-loaded for 45 clients.",
  };
  return tips[pt] ?? tips["group-home"];
}

// ─── Page Component ─────────────────────────────────────────
export default function First30DaysPage() {
  const navigate = useNavigate();
  const { providerType } = useProviderType();
  const { isDemoMode } = useDemo();
  const { unlockAchievement, hasAchievement } = useUserAchievements();
  const { addPoints } = useUserPoints();

  // Demo provider type selector — defaults to user's real type or group-home
  const [demoProviderType, setDemoProviderType] = useState<ProviderTypeId>(providerType ?? "group-home");
  useEffect(() => {
    if (providerType) setDemoProviderType(providerType);
  }, [providerType]);

  const activeProviderType = isDemoMode ? demoProviderType : providerType;
  const providerConfig = activeProviderType ? PROVIDER_TYPE_CONFIG[activeProviderType] : null;
  const providerLabel = providerConfig?.shortLabel ?? "HCBS";

  const phases = buildPhases(activeProviderType);
  const allTasks = phases.flatMap(p => p.tasks);

  const demoProgress = useMemo(() => getDemoProgress(activeProviderType), [activeProviderType]);
  const [completed, setCompleted] = useState<Record<string, boolean>>(loadProgress);
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set(["foundation"]));
  const [celebrated, setCelebrated] = useState(false);

  // Use demo progress when demo mode is active
  const effectiveCompleted = isDemoMode ? demoProgress : completed;

  const completedCount = Object.values(effectiveCompleted).filter(Boolean).length;
  const totalTasks = allTasks.length;
  const progressPercent = Math.round((completedCount / totalTasks) * 100);
  const operationalCount = phases.slice(0, 3).flatMap(p => p.tasks).filter(t => effectiveCompleted[t.id]).length;
  const operationalTotal = phases.slice(0, 3).flatMap(p => p.tasks).length;
  const isOperational = operationalCount === operationalTotal;

  // Compute earned points for display
  const earnedPoints = useMemo(() => {
    return phases.reduce((sum, phase) => {
      const allDone = phase.tasks.every(t => effectiveCompleted[t.id]);
      return sum + (allDone ? phase.points : 0);
    }, 0);
  }, [phases, effectiveCompleted]);

  useEffect(() => { if (!isDemoMode) saveProgress(completed); }, [completed, isDemoMode]);

  // Check for phase completion achievements
  useEffect(() => {
    if (isDemoMode) return;
    
    phases.forEach(phase => {
      const allDone = phase.tasks.every(t => completed[t.id]);
      if (allDone && !hasAchievement(phase.achievementId)) {
        unlockAchievement(phase.achievementId).then(result => {
          if (result.unlocked) {
            addPoints("monthly", phase.points);
            toast.success(`🏆 Badge Unlocked: ${ACHIEVEMENT_DEFINITIONS[phase.achievementId].name}`, {
              description: `+${phase.points} points earned!`,
            });
            confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
          }
        });
      }
    });

    // Check for full roadmap completion
    const allPhasesComplete = phases.every(p => p.tasks.every(t => completed[t.id]));
    if (allPhasesComplete && !hasAchievement("roadmap_complete")) {
      unlockAchievement("roadmap_complete").then(result => {
        if (result.unlocked) {
          addPoints("monthly", 1000);
          toast.success(`👑 30-Day Champion! All phases complete!`, {
            description: `+1000 bonus points earned!`,
          });
          confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
        }
      });
    }
  }, [completed, isDemoMode, phases, hasAchievement, unlockAchievement, addPoints]);

  // Confetti when all Phase 1-3 tasks complete (operational) — only in real mode
  useEffect(() => {
    if (isOperational && !celebrated && !isDemoMode) {
      setCelebrated(true);
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    }
  }, [isOperational, celebrated, isDemoMode]);

  const toggleTask = useCallback((taskId: string) => {
    if (isDemoMode) return; // Read-only in demo mode
    setCompleted(prev => {
      const next = { ...prev, [taskId]: !prev[taskId] };
      return next;
    });
  }, [isDemoMode]);

  const togglePhase = useCallback((phaseId: string) => {
    setExpandedPhases(prev => {
      const next = new Set(prev);
      next.has(phaseId) ? next.delete(phaseId) : next.add(phaseId);
      return next;
    });
  }, []);

  const resetProgress = () => {
    if (isDemoMode) return;
    setCompleted({});
    setCelebrated(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  // Intro TTS
  const introTts = isDemoMode
    ? `You're viewing the First 30 Days roadmap in Demo Mode as a ${providerLabel} provider. ${getDemoTip(activeProviderType)} This shows realistic progress — Foundation is complete and Core Operations are underway. Use the provider selector to preview the roadmap for a different provider type. Toggle Demo Mode off to track your own real progress.`
    : `Welcome to your First 30 Days roadmap with Focus O-S. As a ${providerLabel} provider, this plan will get you fully operational in just 7 days, then spend the remaining time testing and optimizing. Each step includes a direct link to the relevant page so you can jump right in. Use the Next Phase and Previous Phase buttons to navigate between phases. Let's walk through each phase together.`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Demo Mode Activation Tip */}
      <DemoModeActivationTip description="a sample 30-day onboarding journey with pre-filled progress for your provider type" />

      {/* Demo Banner */}
      {isDemoMode && (
        <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
          <CardContent className="py-3 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-sm text-muted-foreground flex-1 min-w-0">
                <strong className="text-foreground">📋 Demo Mode:</strong>{" "}
                {getDemoTip(activeProviderType)}{" "}
                <span className="text-xs italic">Progress is read-only.</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Preview as:</span>
              <Select value={demoProviderType} onValueChange={(v) => setDemoProviderType(v as ProviderTypeId)}>
                <SelectTrigger className="h-8 w-[220px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.entries(PROVIDER_TYPE_CONFIG) as [ProviderTypeId, typeof PROVIDER_TYPE_CONFIG[ProviderTypeId]][]).filter(([id]) => id !== "consultant").map(([id, cfg]) => {
                    const Icon = cfg.icon;
                    return (
                      <SelectItem key={id} value={id} className="text-xs">
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          {cfg.shortLabel}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                Your First 30 Days
              </h1>
            </div>
            <p className="text-muted-foreground">
              Go from zero to fully operational in <span className="font-semibold text-foreground">7 days</span>, then test and optimize through Day 30.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {providerConfig && (
              <Badge variant="outline" className={cn("text-xs", providerConfig.color)}>
                {providerConfig.shortLabel}
              </Badge>
            )}
            <TTSButton text={introTts} label="Listen" />
          </div>
        </div>

        {/* Progress Bar */}
        <Card>
          <CardContent className="pt-4 pb-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Overall Progress</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                  <Star className="h-3.5 w-3.5" /> {earnedPoints} pts
                </span>
                <span className="text-muted-foreground">{completedCount}/{totalTasks} tasks · {progressPercent}%</span>
              </div>
            </div>
            <Progress value={progressPercent} className="h-2.5" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isOperational ? (
                  <Badge className="bg-green-100 text-green-700 border-green-300 text-xs gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Operational
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-muted-foreground">
                    <Target className="h-3 w-3 mr-1" /> {operationalCount}/{operationalTotal} to go live
                  </Badge>
                )}
              </div>
              {!isDemoMode && (
                <Button variant="ghost" size="sm" onClick={resetProgress} className="h-7 text-xs text-muted-foreground">
                  Reset
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reminder Opt-In */}
      {!isDemoMode && <ReminderOptInCard />}

      {/* FAST Start — Group Coaching CTA */}
      <Card className="border-violet-300 dark:border-violet-700 bg-gradient-to-br from-violet-50 to-primary/5 dark:from-violet-950/30 dark:to-primary/5 overflow-hidden">
        <CardContent className="py-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-2.5 rounded-xl bg-violet-100 dark:bg-violet-900/40 shrink-0">
              <Users className="h-6 w-6 text-violet-600 dark:text-violet-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-foreground">⚡ FAST Start Option</h3>
                <Badge className="bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300 border-violet-300 dark:border-violet-700 text-[10px]">
                  Founding Members
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Skip the learning curve — join the <strong className="text-foreground">FocusOS Founding Members Orientation</strong> with Dr. Lyman Montgomery. 
                Get hands-on group coaching, live compliance guidance, and accountability to fast-track your first 30 days.
              </p>
            </div>
            <Button
              onClick={() => navigate("/group-coaching")}
              className="gap-1.5 bg-violet-600 hover:bg-violet-700 text-white shrink-0"
              size="sm"
            >
              <Rocket className="h-3.5 w-3.5" />
              Join Coaching
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Phases */}
      <div className="space-y-4">
        {phases.map((phase, phaseIdx) => {
          const isExpanded = expandedPhases.has(phase.id);
          const phaseTasks = phase.tasks;
          const phaseCompleted = phaseTasks.filter(t => effectiveCompleted[t.id]).length;
          const phaseTotal = phaseTasks.length;
          const phaseComplete = phaseCompleted === phaseTotal;
          const ttsScript = buildTtsScript(phase, providerLabel);

          return (
            <Card key={phase.id} id={`phase-${phase.id}`} className={cn("overflow-hidden transition-shadow scroll-mt-24", phaseComplete && "ring-1 ring-green-300")}>
              {/* Phase Header */}
              <button
                onClick={() => togglePhase(phase.id)}
                className="w-full px-4 md:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={cn("flex items-center justify-center w-10 h-10 rounded-xl bg-muted/50", phase.color)}>
                    {phase.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-foreground">{phase.title}</span>
                      <Badge variant="secondary" className="text-[10px]">{phase.badge}</Badge>
                      <Badge variant="outline" className="text-[10px] text-muted-foreground">{phase.days}</Badge>
                      <Badge variant="outline" className="text-[10px] text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700 gap-0.5">
                        <Star className="h-2.5 w-2.5" /> {phase.points} pts
                      </Badge>
                      {phaseComplete && (
                        <Badge className="bg-green-100 text-green-700 border-green-300 text-[10px] gap-0.5">
                          <Trophy className="h-2.5 w-2.5" /> {ACHIEVEMENT_DEFINITIONS[phase.achievementId].name}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={(phaseCompleted / phaseTotal) * 100} className="h-1.5 flex-1 max-w-[120px]" />
                      <span className="text-xs text-muted-foreground">{phaseCompleted}/{phaseTotal}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <TTSButton text={ttsScript} label="Listen" />
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {/* Phase Content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 md:px-6 pb-4 space-y-2 border-t border-border/50 pt-3">
                      {phaseTasks.map((task, taskIdx) => (
                        <div
                          key={task.id}
                          className={cn(
                            "flex items-start gap-3 p-3 rounded-lg transition-colors",
                            effectiveCompleted[task.id]
                              ? "bg-green-50 dark:bg-green-950/20"
                              : "bg-muted/30 hover:bg-muted/50"
                          )}
                        >
                          <Checkbox
                            checked={effectiveCompleted[task.id] ?? false}
                            onCheckedChange={() => toggleTask(task.id)}
                            disabled={isDemoMode}
                            className="mt-0.5"
                          />
                          <div className="flex-1 min-w-0">
                            <span className={cn(
                              "text-sm font-medium",
                              effectiveCompleted[task.id] && "line-through text-muted-foreground"
                            )}>
                              {task.label}
                            </span>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                              {task.detail}
                            </p>
                            {task.link && (
                              <Button
                                variant="link"
                                size="sm"
                                className="h-auto p-0 mt-1 text-xs gap-1 text-primary"
                                onClick={() => navigate(task.link!)}
                              >
                                <ExternalLink className="h-3 w-3" />
                                Go to {task.linkLabel ?? task.label}
                              </Button>
                            )}
                          </div>
                          {effectiveCompleted[task.id] && (
                            <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                          )}
                        </div>
                      ))}

                      {/* Phase Navigation */}
                      <div className="flex items-center justify-between pt-3 border-t border-border/30 mt-3">
                        {phaseIdx > 0 ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1 text-xs"
                            onClick={() => {
                              const prevId = phases[phaseIdx - 1].id;
                              setExpandedPhases(new Set([prevId]));
                              document.getElementById(`phase-${prevId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }}
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            {phases[phaseIdx - 1].title}
                          </Button>
                        ) : <div />}
                        {phaseIdx < phases.length - 1 ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1 text-xs"
                            onClick={() => {
                              const nextId = phases[phaseIdx + 1].id;
                              setExpandedPhases(new Set([nextId]));
                              document.getElementById(`phase-${nextId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }}
                          >
                            {phases[phaseIdx + 1].title}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        ) : <div />}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>

      {/* Pro Tip */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Pro Tip</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Don't try to master everything at once. Focus on completing Phases 1–3 in your first week to get operational. 
                Then use Days 8–30 to run mock audits, refine your workflows, and train your team at a comfortable pace.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
