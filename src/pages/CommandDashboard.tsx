import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSitePrepProgress } from "@/hooks/useSitePrepProgress";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { AIAssistant } from "@/components/AIAssistant";
import { SnapshotPDFExport } from "@/components/SnapshotPDFExport";
import { SuccessJourney } from "@/components/SuccessJourney";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { DemoDataSummaryDashboard } from "@/components/DemoDataSummaryDashboard";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { SubscriptionStatusCard } from "@/components/SubscriptionStatusCard";
import { PageTooltipOverlay, RestartTooltipsButton } from "@/components/PageTooltipOverlay";
import { DashboardTTSInstructions } from "@/components/DashboardTTSInstructions";
import { useDemo, demoSnapshotResults } from "@/contexts/DemoContext";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { useProviderType } from "@/hooks/useProviderType";
import { RoleBasedOnboardingWizard } from "@/components/onboarding/RoleBasedOnboardingWizard";
import { TodayDigestWidget } from "@/components/dashboard/TodayDigestWidget";
import { PushNotificationPrefs } from "@/components/dashboard/PushNotificationPrefs";
import { MiniCalendarWidget } from "@/components/dashboard/MiniCalendarWidget";
import { HowItWorksTTSBanner } from "@/components/dashboard/HowItWorksTTSBanner";
import { SmartActionItems } from "@/components/dashboard/SmartActionItems";
import { DashboardTour } from "@/components/DashboardTour";
import { RiskAssessmentCard } from "@/components/dashboard/RiskAssessmentCard";
import { StatsGridWidget, useComplianceStats } from "@/components/dashboard/StatsGridWidget";
import { BillingToolsWidget } from "@/components/dashboard/BillingToolsWidget";
import { RecentActivityWidget } from "@/components/dashboard/RecentActivityWidget";
import { GettingStartedChecklist } from "@/components/dashboard/GettingStartedChecklist";
import { NotificationCenter } from "@/components/dashboard/NotificationCenter";
import { DODDSearch } from "@/components/DODDSearch";
import { FocusStatusWidget } from "@/components/dashboard/FocusStatusWidget";
import { motion } from "framer-motion";
import {
  sitePrepItems,
} from "@/complianceModels";
import {
  domains,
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
  Building2,
  Shield,
  Crown,
  Star,
  RotateCcw,
  FlaskConical,
  PlayCircle,
  Scale,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  Settings2,
  TrendingUp,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { CommandCenterWalkthroughBanner } from "@/components/dashboard/CommandCenterWalkthroughBanner";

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
    badgeClass: "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25",
    iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600",
  },
  yellow: {
    label: "Needs Attention",
    bgClass: "bg-gradient-to-br from-amber-500/15 to-orange-500/10",
    badgeClass: "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25",
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-600",
  },
  red: {
    label: "Action Required",
    bgClass: "bg-gradient-to-br from-rose-500/15 to-pink-500/10",
    badgeClass: "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25",
    iconBg: "bg-gradient-to-br from-rose-500 to-pink-600",
  },
};

type ResultsMap = Record<string, TrafficLight>;

// Stagger animation container
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] as const } },
};

