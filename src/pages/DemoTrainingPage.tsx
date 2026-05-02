import { useState, useRef, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useDemo } from "@/contexts/DemoContext";
import {
  GraduationCap,
  Target,
  Calendar,
  Users,
  Award,
  CheckCircle2,
  Clock,
  ChevronRight,
  FileText,
  ArrowLeft,
  Map,
  Sparkles,
  Heart,
  Volume2,
  Loader2,
  Play,
  Building2,
  Rocket,
  Compass,
  DollarSign,
  BarChart3,
  Shield,
  UserSearch,
  FolderOpen,
  Bot,
  Mail,
  Pause,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useTourProgress } from "@/components/TourProgressBar";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { getTourConfigForRoute } from "@/config/pageTourTargets";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { toast } from "@/hooks/use-toast";
import { WelcomeOverview } from "@/components/onboarding/WelcomeOverview";

// ─── Step definitions ─────────────────────────────────────────
interface TrainingStep {
  number: number;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconColor: string;
  bgGradient: string;
  borderColor: string;
  route: string;
  features: { label: string; href: string; icon: LucideIcon; iconColor: string }[];
  ttsScript: string;
}

const TRAINING_STEPS: TrainingStep[] = [
  {
    number: 1,
    title: "Welcome & Agency Setup",
    subtitle: "Choose your provider type and configure your agency profile",
    icon: Rocket,
    iconColor: "text-pink-500",
    bgGradient: "from-pink-500/10 to-rose-500/5",
    borderColor: "border-pink-500/30",
    route: "/welcome",
    features: [
      { label: "Agency Setup Wizard", href: "/welcome", icon: Rocket, iconColor: "text-pink-500" },
      { label: "FocusOS™ Snapshot", href: "/snapshot", icon: Target, iconColor: "text-emerald-500" },
    ],
    ttsScript: `Step 1: Welcome and Agency Setup. Start here. This is your first stop when you open the app. The Agency Setup Wizard walks you through selecting your provider type, like group home, home health, or agency provider. It collects your agency name, county, and key details. Then run the FocusOS Snapshot to assess your current readiness level across domains like Rights, Health and Safety, and Administration. This creates your personalized dashboard.`,
  },
  {
    number: 2,
    title: "Your Command Center",
    subtitle: "Your daily dashboard — see everything at a glance",
    icon: Compass,
    iconColor: "text-sky-500",
    bgGradient: "from-sky-500/10 to-blue-500/5",
    borderColor: "border-sky-500/30",
    route: "/command-center",
    features: [
      { label: "Command Center Dashboard", href: "/command-center", icon: Compass, iconColor: "text-sky-500" },
      { label: "Notifications", href: "/notifications", icon: Clock, iconColor: "text-yellow-500" },
    ],
    ttsScript: `Step 2: Your Command Center. This is your daily home base. The Command Center shows your compliance score, upcoming deadlines, urgent alerts, and quick actions all in one view. Think of it as your agency's control tower. You'll see color-coded status indicators: green means compliant, yellow means attention needed, and red means urgent. Check this page every morning to know exactly what needs your focus today.`,
  },
  {
    number: 3,
    title: "Launch Plan & First 30 Days",
    subtitle: "Your step-by-step roadmap from day 1 to fully operational",
    icon: Target,
    iconColor: "text-orange-500",
    bgGradient: "from-orange-500/10 to-amber-500/5",
    borderColor: "border-orange-500/30",
    route: "/first-30-days",
    features: [
      { label: "First 30 Days Roadmap", href: "/first-30-days", icon: Target, iconColor: "text-orange-500" },
      { label: "Paperwork Playbook", href: "/paperwork-playbook", icon: FileText, iconColor: "text-amber-500" },
    ],
    ttsScript: `Step 3: Launch Plan and First 30 Days. This is your startup roadmap. The First 30 Days guide breaks down exactly what to do each week: Week 1 covers business formation and insurance. Week 2 focuses on D-O-D-D certification applications. Week 3 is staffing and training. Week 4 is your first client onboarding. The Paperwork Playbook gives you every form and template you'll need to stay organized.`,
  },
  {
    number: 4,
    title: "Compliance Essentials",
    subtitle: "Stay survey-ready with the Compliance Hub, Audit Specialist, and Site Prep",
    icon: Shield,
    iconColor: "text-rose-500",
    bgGradient: "from-rose-500/10 to-red-500/5",
    borderColor: "border-rose-500/30",
    route: "/compliance",
    features: [
      { label: "Compliance Hub", href: "/compliance", icon: Shield, iconColor: "text-rose-500" },
      { label: "Audit Specialist", href: "/digital-labor", icon: Bot, iconColor: "text-violet-500" },
      { label: "Site Prep", href: "/site-prep", icon: Target, iconColor: "text-amber-500" },
    ],
    ttsScript: `Step 4: Compliance Essentials. This is the heart of the platform. The Compliance Hub centralizes all your regulatory requirements with color-coded status tracking. It includes the Compliance Calendar for deadlines and the Certification Tracker for staff credentials. The Audit Specialist uses A-I to scan your records and flag gaps before a surveyor finds them. And Site Prep gives you a comprehensive checklist to prepare for your D-O-D-D survey visit.`,
  },
  {
    number: 5,
    title: "Operations & Finance",
    subtitle: "Billing, HR, payroll, workspace, and day-to-day agency management",
    icon: DollarSign,
    iconColor: "text-emerald-500",
    bgGradient: "from-emerald-500/10 to-green-500/5",
    borderColor: "border-emerald-500/30",
    route: "/billing",
    features: [
      { label: "Finance & Billing", href: "/billing", icon: DollarSign, iconColor: "text-emerald-500" },
      { label: "HR Hub", href: "/hr-hub", icon: Users, iconColor: "text-purple-500" },
      { label: "FocusOSHR™", href: "https://www.focusoshr.com", icon: Users, iconColor: "text-orange-500" },
      { label: "Workspace", href: "/workspace", icon: FolderOpen, iconColor: "text-cyan-500" },
    ],
    ttsScript: `Step 5: Operations and Finance. Now you're running your agency. The Finance and Billing hub handles claims, M-C-O contracts, remittances, and service code tracking. It supports all six Ohio M-C-Os including Buckeye, CareSource, and Molina. The HR Hub consolidates staffing, onboarding, certifications, and team management. FocusOS-HR is our dedicated human resources platform for deeper workforce management. The Workspace gives you a document vault, file storage, and project organization all in one place.`,
  },
  {
    number: 6,
    title: "Growth & Outreach",
    subtitle: "Scale your agency with leadership, marketing, referrals, and outreach tools",
    icon: BarChart3,
    iconColor: "text-indigo-500",
    bgGradient: "from-indigo-500/10 to-violet-500/5",
    borderColor: "border-indigo-500/30",
    route: "/sustaining-agency",
    features: [
      { label: "Leadership", href: "/leadership", icon: Compass, iconColor: "text-indigo-500" },
      { label: "Growth Playbook", href: "/sustaining-agency", icon: BarChart3, iconColor: "text-teal-500" },
      { label: "Client Acquisition", href: "/client-acquisition", icon: UserSearch, iconColor: "text-lime-500" },
      { label: "Outreach Pipeline", href: "/outreach", icon: Mail, iconColor: "text-blue-500" },
      { label: "Referral CRM", href: "/referral-management", icon: Users, iconColor: "text-pink-500" },
    ],
    ttsScript: `Step 6: Growth and Outreach. Once your agency is stable, it's time to grow. The Growth Playbook teaches you how to scale from 1 to 5 to 20 clients and beyond. Client Acquisition helps you find and onboard new individuals. The Outreach Pipeline automates your lead follow-up with email, SMS, and voice sequences. The Referral C-R-M tracks your referral sources and relationships. And the Leadership module helps you develop your management skills and build a team that can operate without you.`,
  },
  {
    number: 7,
    title: "Succession Planning",
    subtitle: "Plan your exit — sell, transfer, or close with confidence",
    icon: Heart,
    iconColor: "text-rose-400",
    bgGradient: "from-rose-400/10 to-pink-500/5",
    borderColor: "border-rose-400/30",
    route: "/succession-planning",
    features: [
      { label: "Succession Planning", href: "/succession-planning", icon: Heart, iconColor: "text-rose-400" },
    ],
    ttsScript: `Step 7: Succession Planning. Every agency owner needs an exit strategy. This module covers business valuation, leadership transition planning, sale versus closure considerations, and client transition protocols. Whether you're 5 years or 25 years from retirement, starting early protects your clients and your legacy. The platform guides you through documenting your operations so they're transferable.`,
  },
];

