import { useMemo, useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSitePrepProgress } from "@/hooks/useSitePrepProgress";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { AIAssistant } from "@/components/AIAssistant";
import { ReviewCountdown } from "@/components/ReviewCountdown";
import { SnapshotPDFExport } from "@/components/SnapshotPDFExport";
import { SuccessJourney } from "@/components/SuccessJourney";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { DemoDataSummaryDashboard } from "@/components/DemoDataSummaryDashboard";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { SubscriptionStatusCard } from "@/components/SubscriptionStatusCard";
import { ColorfulMetricsDashboard } from "@/components/dashboard/ColorfulMetricsDashboard";
import { PageTooltipOverlay, RestartTooltipsButton } from "@/components/PageTooltipOverlay";
import { AIDenialAnalysis } from "@/components/billable/AIDenialAnalysis";
import { RealTimeClaimTracker } from "@/components/billable/RealTimeClaimTracker";
import { ScheduledBillingDigests } from "@/components/billable/ScheduledBillingDigests";
import { ClaimAppealsWorkflow } from "@/components/billable/ClaimAppealsWorkflow";
import { BillingPushNotifications } from "@/components/billable/BillingPushNotifications";
import { EVVReconciliationTool } from "@/components/billable/EVVReconciliationTool";
import { DenialPreventionAlerts } from "@/components/billable/DenialPreventionAlerts";
import { RevenueRecoveryDashboard } from "@/components/billable/RevenueRecoveryDashboard";
import { DashboardTTSInstructions } from "@/components/DashboardTTSInstructions";
import { useDemo, demoSnapshotResults, demoSitePrepProgress, demoTrainingStatuses } from "@/contexts/DemoContext";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { useProviderType } from "@/hooks/useProviderType";
import { RoleBasedOnboardingWizard } from "@/components/onboarding/RoleBasedOnboardingWizard";
import { TodayDigestWidget } from "@/components/dashboard/TodayDigestWidget";
import { PushNotificationPrefs } from "@/components/dashboard/PushNotificationPrefs";
import { QuickStatsWidget } from "@/components/dashboard/QuickStatsWidget";
import { MiniCalendarWidget } from "@/components/dashboard/MiniCalendarWidget";
import { HowItWorksTTSBanner } from "@/components/dashboard/HowItWorksTTSBanner";
import { SmartActionItems } from "@/components/dashboard/SmartActionItems";
import { DashboardTour } from "@/components/DashboardTour";
import {
  SitePrepItemState,
  StaffTrainingStatus,
  LogEntry,
  StaffMember,
  sitePrepItems,
  sampleStaff,
  trainingRequirements,
} from "@/complianceModels";
import {
  domains,
  getRecommendation,
  TrafficLight,
} from "@/complianceContent";
import {
  ClipboardCheck,
  GraduationCap,
  FileText,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Calendar,
  Users,
  TrendingUp,
  Building2,
  Shield,
  Crown,
  Star,
  Printer,
  RotateCcw,
  FlaskConical,
  Brain,
  Activity,
  Mail,
  LayoutDashboard,
  Gavel,
  BellRing,
  FileCheck,
  PlayCircle,
  Scale,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  DollarSign,
} from "lucide-react";
import { format, differenceInDays, isPast, parseISO } from "date-fns";

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

const statusConfig = {
  green: {
    label: "On Track",
    bgClass: "bg-gradient-to-br from-emerald-500/15 to-teal-500/10",
    textClass: "text-emerald-400",
    borderClass: "border-emerald-500/40",
    badgeClass: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25",
    iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600",
  },
  yellow: {
    label: "Needs Attention",
    bgClass: "bg-gradient-to-br from-amber-500/15 to-orange-500/10",
    textClass: "text-amber-400",
    borderClass: "border-amber-500/40",
    badgeClass: "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25",
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-600",
  },
  red: {
    label: "Action Required",
    bgClass: "bg-gradient-to-br from-rose-500/15 to-pink-500/10",
    textClass: "text-rose-400",
    borderClass: "border-rose-500/40",
    badgeClass: "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25",
    iconBg: "bg-gradient-to-br from-rose-500 to-pink-600",
  },
};

