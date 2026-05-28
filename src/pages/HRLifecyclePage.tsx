import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ClipboardList,
  Megaphone,
  FileSearch,
  Users,
  ShieldCheck,
  UserPlus,
  TrendingUp,
  AlertTriangle,
  DoorOpen,
  Play,
  Pause,
  Square,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  Headphones,
  Volume2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  speakText,
  stopSpeaking,
  pauseSpeaking,
  resumeSpeaking,
  waitForVoices,
  getAvailableGenders,
  type VoiceGender,
} from "@/lib/speechUtils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useHRLifecycleProgress } from "@/hooks/useHRLifecycleProgress";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";

type StepLink = {
  label: string;
  to: string;
  kind: "internal" | "external";
  description?: string;
  preview?: string;
};

interface LifecycleStep {
  id: string;
  number: number;
  title: string;
  icon: typeof ClipboardList;
  iconColor: string;
  overview: string;
  checklist?: { title: string; detail: string }[];
  scenarios: string[];
  pitfalls: string[];
  links: StepLink[];
}

const STEPS: LifecycleStep[] = [
  {
    id: "requirements",
    number: 1,
    title: "Job Requirements",
    icon: ClipboardList,
    iconColor: "text-sky-500",
    overview:
      "Define the role before you ever post it. Document essential functions, certifications (CPR, First Aid, BCI/FBI background eligibility), physical demands, and DODD-compliant qualifications. A clear job description is your first line of defense in any wrongful-hire or wrongful-termination claim.",
    scenarios: [
      "You need a DSP for a 24-hour group home — define overnight awake vs. sleep shift requirements upfront.",
      "Adding a QIDP role — list the required bachelor's degree, one year of DD experience, and supervisory responsibilities.",
      "Hiring for a waiver-only home — clarify that the candidate must complete DODD initial training within 30 days.",
    ],
    pitfalls: [
      "Copying a generic job description from the internet without DODD-specific language.",
      "Omitting physical requirements (lifting, transferring) that later become ADA disputes.",
      "Failing to specify which certifications must be current at hire vs. obtained during onboarding.",
    ],
    links: [
      { label: "HR Forms & Templates", to: "/hr-hub?tab=forms", kind: "internal", description: "Job description templates", preview: "Editable DSP, House Manager, QIDP and Admin job description templates with DODD-aligned duties, qualifications, and physical requirements." },
      { label: "HR Hub – Quick Reference Step 1", to: "/hr-hub#qr-step-1", kind: "internal", description: "Hiring & onboarding checklist", preview: "Step-by-step checklist covering job descriptions, postings, screening, BCI/FBI, onboarding paperwork, and DODD-required initial training." },
      { label: "ORC 5123.081 – Disqualifying offenses", to: "https://codes.ohio.gov/ohio-revised-code/section-5123.081", kind: "external", preview: "Ohio Revised Code listing the offenses that automatically disqualify a person from working as a DSP or in any DODD-certified role." },
    ],
  },
  {
    id: "sourcing",
    number: 2,
    title: "Sourcing & Posting",
    icon: Megaphone,
    iconColor: "text-violet-500",
    overview:
      "Post to multiple channels — Indeed, ZipRecruiter, county DD board job pages, local community colleges, and your own referral program. Track source-of-hire to know which channels actually produce reliable DSPs vs. high-turnover noise.",
    scenarios: [
      "Launching a $250 referral bonus paid after 90 days of employment.",
      "Partnering with a local nursing program for STNA-trained candidates.",
      "Using a paid Indeed sponsored post for hard-to-fill overnight shifts.",
    ],
    pitfalls: [
      "Discriminatory language (e.g., 'young, energetic') that violates EEOC guidelines.",
      "Not tracking source-of-hire, so you keep paying for channels that don't convert.",
      "Posting wages too low to compete with fast food or retail in your zip code.",
    ],
    links: [
      { label: "EEOC – Job Advertisement Guidance", to: "https://www.eeoc.gov/employers/small-business/3-who-protected-employment-discrimination", kind: "external" },
      { label: "Indeed for Employers", to: "https://www.indeed.com/hire", kind: "external" },
      { label: "Ohio County DD Boards directory", to: "/county-board-portal", kind: "internal" },
    ],
  },
  {
    id: "screening",
    number: 3,
    title: "Application Screening",
    icon: FileSearch,
    iconColor: "text-amber-500",
    overview:
      "Use a consistent rubric for every applicant. Screen for: completed application, valid driver's license (if driving clients), high school diploma/GED, no disqualifying convictions per ORC 5123.081, and reliable contact information. Document every yes/no decision.",
    scenarios: [
      "Auto-decline applicants who skip the criminal history disclosure question.",
      "Flag candidates with gaps over 6 months for follow-up phone screens.",
      "Move candidates who pre-qualify to a 15-minute phone screen within 48 hours.",
    ],
    pitfalls: [
      "Inconsistent screening criteria across recruiters, leading to disparate impact claims.",
      "Auto-rejecting based on a single arrest without checking ORC disqualification list.",
      "Letting applications sit more than 5 days — top candidates get hired elsewhere.",
    ],
    links: [
      { label: "ORC 5123.081 – Disqualifying offenses", to: "https://codes.ohio.gov/ohio-revised-code/section-5123.081", kind: "external", preview: "Use during application screening to confirm a candidate's prior offenses don't automatically disqualify them from DODD-funded direct care." },
      { label: "HR Hub – Quick Reference Step 2", to: "/hr-hub#qr-step-2", kind: "internal", description: "Screening checklist", preview: "Application screening rubric: minimum qualifications, license verification, gaps in employment, and red-flag follow-up questions." },
      { label: "BMV License Verification (Ohio)", to: "https://services.dps.ohio.gov/BMVOnlineServices", kind: "external", preview: "Ohio BMV portal for verifying that a candidate's driver's license is valid and unrestricted before assigning transportation duties." },
    ],
  },
  {
    id: "interviewing",
    number: 4,
    title: "Interviewing",
    icon: Users,
    iconColor: "text-emerald-500",
    overview:
      "Use behavioral, scenario-based questions tied directly to DSP duties. Have at least two interviewers when possible. Ask the same core questions of every candidate to defend hiring decisions if challenged. Document interview notes the same day.",
    scenarios: [
      "'Tell me about a time you de-escalated an upset person.' Score on STAR responses.",
      "Working interview / shadow shift to observe interaction with individuals served.",
      "Panel interview with QIDP and house manager for QIDP-track candidates.",
    ],
    pitfalls: [
      "Asking illegal questions (age, marital status, disability, religion).",
      "Skipping documentation — verbal-only interviews are indefensible in wrongful-termination suits.",
      "Hiring on 'gut feel' instead of the rubric, creating inconsistent quality.",
    ],
    links: [
      { label: "EEOC – Pre-employment inquiries", to: "https://www.eeoc.gov/prohibited-employment-policiespractices", kind: "external", preview: "Federal EEOC guidance on questions you cannot ask in an interview (age, marital status, disability, religion) — read before training interviewers." },
      { label: "HR Hub – Quick Reference Step 3", to: "/hr-hub#qr-step-3", kind: "internal", description: "Interview rubric", preview: "Structured interview rubric with scoring criteria, behavioral questions, and a documentation template defensible in wrongful-termination cases." },
      { label: "HR Forms – Interview templates", to: "/hr-hub?tab=forms", kind: "internal", preview: "Printable interview score sheets, reference-check forms, and offer letter templates for DSP, House Manager, and admin roles." },
    ],
  },
  {
    id: "background",
    number: 5,
    title: "Background Checks",
    icon: ShieldCheck,
    iconColor: "text-rose-500",
    overview:
      "DODD requires BCI and FBI fingerprint checks, abuser registry checks (Ohio Nurse Aide Registry, OIG, SAM.gov, sex offender registry), and a Database Review per OAC 5123-2-02. Re-check the abuser registries every 5 years. Never let a DSP work unsupervised before the BCI clears.",
    checklist: [
      { title: "1. Conditional offer + signed consent", detail: "Issue conditional offer letter and obtain the candidate's signed background check & fingerprint consent form before running any check. Keep in personnel file." },
      { title: "2. BCI fingerprint check (Ohio)", detail: "Send candidate to an Ohio AG Webcheck location for BCI electronic fingerprints. Results typically return in 3–10 business days." },
      { title: "3. FBI fingerprint check", detail: "Required if candidate has lived outside Ohio in the last 5 years (and best practice for all hires). Submitted at the same Webcheck appointment as BCI; returns in 4–8 weeks." },
      { title: "4. ARCS – Abuser Registry & Conviction Search (DODD)", detail: "Search the DODD ARCS portal. Required pre-hire and every 5 years thereafter. Document the search date, searcher name, and result." },
      { title: "5. Ohio Nurse Aide Registry (ONAR)", detail: "Check ODH's Nurse Aide Registry for any abuse, neglect, or misappropriation findings. Required for all direct-care staff." },
      { title: "6. OIG LEIE exclusion check", detail: "Search the HHS Office of Inspector General List of Excluded Individuals/Entities. Billing Medicaid for an excluded employee triggers recoupment." },
      { title: "7. SAM.gov exclusion check", detail: "Search the federal System for Award Management exclusions list. Required for any Medicaid-funded provider; document monthly re-checks." },
      { title: "8. Sex Offender Registry (eSORN)", detail: "Check Ohio's Electronic Sex Offender Registration & Notification database and the National Sex Offender Public Website (NSOPW)." },
      { title: "9. Database Review (OAC 5123-2-02)", detail: "Complete the consolidated Database Review covering ARCS, ONAR, OIG, SAM, and eSORN. Save the dated screenshots/printouts to the personnel file." },
      { title: "10. Enroll in Rapback", detail: "Enroll the employee in Ohio BCI's Rapback program so the agency is notified of any future arrests. Required to satisfy continuous monitoring expectations." },
      { title: "11. MIS / Provider Compliance entry", detail: "Enter the new employee, BCI/FBI clearance dates, and registry-check dates into DODD MIS (Provider Compliance) so the staff record shows up on your provider profile." },
      { title: "12. Determination & documentation", detail: "If BCI/FBI returns a hit, compare against the OAC 5123-2-02 disqualifying offense list. Document the hire/no-hire determination, reviewer name, and date. Notify candidate of adverse action per FCRA if declining." },
      { title: "13. Calendar the 5-year recheck", detail: "Add a reminder for the 5-year ARCS/registry recheck and monthly OIG/SAM exclusion sweeps. Missed rechecks are a top Tier 1 audit citation." },
    ],
    scenarios: [
      "BCI returns a hit — pull the disqualifying offense list and document the determination.",
      "Out-of-state candidate — order both Ohio BCI and FBI prints; FBI takes 4-8 weeks.",
      "Re-checking a 5-year employee on the abuser registry as part of annual compliance.",
    ],
    pitfalls: [
      "Letting a new hire start direct care before BCI clears — automatic citation.",
      "Forgetting the 5-year database re-check, common Tier 1 audit finding.",
      "Not running SAM.gov exclusion check — Medicaid billing for an excluded employee triggers recoupment.",
    ],
    links: [
      { label: "HR Hub – Background Check How-To", to: "/hr-hub#background-check-howto", kind: "internal", description: "BCI/FBI + Rapback walkthrough", preview: "Walkthrough for ordering BCI and FBI checks, enrolling staff in Rapback, and the 5-year database recheck cadence required by DODD." },
      { label: "Ohio AG Webcheck Locations", to: "https://services.ohioattorneygeneral.gov/webcheck/", kind: "external", preview: "Official Ohio Attorney General lookup to find the nearest fingerprinting location for BCI and FBI background checks." },
      { label: "ARCS Provider Portal (DODD)", to: "https://its.prodapps.dodd.ohio.gov/abr_default.aspx", kind: "external", preview: "DODD Abuser Registry & Conviction Search portal — required check before hire and every 5 years for all DSPs." },
      { label: "OAC 5123-2-02 – Background investigations", to: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02", kind: "external", preview: "Administrative rule defining mandatory background investigation requirements, timing, and acceptable documentation for DODD-certified providers." },
      { label: "SAM.gov Exclusions search", to: "https://sam.gov/search/?index=ex", kind: "external", preview: "Federal exclusions database — billing Medicaid for an excluded employee triggers immediate recoupment, so check every new hire." },
    ],
  },
  {
    id: "onboarding",
    number: 6,
    title: "Onboarding",
    icon: UserPlus,
    iconColor: "text-cyan-500",
    overview:
      "Within the first 30 days complete: I-9, W-4, direct deposit, signed job description, employee handbook acknowledgment, HIPAA training, abuse/neglect/exploitation training, CPR/First Aid certification, and shadow shifts with a senior DSP. Issue a personnel file checklist.",
    scenarios: [
      "Day 1: paperwork, badge, handbook signing, HIPAA + ANE training.",
      "Days 2-5: 16 hours of shadow shifts with a senior DSP, signed off on each ISP.",
      "Day 30: 30-day check-in to verify all initial training is complete and documented.",
    ],
    pitfalls: [
      "Missing I-9 within 3 business days of start — federal violation per employee.",
      "Training completed but not documented in the personnel file — counts as not completed in audits.",
      "Skipping the ISP-specific orientation, leading to incident reports in week one.",
    ],
    links: [
      { label: "HR Hub – Quick Reference Step 4", to: "/hr-hub#qr-step-4", kind: "internal", description: "Onboarding checklist", preview: "30-day onboarding checklist: I-9, W-4, direct deposit, handbook acknowledgment, HIPAA & ANE training, CPR/First Aid, and shadow-shift sign-offs." },
      { label: "HR Forms – I-9, W-4, Handbook", to: "/hr-hub?tab=forms", kind: "internal", preview: "Federal and state new-hire packet forms plus a customizable employee handbook acknowledgment page." },
      { label: "Training Academy", to: "/training-academy", kind: "internal", description: "ANE, HIPAA, CPR/First Aid", preview: "In-app training library covering Abuse/Neglect/Exploitation, HIPAA, CPR/First Aid, medication administration, and ISP-specific orientation." },
      { label: "USCIS Form I-9", to: "https://www.uscis.gov/i-9", kind: "external", preview: "Official USCIS I-9 form and instructions — must be completed within 3 business days of start date or you risk per-employee federal violations." },
      { label: "DODD Initial Training requirements", to: "https://dodd.ohio.gov/wps/portal/gov/dodd/your-career/training-and-development", kind: "external", preview: "DODD Training & Development portal listing initial and annual training expectations for DSPs, QIDPs, and admin staff." },
    ],
  },
  {
    id: "performance",
    number: 7,
    title: "Performance Management",
    icon: TrendingUp,
    iconColor: "text-indigo-500",
    overview:
      "Conduct a 90-day review and at minimum an annual review thereafter. Tie reviews to objective metrics: attendance, documentation timeliness, ISP-goal completion, and incident-free days. Provide written feedback so corrective action later is defensible.",
    scenarios: [
      "90-day review with go/no-go decision before benefits eligibility.",
      "Quarterly check-ins for any DSP with attendance issues or open coaching items.",
      "Annual review tied to a merit-raise decision and renewed training plan.",
    ],
    pitfalls: [
      "Only doing reviews when something goes wrong — pattern of selective documentation.",
      "Vague feedback like 'needs to do better' instead of specific, measurable expectations.",
      "Skipping the 90-day review and then trying to terminate at month 6 — much weaker case.",
    ],
    links: [
      { label: "HR Hub – Quick Reference Step 5", to: "/hr-hub#qr-step-5", kind: "internal", description: "Performance review framework", preview: "Framework for 90-day, 6-month, and annual reviews with measurable criteria, goal-setting templates, and DODD-aligned competencies." },
      { label: "HR Forms – Performance review templates", to: "/hr-hub?tab=forms", kind: "internal", preview: "Editable performance review forms — DSP, lead, and supervisor versions — including signature and acknowledgment sections." },
      { label: "Compliance Calendar", to: "/compliance", kind: "internal", description: "Schedule annual reviews", preview: "Calendar view that auto-schedules annual reviews, license renewals, and DODD-required recurrence dates with reminders." },
    ],
  },
  {
    id: "corrective",
    number: 8,
    title: "Corrective Action",
    icon: AlertTriangle,
    iconColor: "text-orange-500",
    overview:
      "Use progressive discipline: verbal warning → written warning → final warning → termination. Skip steps only for gross misconduct (abuse, theft, falsifying documentation). Every step must be in writing, signed by the employee (or witnessed refusal), and placed in the personnel file.",
    scenarios: [
      "Three no-call-no-shows in 60 days — written warning with attendance plan.",
      "Late documentation pattern — verbal warning followed by retraining sign-off.",
      "Confirmed abuse allegation — immediate suspension pending investigation, no progressive steps.",
    ],
    pitfalls: [
      "Verbal warning never documented — counts as if it never happened.",
      "Inconsistent discipline across employees — creates discrimination liability.",
      "Letting infractions slide for months, then 'piling on' at termination.",
    ],
    links: [
      { label: "HR Hub – Termination Letter Templates", to: "/hr-hub?tab=templates", kind: "internal", description: "Verbal → written → final", preview: "Progressive discipline letter templates: verbal warning, written warning, final warning, and termination — with consistent language across the steps." },
      { label: "HR Hub – Quick Reference Step 6", to: "/hr-hub#qr-step-6", kind: "internal", preview: "Quick reference on documenting infractions, conducting fair discipline, and avoiding the 'pile-on at termination' liability pattern." },
      { label: "Documents", to: "/documents", kind: "internal", description: "Store signed warnings", preview: "Secure document vault for personnel files — store signed warnings, acknowledgments, and disciplinary records in one auditable location." },
    ],
  },
  {
    id: "termination",
    number: 9,
    title: "Termination & Offboarding",
    icon: DoorOpen,
    iconColor: "text-slate-500",
    overview:
      "Have a witness present. Provide final paycheck per Ohio law, COBRA paperwork, return of keys/badges/PPE. File the termination report with DODD if mandated abuse/neglect was substantiated. Update the abuser registry submission within required timeframes. Lock all system and EHR access same day.",
    scenarios: [
      "Voluntary resignation — exit interview, two-week notice acknowledged in writing.",
      "Substantiated abuse — DODD MUI report filed, abuser registry submission within timeframe.",
      "Layoff due to lost contract — separation agreement with severance and release.",
    ],
    pitfalls: [
      "Not removing EHR/system access same day — HIPAA breach risk.",
      "Failing to file DODD-required abuser registry submission, jeopardizing your certification.",
      "No witness during the termination meeting, creating he-said/she-said disputes.",
    ],
    links: [
      { label: "HR Hub – Termination Letter Templates", to: "/hr-hub?tab=templates", kind: "internal", preview: "Final termination letter templates with state-required language for last paycheck, COBRA, return of property, and benefits cutoff." },
      { label: "MUI Reporting (DODD)", to: "https://dodd.ohio.gov/forms-and-applications/major-unusual-incident-mui", kind: "external", preview: "DODD Major Unusual Incident reporting portal — required when termination relates to substantiated abuse, neglect, or exploitation." },
      { label: "Ohio Final Paycheck law", to: "https://codes.ohio.gov/ohio-revised-code/section-4113.15", kind: "external", preview: "ORC 4113.15 — Ohio statute on final wage payment timing and unclaimed wage handling. Read before issuing the last paycheck." },
      { label: "Documents – Personnel files", to: "/documents", kind: "internal", preview: "Centralized personnel file vault — keep separation paperwork, exit checklist, and access-revocation logs together for audit defensibility." },
    ],
  },
];

type Section = "overview" | "scenarios" | "pitfalls";

export default function HRLifecyclePage() {
  const { liveMode, setLiveMode } = useLiveMode("livedemo:hr-lifecycle");
  const { progress, upsertStep, getStep, completedCount } = useHRLifecycleProgress();
  const [activeStep, setActiveStep] = useState(STEPS[0].id);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [expandedChecklists, setExpandedChecklists] = useState<Record<string, boolean>>({});
  const tabsListRef = useRef<HTMLDivElement>(null);

  // Voice gender preference (persisted across sessions)
  const VOICE_KEY = "hr-lifecycle:voice-gender";
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() => {
    if (typeof window === "undefined") return "auto";
    const saved = window.localStorage.getItem(VOICE_KEY);
    return saved === "female" || saved === "male" || saved === "auto" ? saved : "auto";
  });
  const [availableGenders, setAvailableGenders] = useState<{ female: boolean; male: boolean }>({
    female: true,
    male: true,
  });

  // Detect which voice genders are actually available on this device
  useEffect(() => {
    let cancelled = false;
    waitForVoices().then(() => {
      if (cancelled) return;
      setAvailableGenders(getAvailableGenders());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist voice choice
  useEffect(() => {
    try {
      window.localStorage.setItem(VOICE_KEY, voiceGender);
    } catch {
      // ignore storage errors
    }
  }, [voiceGender]);

  const jumpToStep = (stepId: string) => {
    setActiveStep(stepId);
    requestAnimationFrame(() => {
      tabsListRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };


  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Hydrate notes drafts from saved progress
  useEffect(() => {
    const drafts: Record<string, string> = {};
    progress.forEach((p) => {
      if (p.notes) drafts[p.step_id] = p.notes;
    });
    setNotesDraft((prev) => ({ ...drafts, ...prev }));
  }, [progress]);

  const handleSpeak = (key: string, text: string) => {
    if (speakingKey === key && !paused) {
      pauseSpeaking();
      setPaused(true);
      return;
    }
    if (speakingKey === key && paused) {
      resumeSpeaking();
      setPaused(false);
      return;
    }
    stopSpeaking();
    setSpeakingKey(key);
    setPaused(false);
    speakText(text, voiceGender);
  };

  const handleStop = () => {
    stopSpeaking();
    setSpeakingKey(null);
    setPaused(false);
  };

  const buildSectionText = (step: LifecycleStep, section: Section) => {
    if (section === "overview") {
      return `Step ${step.number}: ${step.title}. ${step.overview}`;
    }
    if (section === "scenarios") {
      return `Common scenarios for ${step.title}. ${step.scenarios.join(" Next scenario. ")}`;
    }
    return `Pitfalls to avoid in ${step.title}. ${step.pitfalls.join(" Next pitfall. ")}`;
  };

  const overallPct = Math.round((completedCount / STEPS.length) * 100);

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 max-w-7xl">
      <div className="flex justify-end">
        <LiveDemoToggle storageKey="livedemo:hr-lifecycle" value={liveMode} onChange={setLiveMode} />
      </div>
      {!liveMode && <DemoDataBadge className="mb-4" />}
      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">HR Lifecycle</h1>
        <p className="text-muted-foreground">
          The full hiring cycle, step by step — from job requirements through termination. Listen to
          overviews, real-world scenarios, and pitfalls to avoid.
        </p>

        {/* Page-level TTS: Overview + full Walkthrough */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-1">
          <Button
            variant={speakingKey === "page-overview" ? "default" : "outline"}
            size="sm"
            onClick={() =>
              handleSpeak(
                "page-overview",
                `HR Lifecycle Overview. This page walks you through the complete hiring cycle for your agency, from defining job requirements all the way to termination and offboarding. There are ${STEPS.length} steps. Each step includes an overview, real-world scenarios, common pitfalls to avoid, related resources, and a place for your private notes. Use the step buttons to jump to any step, or play the full walkthrough to hear every step in order.`
              )
            }
            className="w-full sm:w-auto"
            aria-label="Play page overview narration"
          >
            {speakingKey === "page-overview" && !paused ? (
              <Pause className="h-4 w-4 mr-2" />
            ) : (
              <Volume2 className="h-4 w-4 mr-2" />
            )}
            {speakingKey === "page-overview"
              ? paused
                ? "Resume Overview"
                : "Pause Overview"
              : "Listen: Overview (1 min)"}
          </Button>

          <Button
            variant={speakingKey === "page-walkthrough" ? "default" : "outline"}
            size="sm"
            onClick={() =>
              handleSpeak(
                "page-walkthrough",
                `Full HR Lifecycle Walkthrough. ${STEPS.map(
                  (s) => `Step ${s.number}, ${s.title}. ${s.overview}`
                ).join(" Next step. ")} End of walkthrough.`
              )
            }
            className="w-full sm:w-auto"
            aria-label="Play full HR Lifecycle walkthrough"
          >
            {speakingKey === "page-walkthrough" && !paused ? (
              <Pause className="h-4 w-4 mr-2" />
            ) : (
              <Headphones className="h-4 w-4 mr-2" />
            )}
            {speakingKey === "page-walkthrough"
              ? paused
                ? "Resume Walkthrough"
                : "Pause Walkthrough"
              : "Listen: Full Walkthrough"}
          </Button>

          {speakingKey?.startsWith("page-") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStop}
              className="w-full sm:w-auto"
              aria-label="Stop narration"
            >
              <Square className="h-4 w-4 mr-2" />
              Stop
            </Button>
          )}

          {/* Voice gender selector — only meaningful when both genders exist */}
          {(availableGenders.female || availableGenders.male) && (
            <div className="flex items-center gap-2 sm:ml-auto">
              <label
                htmlFor="hr-voice-gender"
                className="text-xs text-muted-foreground whitespace-nowrap"
              >
                Narrator voice
              </label>
              <Select
                value={voiceGender}
                onValueChange={(v) => {
                  const next = v as VoiceGender;
                  setVoiceGender(next);
                  // If currently speaking, restart with new voice from the same text
                  if (speakingKey) {
                    handleStop();
                  }
                }}
              >
                <SelectTrigger
                  id="hr-voice-gender"
                  className="h-8 w-[140px] text-xs"
                  aria-label="Select narrator voice"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto (best)</SelectItem>
                  <SelectItem value="female" disabled={!availableGenders.female}>
                    Female{!availableGenders.female ? " (unavailable)" : ""}
                  </SelectItem>
                  <SelectItem value="male" disabled={!availableGenders.male}>
                    Male{!availableGenders.male ? " (unavailable)" : ""}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* End-to-end visual workflow */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">End-to-End Workflow</CardTitle>
          <CardDescription>
            The full hire-to-exit journey. Click any step to jump to its details, links, and notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-2 px-2 pb-2">
            <ol className="flex items-stretch gap-2 min-w-max">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const done = getStep(step.id)?.completed;
                const isActive = activeStep === step.id;
                return (
                  <li key={step.id} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => jumpToStep(step.id)}
                      aria-label={`Jump to Step ${step.number}: ${step.title}`}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "group relative w-[140px] rounded-xl border-2 p-3 text-left transition-all hover:shadow-md hover:-translate-y-0.5",
                        isActive
                          ? "border-primary bg-primary/5 shadow-sm"
                          : done
                          ? "border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-500"
                          : "border-border bg-card hover:border-primary/40"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={cn("p-1.5 rounded-lg bg-muted", step.iconColor)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <span className="text-[10px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                            {step.number}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold leading-tight text-foreground">
                        {step.title}
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {step.links.length} resource{step.links.length === 1 ? "" : "s"}
                      </div>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <ArrowRight
                        className={cn(
                          "h-4 w-4 mx-1 shrink-0 transition-colors",
                          done ? "text-emerald-500" : "text-muted-foreground/40"
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-sm border-2 border-primary bg-primary/5" /> Active
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-sm border-2 border-emerald-500/50 bg-emerald-500/5" /> Complete
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-sm border-2 border-border bg-card" /> Pending
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Your progress</span>
            <span className="text-muted-foreground">
              {completedCount} of {STEPS.length} steps
            </span>
          </div>
          <Progress value={overallPct} />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {STEPS.map((step) => {
              const done = getStep(step.id)?.completed;
              const isActive = activeStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => jumpToStep(step.id)}
                  aria-label={`Jump to Step ${step.number}: ${step.title}`}
                  aria-current={isActive ? "step" : undefined}
                  title={`Step ${step.number}: ${step.title}`}
                  className={cn(
                    "h-7 min-w-7 px-2 rounded-full text-xs font-semibold border transition-colors flex items-center gap-1",
                    isActive
                      ? "bg-primary text-primary-foreground border-primary"
                      : done
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/40 hover:bg-emerald-500/20"
                      : "bg-muted text-muted-foreground border-border hover:bg-accent hover:text-foreground"
                  )}
                >
                  {step.number}
                  {done && <CheckCircle2 className="h-3 w-3" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeStep} onValueChange={setActiveStep} className="w-full">
        <TabsList ref={tabsListRef} className="grid grid-cols-3 md:grid-cols-9 w-full h-auto gap-1">
          {STEPS.map((step) => {
            const done = getStep(step.id)?.completed;
            return (
              <TabsTrigger
                key={step.id}
                value={step.id}
                onClick={() => jumpToStep(step.id)}
                className="flex flex-col items-center gap-1 py-2 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <div className="flex items-center gap-1">
                  <span className="font-bold">{step.number}</span>
                  {done && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                </div>
                <span className="hidden md:inline truncate max-w-[90px]">{step.title}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {STEPS.map((step) => {
          const Icon = step.icon;
          const stepProgress = getStep(step.id);
          const isComplete = stepProgress?.completed ?? false;
          const sections: Section[] = ["overview", "scenarios", "pitfalls"];

          return (
            <TabsContent key={step.id} value={step.id} className="mt-6 space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-muted ${step.iconColor}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl">
                          Step {step.number}: {step.title}
                        </CardTitle>
                        <CardDescription>
                          {isComplete ? (
                            <Badge variant="outline" className="text-emerald-600 border-emerald-600 mt-1">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="mt-1">In progress</Badge>
                          )}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`done-${step.id}`}
                        checked={isComplete}
                        onCheckedChange={(checked) =>
                          upsertStep.mutate({
                            step_id: step.id,
                            completed: !!checked,
                            notes: notesDraft[step.id] ?? stepProgress?.notes ?? null,
                          })
                        }
                      />
                      <label htmlFor={`done-${step.id}`} className="text-sm cursor-pointer">
                        Mark complete
                      </label>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {sections.map((section) => {
                const key = `${step.id}-${section}`;
                const isActive = speakingKey === key;
                const text = buildSectionText(step, section);
                const labels: Record<Section, string> = {
                  overview: "Overview",
                  scenarios: "Real-World Scenarios",
                  pitfalls: "Pitfalls to Avoid",
                };

                return (
                  <Card key={section}>
                    <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
                      <CardTitle className="text-lg">{labels[section]}</CardTitle>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={isActive ? "default" : "outline"}
                          onClick={() => handleSpeak(key, text)}
                        >
                          {isActive && !paused ? (
                            <><Pause className="h-4 w-4 mr-1" /> Pause</>
                          ) : (
                            <><Play className="h-4 w-4 mr-1" /> {isActive && paused ? "Resume" : "Listen"}</>
                          )}
                        </Button>
                        {isActive && (
                          <Button size="sm" variant="ghost" onClick={handleStop}>
                            <Square className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {section === "overview" && (
                        <div className="space-y-4">
                          <p className="text-sm leading-relaxed text-muted-foreground">{step.overview}</p>
                          {step.checklist && step.checklist.length > 0 && (
                            <div className="rounded-lg border bg-muted/30">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedChecklists((prev) => ({
                                    ...prev,
                                    [step.id]: !(prev[step.id] ?? true),
                                  }))
                                }
                                className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors rounded-lg"
                                aria-expanded={expandedChecklists[step.id] ?? true}
                              >
                                <span className="text-sm font-semibold text-foreground">
                                  Required steps, in order ({step.checklist.length})
                                </span>
                                {(expandedChecklists[step.id] ?? true) ? (
                                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                )}
                              </button>
                              {(expandedChecklists[step.id] ?? true) && (
                                <ol className="space-y-3 px-4 pb-4">
                                  {step.checklist.map((item, i) => (
                                    <li key={i} className="text-sm">
                                      <p className="font-medium text-foreground">{item.title}</p>
                                      <p className="text-muted-foreground mt-0.5">{item.detail}</p>
                                    </li>
                                  ))}
                                </ol>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      {section === "scenarios" && (
                        <ul className="space-y-2">
                          {step.scenarios.map((s, i) => (
                            <li key={i} className="text-sm flex gap-2">
                              <span className="text-emerald-500 font-bold">→</span>
                              <span className="text-muted-foreground">{s}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {section === "pitfalls" && (
                        <ul className="space-y-2">
                          {step.pitfalls.map((p, i) => (
                            <li key={i} className="text-sm flex gap-2">
                              <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                              <span className="text-muted-foreground">{p}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {step.links && step.links.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <ArrowRight className="h-4 w-4 text-primary" />
                      Related resources
                    </CardTitle>
                    <CardDescription>
                      Jump straight to the in-app tools or official sources for this step.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {step.links.map((lnk, i) => {
                        const linkStepId = `${step.id}::link::${i}`;
                        const reviewed = !!getStep(linkStepId)?.completed;
                        const inner = (
                          <div className="flex-1 min-w-0 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className={`text-sm font-medium truncate ${reviewed ? "line-through text-muted-foreground" : ""}`}>
                                {lnk.label}
                              </div>
                              {lnk.description && (
                                <div className="text-xs text-muted-foreground mt-0.5">{lnk.description}</div>
                              )}
                            </div>
                            {lnk.kind === "external" ? (
                              <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                            ) : (
                              <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                            )}
                          </div>
                        );
                        return (
                          <div
                            key={i}
                            className="flex items-start gap-2 p-3 rounded-md border border-border bg-card hover:bg-accent/40 hover:border-primary/50 transition-colors h-full"
                          >
                            <Checkbox
                              checked={reviewed}
                              onCheckedChange={(checked) =>
                                upsertStep.mutate({
                                  step_id: linkStepId,
                                  completed: checked === true,
                                })
                              }
                              aria-label={`Mark ${lnk.label} as reviewed`}
                              className="mt-0.5"
                            />
                            {(() => {
                              const linkBody = lnk.kind === "external" ? (
                                <a
                                  href={lnk.to}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 min-w-0"
                                >
                                  {inner}
                                </a>
                              ) : (
                                <Link to={lnk.to} className="flex-1 min-w-0">
                                  {inner}
                                </Link>
                              );
                              if (!lnk.preview) return linkBody;
                              return (
                                <Tooltip delayDuration={200}>
                                  <TooltipTrigger asChild>
                                    {linkBody}
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="max-w-xs text-xs leading-relaxed">
                                    {lnk.preview}
                                  </TooltipContent>
                                </Tooltip>
                              );
                            })()}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Your notes for this step</CardTitle>
                  <CardDescription>
                    Track decisions, links to documents, or follow-up items. Saved per step.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Textarea
                    value={notesDraft[step.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [step.id]: e.target.value }))
                    }
                    placeholder="e.g., Updated job description Q2 — added overnight awake-shift requirement…"
                    rows={4}
                  />
                  <Button
                    size="sm"
                    onClick={() =>
                      upsertStep.mutate({
                        step_id: step.id,
                        completed: isComplete,
                        notes: notesDraft[step.id] ?? "",
                      })
                    }
                    disabled={upsertStep.isPending}
                  >
                    Save notes
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