// ─── Step TTS Component ───────────────────────────────────────
function StepTTSButton({ script, stepNumber }: { script: string; stepNumber: number }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = useCallback(async () => {
    if (!window.speechSynthesis) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    setIsLoading(true);
    window.speechSynthesis.cancel();
    await waitForVoices();

    const utterance = createNaturalUtterance(script);
    utterance.onstart = () => { setIsLoading(false); setIsPlaying(true); };
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => { setIsLoading(false); setIsPlaying(false); };
    window.speechSynthesis.speak(utterance);
  }, [isPlaying, script]);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={(e) => { e.stopPropagation(); handleToggle(); }}
          className={cn(
            "p-1.5 rounded-full transition-colors shrink-0",
            isPlaying
              ? "text-destructive hover:bg-destructive/10"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isPlaying ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p>{isPlaying ? "Stop narration" : "Listen to step"}</p>
      </TooltipContent>
    </Tooltip>
  );
}

// ─── Main Page Component ──────────────────────────────────────
export default function DemoTrainingPage() {
  const { isDemoMode, toggleDemoMode } = useDemo();
  const navigate = useNavigate();
  const [expandedStep, setExpandedStep] = useState<number | null>(1);
  const { isActive: isTourActive, startTour, completedSteps } = useTourProgress();
  const tourConfig = getTourConfigForRoute("/demo-training");

  // Full-page TTS
  const [isFullNarrating, setIsFullNarrating] = useState(false);
  const [fullNarrationLoading, setFullNarrationLoading] = useState(false);
  const currentStepRef = useRef(0);

  const handleToggleDemo = async () => {
    await toggleDemoMode();
  };

  const narrateAllSteps = useCallback(async () => {
    if (!window.speechSynthesis) return;

    if (isFullNarrating) {
      window.speechSynthesis.cancel();
      setIsFullNarrating(false);
      return;
    }

    setFullNarrationLoading(true);
    window.speechSynthesis.cancel();
    await waitForVoices();

    const fullScript = `Welcome to App Training. This guided walkthrough will teach you how to navigate the entire platform in 7 logical steps, from setup to succession. Let's begin.\n\n` +
      TRAINING_STEPS.map(s => s.ttsScript).join("\n\n") +
      `\n\nThat completes the full app walkthrough. You can click Listen on any individual step to replay its narration. Toggle Demo Mode on to explore each feature with sample data. Happy learning!`;

    const utterance = createNaturalUtterance(fullScript);
    utterance.onstart = () => { setFullNarrationLoading(false); setIsFullNarrating(true); };
    utterance.onend = () => setIsFullNarrating(false);
    utterance.onerror = () => { setFullNarrationLoading(false); setIsFullNarrating(false); };
    window.speechSynthesis.speak(utterance);
  }, [isFullNarrating]);

  return (
    <Layout>
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-primary via-purple-600 to-accent overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="container py-8 px-4 relative">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(-1)}
                className="shrink-0 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm shrink-0">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <h1 className="text-lg sm:text-2xl md:text-3xl font-bold text-white truncate">
                    App Onboarding
                  </h1>
                </div>
                <p className="text-sm sm:text-base font-medium text-white/90">
                  Here's how to use the platform — your guided walkthrough
                </p>
                <p className="text-xs sm:text-sm text-primary-foreground/70">
                  Learn the platform in 7 steps — from setup to succession
                </p>
                <a
                  href="/learn?tab=demos"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs sm:text-sm font-semibold text-white/95 hover:text-white underline-offset-4 hover:underline"
                >
                  ← Prefer to watch first? See the Cinematic Demos
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Full Narration */}
              <Button
                onClick={narrateAllSteps}
                variant={isFullNarrating ? "destructive" : "default"}
                size="sm"
                className={cn("gap-1.5", !isFullNarrating && "bg-white text-primary hover:bg-white/90")}
                disabled={fullNarrationLoading}
              >
                {fullNarrationLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isFullNarrating ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                {isFullNarrating ? "Stop Full Walkthrough" : "Listen to Full Walkthrough"}
              </Button>

              {tourConfig && (
                <InteractiveHighlight
                  targets={tourConfig.targets}
                  featureName={tourConfig.featureName}
                />
              )}

              {!isTourActive && (
                <Button
                  onClick={() => {
                    if (!isDemoMode) handleToggleDemo();
                    startTour();
                    navigate("/snapshot");
                  }}
                  size="sm"
                  className="gap-1.5 bg-white/20 text-white border-white/30 hover:bg-white/30"
                  variant="outline"
                >
                  <Map className="h-4 w-4" />
                  Guided Tour
                </Button>
              )}

              {isTourActive && (
                <Badge className="bg-white/20 text-white border-white/30">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Tour: {completedSteps.length}/6
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress overview */}
      <div className="container py-6 space-y-6">
        {/* Step counter bar */}
        <TooltipProvider delayDuration={300}>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
            {TRAINING_STEPS.map((step) => {
              const Icon = step.icon;
              const isExpanded = expandedStep === step.number;
              return (
                <Tooltip key={step.number}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setExpandedStep(isExpanded ? null : step.number)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all whitespace-nowrap",
                        isExpanded
                          ? `${step.borderColor} bg-gradient-to-r ${step.bgGradient} shadow-sm`
                          : "border-border/50 hover:border-border hover:bg-muted/50"
                      )}
                    >
                      <span className={cn(
                        "flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold",
                        isExpanded ? "bg-foreground text-background" : "bg-muted text-muted-foreground"
                      )}>
                        {step.number}
                      </span>
                      <Icon className={cn("h-4 w-4 hidden sm:block", step.iconColor)} />
                      <span className="hidden md:inline">{step.title}</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="md:hidden">
                    <p>{step.title}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </TooltipProvider>

        {/* Steps */}
        <div className="space-y-4">
          {/* Step 0: Welcome Overview */}
          <WelcomeOverview onComplete={() => setExpandedStep(1)} />
          {TRAINING_STEPS.map((step) => {
            const Icon = step.icon;
            const isExpanded = expandedStep === step.number;

            return (
              <Card
                key={step.number}
                className={cn(
                  "transition-all duration-300 border-2 cursor-pointer",
                  isExpanded
                    ? `${step.borderColor} bg-gradient-to-br ${step.bgGradient} shadow-lg`
                    : "border-border/50 hover:border-border hover:shadow-sm"
                )}
                onClick={() => setExpandedStep(isExpanded ? null : step.number)}
              >
                <CardHeader className="pb-2 px-3 sm:px-6">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className={cn(
                        "flex items-center justify-center w-8 h-8 rounded-lg shrink-0 font-bold text-sm mt-0.5",
                        isExpanded
                          ? "bg-foreground text-background"
                          : "bg-muted text-muted-foreground"
                      )}>
                        {step.number}
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="flex items-center gap-1.5 text-sm sm:text-base leading-tight">
                          <Icon className={cn("h-4 w-4 shrink-0", step.iconColor)} />
                          <span>{step.title}</span>
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm mt-0.5 line-clamp-2">
                          {step.subtitle}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 mt-0.5">
                      <StepTTSButton script={step.ttsScript} stepNumber={step.number} />
                      <ChevronRight className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform",
                        isExpanded && "rotate-90"
                      )} />
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="pt-2 pb-5" onClick={(e) => e.stopPropagation()}>
                    {/* TTS Script text */}
                    <div className="mb-5 p-4 rounded-lg bg-background/60 border border-border/50 text-sm text-foreground leading-relaxed">
                      {step.ttsScript.replace(`Step ${step.number}: `, "")}
                    </div>

                    {/* Feature links */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {step.features.map((feature) => {
                        const FIcon = feature.icon;
                        const isExternal = feature.href.startsWith("http");
                        return isExternal ? (
                          <a
                            key={feature.href}
                            href={feature.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-background/50 hover:bg-background hover:shadow-sm transition-all text-left group"
                          >
                            <div className="p-2 rounded-lg bg-muted shrink-0">
                              <FIcon className={cn("h-4 w-4", feature.iconColor)} />
                            </div>
                            <span className="text-sm font-medium group-hover:text-foreground">
                              {feature.label}
                            </span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        ) : (
                          <button
                            key={feature.href}
                            onClick={() => navigate(feature.href)}
                            className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-background/50 hover:bg-background hover:shadow-sm transition-all text-left group"
                          >
                            <div className="p-2 rounded-lg bg-muted shrink-0">
                              <FIcon className={cn("h-4 w-4", feature.iconColor)} />
                            </div>
                            <span className="text-sm font-medium group-hover:text-foreground">
                              {feature.label}
                            </span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        );
                      })}
                    </div>

                    {/* Go to step CTA */}
                    <div className="mt-4 flex justify-end">
                      <Button
                        size="sm"
                        className="gap-1.5"
                        onClick={() => navigate(step.route)}
                      >
                        Go to {step.title.split(" & ")[0]}
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <Card className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-accent/10 border-purple-500/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-primary/20">
                  <Heart className="h-10 w-10 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-foreground via-purple-400 to-primary bg-clip-text text-transparent">
                    Ready to Get Started?
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Follow the steps above in order, or jump to any section you need.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => navigate("/welcome")}
                  className="border-purple-500/30 hover:bg-purple-500/10 text-sm"
                >
                  <Rocket className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Start </span>Setup
                </Button>
                <Button
                  onClick={() => navigate("/command-center")}
                  className="bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90 text-sm"
                >
                  <Compass className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Open </span>Command Center
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