export default function CommandDashboard() {
  const [quickActionsOpen, setQuickActionsOpen] = useState(true);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [pushNotifVisible, setPushNotifVisible] = useState(true);
  const [activeTab, setActiveTab] = useLocalStorage("command-center-tab", "overview");
  const { itemStates: sitePrepStates, refetch: refetchSitePrep } = useSitePrepProgress();
  const { providerType, isLoading: isProviderLoading, refetch: refetchProvider } = useProviderType();
  const { riskLevel, sitePrepStats } = useComplianceStats();

  // Live clock
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Force refetch site prep on visibility change
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refetchSitePrep();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    const mountTimeout = setTimeout(() => refetchSitePrep(), 100);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearTimeout(mountTimeout);
    };
  }, [refetchSitePrep]);

  // Auto-show role-based wizard for users without a provider type
  useEffect(() => {
    if (!isProviderLoading && !providerType) {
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

  const DEMO_INSTRUCTION_TTS_SCRIPT = `Welcome to the FocusOS Command Center. This is your central hub for managing all compliance activities. To see sample data and explore all features, activate Demo Mode by clicking the flask icon in the top header.`;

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

  useEffect(() => {
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  // Snapshot results
  const [snapshotResults, setSnapshotResults] = useState<ResultsMap | null>(null);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);

  useEffect(() => {
    const savedResults = localStorage.getItem("complianceResults");
    const savedDate = localStorage.getItem("snapshotDate");

    if (!isDemoMode) {
      setSnapshotResults(null);
      setSnapshotDate(null);
      return;
    }

    if (savedResults && savedResults !== "db-synced") {
      try {
        setSnapshotResults(JSON.parse(savedResults));
        setSnapshotDate(savedDate || null);
      } catch {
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

  const formattedSnapshotDate = snapshotDate
    ? format(parseISO(snapshotDate), "MMMM d, yyyy")
    : null;

  // Calendar completion check
  const [calendarCompleted, setCalendarCompleted] = useState<boolean>(() => {
    const raw = localStorage.getItem("calendarVisited");
    if (!raw) return false;
    if (raw === "true") return true;
    try { return JSON.parse(raw) === true; } catch { return false; }
  });
  const [calendarDbCompleted, setCalendarDbCompleted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const raw = localStorage.getItem("calendarVisited");
      setCalendarCompleted(raw === "true" || (raw ? JSON.parse(raw) === true : false));
    };
    window.addEventListener("focus", sync);
    window.addEventListener("calendarVisited", sync as EventListener);
    window.addEventListener("storage", (e) => { if (e.key === "calendarVisited") sync(); });
    sync();
    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("calendarVisited", sync as EventListener);
    };
  }, []);

  const checkCalendarDb = useCallback(async () => {
    try {
      const { count, error } = await supabase.from("compliance_events").select("id", { count: "exact", head: true });
      if (!error && (count ?? 0) > 0) setCalendarDbCompleted(true);
    } catch {}
  }, []);

  useEffect(() => {
    checkCalendarDb();
    const handleVisibility = () => { if (document.visibilityState === 'visible') checkCalendarDb(); };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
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

  return (
    <Layout>
      <RoleBasedOnboardingWizard open={wizardOpen} onOpenChange={setWizardOpen} onComplete={refetchProvider} />
      <PageTooltipOverlay pageId="dashboard" />
      <DashboardTour />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl space-y-6">

          {/* ─── HEADER ─── */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-2"
            data-tour="command-center"
          >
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
                  <span className="font-mono tabular-nums">{format(currentTime, "h:mm:ss a")}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* First-visit walkthrough (replaces old Pathway "How to complete" block) */}
          <CommandCenterWalkthroughBanner />

          {/* Demo banners */}
          <DemoModeActivationTip
            description="sample billing metrics, compliance data, and operational tools"
            onTTSClick={speakDemoInstruction}
            isTTSSpeaking={isDemoInstructionSpeaking}
          />
          <DashboardTTSInstructions />
          <HowItWorksTTSBanner />
          <DemoDataSummaryDashboard variant="full" />



          {/* ─── ASK DODD SEARCH ─── */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.35 }}>
            <DODDSearch />
          </motion.div>

          {/* ─── GETTING STARTED (always visible above tabs) ─── */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.35 }}>
            <GettingStartedChecklist />
          </motion.div>

          {/* ─── QUICK ACTIONS ─── */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.35 }}>
            <Collapsible open={quickActionsOpen} onOpenChange={setQuickActionsOpen} data-demo="quick-actions-section" data-tour="quick-actions">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Quick Actions</h2>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
                    {quickActionsOpen ? <><ChevronUp className="h-4 w-4" /><span className="text-sm">Minimize</span></> : <><ChevronDown className="h-4 w-4" /><span className="text-sm">Expand</span></>}
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent>
                <motion.div
                  className="grid grid-cols-2 md:grid-cols-4 gap-4"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                >
                  {quickActions.map((action, idx) => (
                    <motion.div key={action.href} variants={staggerItem}>
                      <Link to={action.href} data-demo={idx === 0 ? "quick-action" : undefined}>
                        <Card className={cn(
                          "transition-all duration-200 cursor-pointer h-full border-0 shadow-lg relative group",
                          action.completed ? "opacity-60 grayscale hover:opacity-80 hover:grayscale-0" : "hover:scale-105 hover:shadow-xl",
                          action.shadow
                        )}>
                          {action.completed && (
                            <Badge className="absolute -top-2 -right-2 bg-traffic-green text-white text-xs shadow-md z-10">
                              <CheckCircle2 className="h-3 w-3 mr-1" />Done
                            </Badge>
                          )}
                          <CardContent className="p-4 flex flex-col items-center text-center">
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center mb-3 bg-gradient-to-br transition-transform duration-200 group-hover:scale-110",
                              action.gradient
                            )}>
                              <action.icon className="h-6 w-6 text-white" />
                            </div>
                            <span className="text-sm font-medium text-foreground">{action.label}</span>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              </CollapsibleContent>
            </Collapsible>
          </motion.div>

          {/* ─── TABBED DASHBOARD SECTIONS ─── */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.35 }}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-4 h-11 mb-4">
                <TabsTrigger value="overview" className="gap-1.5 text-xs sm:text-sm">
                  <LayoutDashboard className="h-4 w-4 hidden sm:block" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="operations" className="gap-1.5 text-xs sm:text-sm">
                  <Settings2 className="h-4 w-4 hidden sm:block" />
                  Operations
                </TabsTrigger>
                <TabsTrigger value="compliance" className="gap-1.5 text-xs sm:text-sm">
                  <Shield className="h-4 w-4 hidden sm:block" />
                  Compliance
                </TabsTrigger>
                <TabsTrigger value="growth" className="gap-1.5 text-xs sm:text-sm">
                  <TrendingUp className="h-4 w-4 hidden sm:block" />
                  Growth
                </TabsTrigger>
              </TabsList>

              {/* ── OVERVIEW TAB ── */}
              <TabsContent value="overview">
                <motion.div className="space-y-4" variants={staggerContainer} initial="hidden" animate="show" key="overview">
                  <motion.div variants={staggerItem}>
                    <NotificationCenter />
                  </motion.div>
                  <motion.div variants={staggerItem}>
                    <TodayDigestWidget />
                  </motion.div>
                  <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <SmartActionItems />
                    <div className="space-y-4">
                      <FocusStatusWidget />
                      <RiskAssessmentCard riskLevel={riskLevel} />
                    </div>
                  </motion.div>
                </motion.div>
              </TabsContent>

              {/* ── OPERATIONS TAB ── */}
              <TabsContent value="operations">
                <motion.div className="space-y-4" variants={staggerContainer} initial="hidden" animate="show" key="operations">
                  <motion.div variants={staggerItem}>
                    <StatsGridWidget />
                  </motion.div>
                  <motion.div variants={staggerItem}>
                    <RecentActivityWidget />
                  </motion.div>
                  <motion.div variants={staggerItem}>
                    <BillingToolsWidget />
                  </motion.div>
                </motion.div>
              </TabsContent>

              {/* ── COMPLIANCE TAB ── */}
              <TabsContent value="compliance">
                <motion.div className="space-y-4" variants={staggerContainer} initial="hidden" animate="show" key="compliance">
                  <motion.div variants={staggerItem}>
                    <RiskAssessmentCard riskLevel={riskLevel} />
                  </motion.div>

                  {snapshotResults && (
                    <motion.div variants={staggerItem}>
                      <Card className="border-2 border-accent/30" data-demo="snapshot-card">
                        <CardHeader className="pb-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                            <div className="min-w-0">
                              <CardTitle className="text-xl flex items-center gap-2">
                                <Shield className="h-5 w-5 text-accent flex-shrink-0" />
                                <span className="truncate">Your FocusOS Snapshot</span>
                              </CardTitle>
                              {formattedSnapshotDate && (
                                <p className="text-sm text-foreground mt-1">Taken on {formattedSnapshotDate}</p>
                              )}
                            </div>
                            <div className="flex items-center justify-center gap-1.5">
                              <SnapshotPDFExport results={snapshotResults} snapshotDate={snapshotDate} />
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="outline" size="icon" className="h-8 w-8" asChild>
                                    <Link to="/snapshot"><RotateCcw className="h-4 w-4" /></Link>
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
                                <motion.div
                                  key={domain.id}
                                  className={cn("p-4 rounded-xl border-0 shadow-md transition-all hover:scale-105 hover:shadow-lg cursor-default", config.bgClass)}
                                  whileHover={{ scale: 1.05, y: -2 }}
                                  transition={{ type: "spring", stiffness: 300 }}
                                >
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className={cn("p-1.5 rounded-lg", config.iconBg)}>
                                      <Icon className="h-4 w-4 text-white" />
                                    </div>
                                    <span className="font-semibold text-sm text-foreground">{domain.scaleKey}</span>
                                  </div>
                                  <Badge className={config.badgeClass}>{config.label}</Badge>
                                </motion.div>
                              );
                            })}
                          </div>
                          <p className="text-sm text-foreground">
                            <AlertTriangle className="h-4 w-4 inline mr-1" />
                            This is a conversation starter, not a formal audit.
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  <motion.div variants={staggerItem}>
                    <SmartActionItems />
                  </motion.div>
                </motion.div>
              </TabsContent>

              {/* ── GROWTH TAB ── */}
              <TabsContent value="growth">
                <motion.div className="space-y-4" variants={staggerContainer} initial="hidden" animate="show" key="growth">
                  <motion.div variants={staggerItem}>
                    <SuccessJourney variant="full" />
                  </motion.div>
                  <motion.div variants={staggerItem}>
                    <BillingToolsWidget />
                  </motion.div>
                  <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {pushNotifVisible ? (
                      <PushNotificationPrefs onVisibilityChange={setPushNotifVisible} />
                    ) : (
                      <MiniCalendarWidget />
                    )}
                    <SubscriptionStatusCard />
                  </motion.div>
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>

      <AIAssistant
        context={{
          sitePrepProgress: sitePrepStats.percentage,
          recentLogs: 0,
        }}
      />
    </Layout>
  );
}