type ResultsMap = Record<string, TrafficLight>;

export default function CommandDashboard() {
  const [quickActionsOpen, setQuickActionsOpen] = useState(true);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [pushNotifVisible, setPushNotifVisible] = useState(true);
  const { itemStates: sitePrepStates, refetch: refetchSitePrep } = useSitePrepProgress();
  const [trainingStatuses] = useLocalStorage<StaffTrainingStatus[]>("trainingStatuses", []);
  const [logs] = useLocalStorage<LogEntry[]>("complianceLogs", []);
  const [customStaff] = useLocalStorage<StaffMember[]>("staffMembers", sampleStaff);
  const { providerType, isLoading: isProviderLoading, refetch: refetchProvider } = useProviderType();
  
  // Live clock
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Force refetch site prep on visibility change (fixes iOS PWA stale data)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refetchSitePrep();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    // Also refetch on mount after a small delay to ensure auth is ready
    const mountTimeout = setTimeout(() => refetchSitePrep(), 100);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearTimeout(mountTimeout);
    };
  }, [refetchSitePrep]);
  
  // Auto-show role-based wizard for users without a provider type
  useEffect(() => {
    if (!isProviderLoading && !providerType) {
      // Small delay to let the page render first
      const t = setTimeout(() => setWizardOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [isProviderLoading, providerType]);

  // Demo mode
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const showDemoData = isDemoMode && settings.showAnalytics;
  
  // Demo instruction TTS
  const [isDemoInstructionSpeaking, setIsDemoInstructionSpeaking] = useState(false);
  
  const DEMO_INSTRUCTION_TTS_SCRIPT = `Welcome to the FocusOS Command Center. This is your central hub for managing all compliance activities.

To see sample data and explore all features, activate Demo Mode by clicking the flask icon in the top header. Look for the chemistry flask icon next to the menu. When Demo Mode is active, the banner turns green and you'll see pre-populated billing metrics, site prep progress, and training data.

In Demo Mode, you can explore the Overview tab with compliance status across all domains. The Live Claims tab tracks billing submissions in real-time. The E-V-V tab helps reconcile electronic visit verification data. Appeals manages claim disputes. A-I Analysis provides intelligent insights on billing patterns. Digests shows scheduled reports. And Alerts keeps you informed.

The Quick Actions section provides shortcuts to Site Prep, Training Matrix, Game Plan, and other essential tools. The traffic light system shows green for on-track items, yellow for attention needed, and red for urgent issues.

To exit Demo Mode, simply click the X button on the green demo banner. Your real data will remain untouched.`;

  const speakDemoInstruction = async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isDemoInstructionSpeaking) {
      window.speechSynthesis.cancel();
      setIsDemoInstructionSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(DEMO_INSTRUCTION_TTS_SCRIPT);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => setIsDemoInstructionSpeaking(true);
    utterance.onend = () => setIsDemoInstructionSpeaking(false);
    utterance.onerror = () => setIsDemoInstructionSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Cleanup TTS on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);
  
  // Snapshot results from localStorage
  const [snapshotResults, setSnapshotResults] = useState<ResultsMap | null>(null);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);
  
  useEffect(() => {
    const savedResults = localStorage.getItem("complianceResults");
    const savedDate = localStorage.getItem("snapshotDate");
    
    // If demo mode is off, only show real user data (never show demo data)
    if (!isDemoMode) {
      // Always clear snapshot when demo mode is off - user should take the assessment themselves
      setSnapshotResults(null);
      setSnapshotDate(null);
      return;
    }
    
    // Demo mode is on - show real data if available, otherwise show demo data
    // Handle "db-synced" marker which indicates data is in database, not localStorage
    if (savedResults && savedResults !== "db-synced") {
      try {
        setSnapshotResults(JSON.parse(savedResults));
        setSnapshotDate(savedDate || null);
      } catch (e) {
        console.warn("Failed to parse complianceResults:", e);
        setSnapshotResults(null);
        setSnapshotDate(null);
      }
    } else if (showDemoData) {
      setSnapshotResults(demoSnapshotResults as ResultsMap);
      setSnapshotDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
    } else {
      setSnapshotResults(null);
      setSnapshotDate(null);
    }
  }, [isDemoMode, showDemoData]);
  
  const clearSnapshot = () => {
    localStorage.removeItem("complianceResults");
    localStorage.removeItem("complianceAnswers");
    localStorage.removeItem("snapshotDate");
    setSnapshotResults(null);
    setSnapshotDate(null);
  };
  
  const formattedSnapshotDate = snapshotDate 
    ? format(parseISO(snapshotDate), "MMMM d, yyyy")
    : null;

  // Use demo data for site prep if no real data and demo mode is on
  const effectiveSitePrepStates = sitePrepStates.length > 0 
    ? sitePrepStates 
    : (showDemoData ? demoSitePrepProgress.map(p => ({ itemId: p.itemId, status: p.status, notes: p.notes || "" })) : []);

  // Calculate site prep progress
  const sitePrepStats = useMemo(() => {
    const completed = effectiveSitePrepStates.filter(s => s.status === "done").length;
    const inProgress = effectiveSitePrepStates.filter(s => s.status === "in_progress").length;
    const total = sitePrepItems.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, inProgress, total, percentage };
  }, [effectiveSitePrepStates]);

  // Use demo training data if no real data
  const effectiveTrainingStatuses = trainingStatuses.length > 0
    ? trainingStatuses
    : (showDemoData ? demoTrainingStatuses.map(t => ({
        staffId: t.staffId,
        trainingId: t.trainingId,
        completedOn: t.completedOn,
        expiresOn: t.expiresOn,
      })) : []);

  // Calculate training stats
  const trainingStats = useMemo(() => {
    const today = new Date();
    let current = 0;
    let expiringSoon = 0;
    let expired = 0;

    effectiveTrainingStatuses.forEach(status => {
      if (status.expiresOn) {
        const expDate = parseISO(status.expiresOn);
        const daysUntil = differenceInDays(expDate, today);
        if (isPast(expDate)) {
          expired++;
        } else if (daysUntil <= 30) {
          expiringSoon++;
          current++;
        } else {
          current++;
        }
      }
    });

    const totalRequired = customStaff.length * trainingRequirements.filter(t => 
      t.appliesToRoles.some(r => customStaff.some(s => s.role === r || r === "DSP"))
    ).length;

    return { current, expiringSoon, expired, total: totalRequired };
  }, [effectiveTrainingStatuses, customStaff]);

  // Recent logs
  const recentLogs = useMemo(() => {
    return [...logs]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  }, [logs]);

  // Check if Compliance Calendar is "completed" (user has visited/configured it)
  // NOTE: We keep this reactive via an in-app event + focus listener so it updates
  // immediately when the user returns from the calendar.
  const getCalendarCompleted = () => {
    const raw = localStorage.getItem("calendarVisited");
    if (!raw) return false;
    if (raw === "true") return true; // legacy format
    try {
      return JSON.parse(raw) === true;
    } catch {
      return false;
    }
  };

  const [calendarCompleted, setCalendarCompleted] = useState<boolean>(() => getCalendarCompleted());
  const [calendarDbCompleted, setCalendarDbCompleted] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => setCalendarCompleted(getCalendarCompleted());

    // When the user comes back to the tab / page
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === 'visible') sync();
    });

    // Custom app event fired from the calendar page
    window.addEventListener("calendarVisited", sync as EventListener);

    // Works across tabs/windows
    window.addEventListener("storage", (e) => {
      if (e.key === "calendarVisited") sync();
    });

    // iOS PWA: sync immediately on mount
    sync();

    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("calendarVisited", sync as EventListener);
    };
  }, []);

  // Fallback: if the user has already used the calendar (events exist), consider it completed.
  // This covers users who completed it before we introduced the localStorage tracking.
  const checkCalendarDb = useCallback(async () => {
    try {
      const { count, error } = await supabase
        .from("compliance_events")
        .select("id", { count: "exact", head: true });

      if (error) return;
      if ((count ?? 0) > 0) setCalendarDbCompleted(true);
    } catch {
      // ignore (unauthenticated or network)
    }
  }, []);

  useEffect(() => {
    checkCalendarDb();
    
    // Also refetch on visibility change (iOS PWA fix)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkCalendarDb();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkCalendarDb]);
  
  const quickActions = [
    { href: "/site-prep", label: "Site Prep Checklist", icon: ClipboardCheck, gradient: "from-blue-500 to-indigo-600", shadow: "shadow-blue-500/30", completed: sitePrepStats.percentage === 100 },
    { href: "/training", label: "Training Matrix", icon: GraduationCap, gradient: "from-emerald-500 to-teal-600", shadow: "shadow-emerald-500/30" },
    { href: "/logs", label: "Add Log Entry", icon: FileText, gradient: "from-purple-500 to-violet-600", shadow: "shadow-purple-500/30" },
    { href: "/training-videos", label: "Training Video Library", icon: PlayCircle, gradient: "from-pink-500 to-rose-600", shadow: "shadow-pink-500/30" },
    { href: "/evaluate", label: "AI Idea Evaluator", icon: Lightbulb, gradient: "from-amber-400 to-orange-500", shadow: "shadow-amber-500/30" },
    { href: "/dodd-changes", label: "DODD Rule Changes", icon: Scale, gradient: "from-orange-500 to-red-600", shadow: "shadow-orange-500/30" },
    { href: "/onboarding", label: "Staff Onboarding", icon: Users, gradient: "from-teal-500 to-cyan-600", shadow: "shadow-teal-500/30" },
    { href: "/calendar", label: "Compliance Calendar", icon: Calendar, gradient: "from-indigo-500 to-purple-600", shadow: "shadow-indigo-500/30", completed: calendarCompleted || calendarDbCompleted },
  ];

  // Risk assessment summary
  const riskLevel = trainingStats.expired > 0 || sitePrepStats.percentage < 50 
    ? "high" 
    : trainingStats.expiringSoon > 2 || sitePrepStats.percentage < 80 
    ? "medium" 
    : "low";

  return (
    <Layout>
      <RoleBasedOnboardingWizard 
        open={wizardOpen} 
        onOpenChange={setWizardOpen} 
        onComplete={refetchProvider} 
      />
      <PageTooltipOverlay pageId="dashboard" />
      <DashboardTour />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 1: HEADER - Welcome & Context
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="flex flex-col gap-2 mb-6" data-tour="command-center">
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2">
                <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground">
                  FocusOS Command Center
                </h1>
                <RestartTooltipsButton pageId="dashboard" />
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-3 mt-1 text-xs sm:text-sm">
                <p className="text-muted-foreground">
                  {format(new Date(), "EEE, MMM d")}
                  <span className="hidden sm:inline">, {format(new Date(), "yyyy")}</span>
                </p>
                <span className="text-muted-foreground/50">•</span>
                <div className="flex items-center gap-1 sm:gap-1.5 text-muted-foreground">
                  <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="font-mono tabular-nums">
                    {format(currentTime, "h:mm:ss a")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DemoModeActivationTip 
            description="sample billing metrics, compliance data, and operational tools"
            onTTSClick={speakDemoInstruction}
            isTTSSpeaking={isDemoInstructionSpeaking}
            className="mb-6"
          />
          <DashboardTTSInstructions />
          <HowItWorksTTSBanner />
          <DemoDataSummaryDashboard variant="full" className="mb-6" />

          {/* ═══════════════════════════════════════════════════════════════════
              TODAY'S PRIORITIES - Daily Digest + Push Notifications
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <TodayDigestWidget />
            {pushNotifVisible ? (
              <PushNotificationPrefs onVisibilityChange={setPushNotifVisible} />
            ) : (
              <MiniCalendarWidget />
            )}
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              SMART ACTION ITEMS - Deadline-based priorities
          ═══════════════════════════════════════════════════════════════════ */}
          <SmartActionItems />

          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 2: YOUR JOURNEY - The Roadmap to Success
          ═══════════════════════════════════════════════════════════════════ */}
          <div className="mb-8" data-tour="command-journey">
            <SuccessJourney variant="full" />
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 3: CURRENT STATUS - Risk Assessment at a Glance
          ═══════════════════════════════════════════════════════════════════ */}
          <Card className={cn(
            "mb-6 border-0 shadow-lg overflow-hidden",
            riskLevel === "high" ? "bg-gradient-to-br from-rose-500/10 to-pink-500/5" :
            riskLevel === "medium" ? "bg-gradient-to-br from-amber-500/10 to-orange-500/5" :
            "bg-gradient-to-br from-emerald-500/10 to-teal-500/5"
          )}>
            <div className={cn(
              "h-1",
              riskLevel === "high" ? "bg-gradient-to-r from-rose-500 to-pink-500" :
              riskLevel === "medium" ? "bg-gradient-to-r from-amber-500 to-orange-500" :
              "bg-gradient-to-r from-emerald-500 to-teal-500"
            )} />
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className={cn(
                  "w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg",
                  riskLevel === "high" ? "bg-gradient-to-br from-rose-500 to-pink-600" :
                  riskLevel === "medium" ? "bg-gradient-to-br from-amber-500 to-orange-600" :
                  "bg-gradient-to-br from-emerald-500 to-teal-600"
                )}>
                  {riskLevel === "high" ? (
                    <AlertTriangle className="h-7 w-7 text-white" />
                  ) : riskLevel === "medium" ? (
                    <Clock className="h-7 w-7 text-white" />
                  ) : (
                    <CheckCircle2 className="h-7 w-7 text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className={cn(
                    "font-semibold text-lg",
                    riskLevel === "high" ? "text-rose-400" :
                    riskLevel === "medium" ? "text-amber-400" :
                    "text-emerald-400"
                  )}>
                    {riskLevel === "high" ? "Action Required: Elevated Risk" :
                     riskLevel === "medium" ? "Attention Needed: Moderate Risk" :
                     "Looking Good: Low Risk"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {riskLevel === "high" 
                      ? "Current gaps could lead to citations, financial penalties, or staff burnout. Address red items first."
                      : riskLevel === "medium"
                      ? "Some areas need attention to maintain compliance and quality of care. Review yellow items."
                      : "Your compliance posture supports quality care and reduces survey risk. Keep up the good work!"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 4: YOUR ASSESSMENT - Snapshot Results or Start CTA
          ═══════════════════════════════════════════════════════════════════ */}
          {snapshotResults && (
            <Card className="mb-6 border-2 border-accent/30" data-demo="snapshot-card">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Shield className="h-5 w-5 text-accent flex-shrink-0" />
                      <span className="truncate">Your FocusOS Snapshot</span>
                    </CardTitle>
                    {formattedSnapshotDate && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Taken on {formattedSnapshotDate}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <SnapshotPDFExport results={snapshotResults} snapshotDate={snapshotDate} />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" className="h-8 w-8" asChild>
                          <Link to="/snapshot">
                            <RotateCcw className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Retake</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
                  {domains.map(domain => {
                    const status = snapshotResults[domain.id] || "red";
                    const config = statusConfig[status];
                    const Icon = iconMap[domain.scaleKey] || Building2;
                    
                    return (
                      <div 
                        key={domain.id}
                        className={cn(
                          "p-4 rounded-xl border-0 shadow-md transition-all hover:scale-105 hover:shadow-lg",
                          config.bgClass
                        )}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <div className={cn("p-1.5 rounded-lg", config.iconBg)}>
                            <Icon className="h-4 w-4 text-white" />
                          </div>
                          <span className="font-semibold text-sm text-foreground">{domain.scaleKey}</span>
                        </div>
                        <Badge className={config.badgeClass}>
                          {config.label}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
                <p className="text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4 inline mr-1" />
                  This is a conversation starter, not a formal audit. Use it to guide discussions with your team.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions - Collapsible */}
          <Collapsible open={quickActionsOpen} onOpenChange={setQuickActionsOpen} className="mb-6" data-demo="quick-actions-section" data-tour="quick-actions">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-foreground">Quick Actions</h2>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
                  {quickActionsOpen ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      <span className="text-sm">Minimize</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      <span className="text-sm">Expand</span>
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickActions.map((action, idx) => (
                  <Link key={action.href} to={action.href} data-demo={idx === 0 ? "quick-action" : undefined}>
                    <Card className={cn(
                      "transition-all cursor-pointer h-full border-0 shadow-lg relative",
                      action.completed 
                        ? "opacity-60 grayscale hover:opacity-80 hover:grayscale-0" 
                        : "hover:scale-105",
                      action.shadow
                    )}>
                      {action.completed && (
                        <Badge className="absolute -top-2 -right-2 bg-traffic-green text-white text-xs shadow-md z-10">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Done
                        </Badge>
                      )}
                      <CardContent className="p-4 flex flex-col items-center text-center">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center mb-3 bg-gradient-to-br",
                          action.gradient
                        )}>
                          <action.icon className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{action.label}</span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-tour="command-metrics">
            {/* Review Countdown */}
            <ReviewCountdown />
            
            {/* Site Prep Progress */}
            <Card data-demo="site-prep-card" className="overflow-hidden border-0 shadow-lg">
              <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
              <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                    <ClipboardCheck className="h-4 w-4 text-white" />
                  </div>
                  Site Prep Readiness
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                      style={{ width: `${sitePrepStats.percentage}%` }}
                    />
                  </div>
                  <span className="text-2xl font-bold text-foreground">
                    {sitePrepStats.percentage}%
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    {sitePrepStats.completed} done
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    {sitePrepStats.inProgress} active
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground" />
                    {sitePrepStats.total - sitePrepStats.completed - sitePrepStats.inProgress} left
                  </span>
                </div>
                <Link to="/site-prep">
                  <Button variant="outline" size="sm" className="w-full mt-4 hover:bg-blue-500/10 hover:border-blue-500/50">
                    View Checklist
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Training Status */}
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
                    <GraduationCap className="h-4 w-4 text-white" />
                  </div>
                  Training Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                      <span className="text-sm">Current</span>
                    </div>
                    <Badge variant="outline" className="bg-traffic-green/10 text-traffic-green border-traffic-green/30">
                      {trainingStats.current}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-traffic-yellow" />
                      <span className="text-sm">Expiring Soon</span>
                    </div>
                    <Badge variant="outline" className="bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow/30">
                      {trainingStats.expiringSoon}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-traffic-red" />
                      <span className="text-sm">Expired</span>
                    </div>
                    <Badge variant="outline" className="bg-traffic-red/10 text-traffic-red border-traffic-red/30">
                      {trainingStats.expired}
                    </Badge>
                  </div>
                </div>
                <Link to="/training">
                  <Button variant="outline" size="sm" className="w-full mt-4">
                    View Matrix
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Activity Summary */}
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="h-1 bg-gradient-to-r from-purple-500 to-violet-500" />
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600">
                    <TrendingUp className="h-4 w-4 text-white" />
                  </div>
                  Activity Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Total Logs</span>
                    </div>
                    <span className="font-semibold">{logs.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Staff Tracked</span>
                    </div>
                    <span className="font-semibold">{customStaff.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">This Week</span>
                    </div>
                    <span className="font-semibold">
                      {logs.filter(l => differenceInDays(new Date(), parseISO(l.date)) <= 7).length} logs
                    </span>
                  </div>
                </div>
                <Link to="/logs">
                  <Button variant="outline" size="sm" className="w-full mt-4">
                    View All Logs
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 6: RECENT ACTIVITY - What's Been Happening
          ═══════════════════════════════════════════════════════════════════ */}
          <Card className="mb-8" data-tour="command-activity">
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {recentLogs.length > 0 ? (
                <div className="space-y-3">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary">{log.type}</Badge>
                          <span className="text-sm text-muted-foreground">{log.location}</span>
                        </div>
                        <p className="text-sm text-foreground mt-1 truncate">{log.notes}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(parseISO(log.date), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No logs yet</p>
                  <Link to="/logs">
                    <Button variant="outline" size="sm" className="mt-3">
                      Add Your First Log
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 7: BILLING TOOLS - Advanced Features (Collapsible)
          ═══════════════════════════════════════════════════════════════════ */}
          <Collapsible className="mb-6">
            <div className="flex items-center justify-between mb-3 gap-2">
              <h2 className="text-lg font-semibold text-foreground truncate">Billing & Claims</h2>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
                      <ChevronDown className="h-4 w-4" />
                      <span className="text-sm">Expand</span>
                    </Button>
                  </CollapsibleTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Expand Billing Tools</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <CollapsibleContent>
              <Tabs defaultValue="claims" className="mb-4">
                <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="claims" className="gap-1">
                        <Activity className="w-4 h-4" />
                        <span className="hidden sm:inline">Claims</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>Claims Tracker</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="evv" className="gap-1">
                        <FileCheck className="w-4 h-4" />
                        <span className="hidden sm:inline">EVV</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>EVV Reconciliation</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="appeals" className="gap-1">
                        <Gavel className="w-4 h-4" />
                        <span className="hidden sm:inline">Appeals</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>Claim Appeals</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="prevention" className="gap-1">
                        <ShieldAlert className="w-4 h-4" />
                        <span className="hidden sm:inline">Prevention</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>Denial Prevention Alerts</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="recovery" className="gap-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="hidden sm:inline">Recovery</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>Revenue Recovery Dashboard</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="analysis" className="gap-1">
                        <Brain className="w-4 h-4" />
                        <span className="hidden sm:inline">AI Analysis</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>AI Denial Analysis</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="digests" className="gap-1">
                        <Mail className="w-4 h-4" />
                        <span className="hidden sm:inline">Digests</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>Billing Digests</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <TabsTrigger value="alerts" className="gap-1">
                        <BellRing className="w-4 h-4" />
                        <span className="hidden sm:inline">Alerts</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent><p>Push Notifications</p></TooltipContent>
                  </Tooltip>
                </TabsList>
                
                <TabsContent value="claims">
                  <RealTimeClaimTracker />
                </TabsContent>
                
                <TabsContent value="evv">
                  <EVVReconciliationTool />
                </TabsContent>
                
                <TabsContent value="appeals">
                  <ClaimAppealsWorkflow />
                </TabsContent>
                
                <TabsContent value="prevention">
                  <DenialPreventionAlerts />
                </TabsContent>
                
                <TabsContent value="recovery">
                  <RevenueRecoveryDashboard />
                </TabsContent>
                
                <TabsContent value="analysis">
                  <AIDenialAnalysis />
                </TabsContent>
                
                <TabsContent value="digests">
                  <ScheduledBillingDigests />
                </TabsContent>
                
                <TabsContent value="alerts">
                  <BillingPushNotifications />
                </TabsContent>
              </Tabs>
            </CollapsibleContent>
          </Collapsible>

          {/* ═══════════════════════════════════════════════════════════════════
              SECTION 8: SUBSCRIPTION STATUS - Your Plan
          ═══════════════════════════════════════════════════════════════════ */}
          <SubscriptionStatusCard />
        </div>
      </div>

      {/* AI Assistant */}
      <AIAssistant 
        context={{
          sitePrepProgress: sitePrepStats.percentage,
          trainingStatus: { 
            current: trainingStats.current, 
            expiring: trainingStats.expiringSoon, 
            expired: trainingStats.expired 
          },
          recentLogs: logs.length,
        }}
      />
    </Layout>
  );
}
