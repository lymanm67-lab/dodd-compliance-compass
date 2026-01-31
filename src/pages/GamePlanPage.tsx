import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { useSiteVisitDate } from "@/hooks/useSiteVisitDate";
import { useGamePlanProgress } from "@/hooks/useGamePlanProgress";
import { useGamePlanTaskDetails } from "@/hooks/useGamePlanTaskDetails";
import { useSitePrepProgress } from "@/hooks/useSitePrepProgress";
import { useCelebration } from "@/hooks/useCelebration";
import { SuccessJourney } from "@/components/SuccessJourney";
import SmartRecommendations from "@/components/SmartRecommendations";
import PeerReviewScoringSheet from "@/components/PeerReviewScoringSheet";
import FlashCardPractice from "@/components/FlashCardPractice";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { TextToSpeech } from "@/components/TextToSpeech";
import { GamePlanTaskDialog } from "@/components/GamePlanTaskDialog";
import { GamePlanPDFExport } from "@/components/GamePlanPDFExport";
import { GamePlanProgressReport } from "@/components/GamePlanProgressReport";
import { AuditBinderChecklist } from "@/components/AuditBinderChecklist";
import { CountdownCalendarPDF } from "@/components/CountdownCalendarPDF";
import { PhaseTransitionNotifications } from "@/components/PhaseTransitionNotifications";
import { GamePlanVisualTimeline } from "@/components/GamePlanVisualTimeline";
import { DailyMotivation } from "@/components/DailyMotivation";
import { useDemo } from "@/contexts/DemoContext";
import { demoGamePlanProgress, demoSiteVisitDate } from "@/contexts/DemoContext";
import { gamePlanPhases, getPhaseForDaysRemaining, GamePlanPhase, GamePlanTask } from "@/data/gamePlanContent";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { format, differenceInDays, isPast, isToday, parseISO } from "date-fns";
import {
  FileText,
  Search,
  MessageCircle,
  CalendarDays,
  Lock,
  CheckCircle2,
  RotateCcw,
  ChevronRight,
  Lightbulb,
  AlertTriangle,
  Eye,
  EyeOff,
  ClipboardCheck,
  FileSearch,
  FolderOpen,
  Footprints,
  Users,
  HelpCircle,
  Shield,
  FileWarning,
  CheckSquare,
  Home,
  Sun,
  XCircle,
  AlertCircle,
  FileEdit,
  Trophy,
  HeartHandshake,
  Pill,
  BookOpen,
  BarChart3,
  Building,
  Clock,
  Sunrise,
  Coffee,
  GraduationCap,
  UserCheck,
  Target,
  Layers,
  ArrowRight,
  ArrowUp,
  Calendar,
  Zap,
  Flag,
  User,
  FileCode,
} from "lucide-react";
import { toast } from "sonner";

const phaseIcons: Record<string, React.ElementType> = {
  FileText,
  Search,
  MessageCircle,
  Calendar,
  Zap,
  Flag,
  Building,
  Clock,
  Sunrise,
  Coffee,
  ClipboardCheck,
};

const moduleIcons: Record<string, React.ElementType> = {
  ClipboardCheck,
  FileSearch,
  FolderOpen,
  Footprints,
  Users,
  AlertTriangle,
  HelpCircle,
  Shield,
  FileWarning,
  CheckSquare,
  Home,
  Sun,
  XCircle,
  Lightbulb,
  AlertCircle,
  HeartHandshake,
  FileEdit,
  Trophy,
  Pill,
  BookOpen,
  UserCheck,
  GraduationCap,
};

const phaseColors: Record<string, string> = {
  slate: "from-slate-500/20 to-slate-600/10 border-slate-500/30",
  blue: "from-blue-500/20 to-blue-600/10 border-blue-500/30",
  purple: "from-purple-500/20 to-purple-600/10 border-purple-500/30",
  amber: "from-amber-500/20 to-amber-600/10 border-amber-500/30",
  orange: "from-orange-500/20 to-orange-600/10 border-orange-500/30",
  red: "from-red-500/20 to-red-600/10 border-red-500/30",
  green: "from-green-500/20 to-green-600/10 border-green-500/30",
  cyan: "from-cyan-500/20 to-cyan-600/10 border-cyan-500/30",
  indigo: "from-indigo-500/20 to-indigo-600/10 border-indigo-500/30",
};

const phaseTextColors: Record<string, string> = {
  slate: "text-slate-600 dark:text-slate-400",
  blue: "text-blue-600 dark:text-blue-400",
  purple: "text-purple-600 dark:text-purple-400",
  amber: "text-amber-600 dark:text-amber-400",
  orange: "text-orange-600 dark:text-orange-400",
  red: "text-red-600 dark:text-red-400",
  green: "text-green-600 dark:text-green-400",
  cyan: "text-cyan-600 dark:text-cyan-400",
  indigo: "text-indigo-600 dark:text-indigo-400",
};

export default function GamePlanPage() {
  const { siteVisitDate: realSiteVisitDate } = useSiteVisitDate();
  const { completedTasks: realCompletedTasks, toggleTask: baseToggleTask, isTaskCompleted: realIsTaskCompleted, getModuleProgress: realGetModuleProgress, resetProgress, resetPhase } = useGamePlanProgress();
  const { taskDetails, getTaskDetail, updateTaskDetail, markTaskCompleted, unmarkTaskCompleted } = useGamePlanTaskDetails();
  const { itemStates } = useSitePrepProgress();
  const { isDemoMode } = useDemo();
  const { celebrate, checkMilestone, checkPhaseComplete, checkModuleComplete, resetCelebrations } = useCelebration();
  
  const [showAllPhases, setShowAllPhases] = useState(true);
  const [activePhase, setActivePhase] = useState<string>("all");
  const [snapshotCompleted, setSnapshotCompleted] = useState(false);
  const [certificationsDue, setCertificationsDue] = useState(0);
  const [selectedTask, setSelectedTask] = useState<GamePlanTask | null>(null);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [showReport, setShowReport] = useState(false);
  
  // Ref for scrolling to phase tabs
  const phaseTabsRef = useRef<HTMLDivElement>(null);
  // Ref for scrolling back to timeline overview
  const timelineRef = useRef<HTMLDivElement>(null);
  
  // Track previous completed tasks count for celebration detection
  const prevCompletedCountRef = useRef<number>(0);

  // Use demo data when in demo mode
  const siteVisitDate = isDemoMode ? parseISO(demoSiteVisitDate) : realSiteVisitDate;
  const completedTasks = isDemoMode ? demoGamePlanProgress.completedTasks : realCompletedTasks;
  
  const isTaskCompleted = (taskId: string): boolean => {
    if (isDemoMode) {
      return demoGamePlanProgress.completedTasks.includes(taskId);
    }
    return realIsTaskCompleted(taskId);
  };

  const getModuleProgress = (taskIds: string[]): number => {
    if (isDemoMode) {
      if (taskIds.length === 0) return 0;
      const completed = taskIds.filter(id => demoGamePlanProgress.completedTasks.includes(id)).length;
      return Math.round((completed / taskIds.length) * 100);
    }
    return realGetModuleProgress(taskIds);
  };

  // Calculate site prep progress percentage
  const sitePrepProgress = useMemo(() => {
    const completed = itemStates.filter(i => i.status === "done").length;
    const total = itemStates.length || 1;
    return Math.round((completed / total) * 100);
  }, [itemStates]);

  useEffect(() => {
    // Check if snapshot was completed (check both possible keys)
    const snapshotResults = localStorage.getItem("complianceResults") || localStorage.getItem("snapshotResults");
    setSnapshotCompleted(!!snapshotResults || isDemoMode);
    
    // Get certifications due count from localStorage
    const certData = localStorage.getItem("certificationsDueCount");
    if (certData) setCertificationsDue(parseInt(certData) || 0);
    else if (isDemoMode) setCertificationsDue(3);
  }, [isDemoMode]);

  const daysRemaining = useMemo(() => {
    if (!siteVisitDate) return null;
    const days = differenceInDays(siteVisitDate, new Date());
    if (isPast(siteVisitDate) && !isToday(siteVisitDate)) return -1;
    if (isToday(siteVisitDate)) return 0;
    return days;
  }, [siteVisitDate]);

  const currentPhase = useMemo(() => {
    if (daysRemaining === null) return null;
    return getPhaseForDaysRemaining(daysRemaining);
  }, [daysRemaining]);

  const totalTasks = useMemo(() => {
    return gamePlanPhases.reduce((sum, phase) => 
      sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0), 0);
  }, []);

  const overallProgress = useMemo(() => {
    if (totalTasks === 0) return 0;
    return Math.round((completedTasks.length / totalTasks) * 100);
  }, [completedTasks, totalTasks]);

  // When the user finishes the entire plan, persist a simple completion flag
  // and notify other pages (e.g., the Command Center journey widget) immediately.
  useEffect(() => {
    if (totalTasks > 0 && completedTasks.length >= totalTasks) {
      localStorage.setItem("gamePlanComplete", "true");
      window.dispatchEvent(new CustomEvent("gamePlanCompleted"));
    }
  }, [completedTasks.length, totalTasks]);

  const getPhaseProgress = useCallback((phase: GamePlanPhase) => {
    const taskIds = phase.modules.flatMap(m => m.tasks.map(t => t.id));
    return getModuleProgress(taskIds);
  }, [getModuleProgress]);

  // Enhanced toggleTask with celebration logic
  const toggleTask = useCallback((taskId: string) => {
    const wasCompleted = realIsTaskCompleted(taskId);
    baseToggleTask(taskId);
    
    // Only celebrate when completing (not uncompleting)
    if (!wasCompleted && !isDemoMode) {
      // Use setTimeout to allow state to update first
      setTimeout(() => {
        // Check for milestone achievements
        const newCompletedCount = realCompletedTasks.length + 1;
        const milestone = checkMilestone(newCompletedCount, totalTasks);
        if (milestone) {
          celebrate(milestone);
          return; // Don't double-celebrate
        }
        
        // Check for phase completion
        for (const phase of gamePlanPhases) {
          const phaseTaskIds = phase.modules.flatMap(m => m.tasks.map(t => t.id));
          const phaseCompleted = phaseTaskIds.filter(id => 
            id === taskId || realCompletedTasks.includes(id)
          ).length;
          const phaseTotal = phaseTaskIds.length;
          const phaseProgress = Math.round((phaseCompleted / phaseTotal) * 100);
          
          if (checkPhaseComplete(phase.id, phaseProgress)) {
            celebrate("phase_complete", `Phase ${phase.phase}: ${phase.title} is complete!`);
            return;
          }
        }
        
        // Check for module completion
        for (const phase of gamePlanPhases) {
          for (const module of phase.modules) {
            const moduleTaskIds = module.tasks.map(t => t.id);
            const moduleCompleted = moduleTaskIds.filter(id => 
              id === taskId || realCompletedTasks.includes(id)
            ).length;
            const moduleProgress = Math.round((moduleCompleted / moduleTaskIds.length) * 100);
            
            if (checkModuleComplete(module.id, moduleProgress)) {
              celebrate("module_complete", `"${module.title}" module complete!`);
              return;
            }
          }
        }
      }, 100);
    }
  }, [baseToggleTask, realIsTaskCompleted, realCompletedTasks, isDemoMode, totalTasks, checkMilestone, checkPhaseComplete, checkModuleComplete, celebrate]);

  const isPhaseUnlocked = (phase: GamePlanPhase): boolean => {
    if (showAllPhases) return true;
    if (daysRemaining === null) return true;
    if (daysRemaining < 0) return phase.id === "post-visit";
    return daysRemaining <= phase.daysStart;
  };

  const filteredPhases = useMemo(() => {
    if (activePhase === "all") return gamePlanPhases;
    return gamePlanPhases.filter(p => p.id === activePhase);
  }, [activePhase]);

  const PhaseIcon = (iconName: string) => phaseIcons[iconName] || FileText;
  const ModuleIcon = (iconName: string) => moduleIcons[iconName] || CheckSquare;

  return (
    <Layout>
      <PageSEOConfig page="gamePlan" />
      <div className="py-8 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          {/* Colorful Header Section */}
          <div className="mb-8">
            {/* Quick Navigation */}
            <div className="flex items-center gap-2 text-sm mb-6">
              <Link to="/" className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                <Home className="h-4 w-4" />
                Home
              </Link>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <Link to="/snapshot" className="text-muted-foreground hover:text-primary transition-colors">
                Prepare
              </Link>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <Link to="/site-prep" className="text-muted-foreground hover:text-primary transition-colors">
                Site Prep
              </Link>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium text-primary">90-Day Game Plan</span>
            </div>
            
            {/* Hero Header with Gradient Background */}
            <Card className="border-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-cyan-500/10 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5" />
              <CardContent className="py-8 px-6 relative">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-primary via-purple-500 to-cyan-500 shadow-lg shadow-primary/25">
                      <Target className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-primary via-purple-500 to-cyan-500 bg-clip-text text-transparent whitespace-nowrap">
                        90-Day Game Plan
                      </h1>
                      <p className="text-muted-foreground mt-1 text-xs sm:text-sm md:text-base">
                        Your guide to audit preparation
                      </p>
                    </div>
                  </div>

                  {/* Overall Progress Badge */}
                  <div className="flex items-center justify-center sm:justify-end gap-3">
                    <div className="text-center px-4 py-2 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/30">
                      <p className="text-3xl font-bold text-green-500">{overallProgress}%</p>
                      <p className="text-xs text-muted-foreground">Complete</p>
                    </div>
                    {isDemoMode && <DemoDataBadge />}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Toolbar - Aligned & Colorful */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 p-3 rounded-xl bg-gradient-to-r from-muted/50 via-muted/30 to-muted/50 border border-border/50">
              <TextToSpeech 
                text="Welcome to your 90-Day Game Plan. This is your comprehensive guide to being mentally and procedurally ready for your site visit. The plan is divided into 8 phases: Phase 1 is Foundation Setup during days 90 to 61, where you build your audit binder and review policies. Phase 2 is Documentation Review from days 60 to 31. Phase 3 is Mock Audit from days 30 to 15. Phase 4 focuses on Q&A Training from days 14 to 8. Phase 5 is Final Week Prep from days 7 to 2. Phase 6 is Day Before preparation. Phase 7 is Visit Day. And Phase 8 covers Post-Visit activities. Each section includes tasks with examples and OAC administrative code references so you can verify compliance requirements."
                variant="button"
                label="Listen"
                className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 border-blue-500/30 hover:from-blue-500/20 hover:to-blue-600/20 text-blue-600 dark:text-blue-400"
              />
              <GamePlanPDFExport 
                completedTasks={completedTasks}
                taskDetails={taskDetails}
                siteVisitDate={siteVisitDate}
              />
              <CountdownCalendarPDF />
              <PhaseTransitionNotifications />
              <Button
                variant={showReport ? "default" : "outline"}
                size="sm"
                onClick={() => setShowReport(!showReport)}
                className={cn(
                  "gap-2",
                  showReport 
                    ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700"
                    : "bg-gradient-to-r from-purple-500/10 to-purple-600/10 border-purple-500/30 hover:from-purple-500/20 hover:to-purple-600/20 text-purple-600 dark:text-purple-400"
                )}
              >
                <BarChart3 className="h-4 w-4" />
                {showReport ? "Hide Report" : "View Report"}
              </Button>
            </div>
          </div>

          {/* Daily Motivation */}
          <div className="mb-8">
            <DailyMotivation daysRemaining={daysRemaining} />
          </div>

          {/* Journey Context */}
          <div className="mb-8">
            <SuccessJourney variant="compact" currentStep="game-plan" />
          </div>

          {/* Prerequisites Status */}
          <Card className="mb-8 border-border/50">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-primary" />
                  Prerequisites
                </h3>
                <div className="flex flex-wrap items-center gap-3">
                  {/* Compliance Snapshot Status */}
                  <Link 
                    to="/snapshot"
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                      snapshotCompleted 
                        ? "bg-traffic-green/10 text-traffic-green border border-traffic-green/30" 
                        : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary border border-border"
                    )}
                  >
                    {snapshotCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    Compliance Snapshot
                    {snapshotCompleted && <Badge variant="outline" className="ml-1 bg-traffic-green/20 text-traffic-green border-traffic-green/30 text-xs">Done</Badge>}
                  </Link>
                  
                  {/* Site Prep Status */}
                  <Link 
                    to="/site-prep"
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                      sitePrepProgress === 100 
                        ? "bg-traffic-green/10 text-traffic-green border border-traffic-green/30" 
                        : sitePrepProgress > 0
                        ? "bg-traffic-yellow/10 text-traffic-yellow border border-traffic-yellow/30"
                        : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary border border-border"
                    )}
                  >
                    {sitePrepProgress === 100 ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : sitePrepProgress > 0 ? (
                      <Clock className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    Site Prep
                    {sitePrepProgress === 100 ? (
                      <Badge variant="outline" className="ml-1 bg-traffic-green/20 text-traffic-green border-traffic-green/30 text-xs">Done</Badge>
                    ) : sitePrepProgress > 0 ? (
                      <Badge variant="outline" className="ml-1 bg-traffic-yellow/20 text-traffic-yellow border-traffic-yellow/30 text-xs">{sitePrepProgress}%</Badge>
                    ) : null}
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Report */}
          {showReport && (
            <div className="mb-6">
              <GamePlanProgressReport 
                taskDetails={taskDetails}
                completedTasks={completedTasks}
              />
            </div>
          )}

          {/* Visual Timeline Chart - Always visible for better UX */}
          <div className="mb-8" ref={timelineRef}>
            <GamePlanVisualTimeline
              siteVisitDate={siteVisitDate}
              completedTasks={completedTasks}
              onPhaseClick={(phaseId) => {
                setActivePhase(phaseId);
                toast.success(`Navigated to ${phaseId === 'all' ? 'All Phases' : gamePlanPhases.find(p => p.id === phaseId)?.title || phaseId}`, {
                  duration: 2000,
                });
                // Scroll to phase tabs section with a slight delay for state update
                setTimeout(() => {
                  phaseTabsRef.current?.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                  });
                }, 100);
              }}
              activePhase={activePhase}
            />
          </div>

          {/* Site Visit Date Card - Only show if no date set */}
          {!siteVisitDate && (
            <Card className="mb-8 border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-amber-600/5">
              <CardContent className="py-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-900/50">
                      <CalendarDays className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Set Your Site Visit Date</p>
                      <p className="text-sm text-muted-foreground">
                        Configure your visit date to enable phase-based recommendations
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="outline" className="border-amber-500/50 hover:bg-amber-500/10">
                    <Link to="/site-prep">
                      Set Date
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Smart Recommendations */}
          <div className="mb-8">
            <SmartRecommendations
              siteVisitDate={siteVisitDate}
              sitePrepProgress={sitePrepProgress}
              gamePlanProgress={overallProgress}
              certificationsDue={certificationsDue}
              snapshotCompleted={snapshotCompleted}
            />
          </div>

          {/* Quick Access Tools */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {/* Peer Review Scoring Sheet */}
            <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
              <CardContent className="py-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">Mock Survey Ready?</p>
                      <p className="text-sm text-muted-foreground">Use our peer review scoring sheet</p>
                    </div>
                  </div>
                  <PeerReviewScoringSheet />
                </div>
              </CardContent>
            </Card>

            {/* Flash Card Practice */}
            <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-amber-500/10">
              <CardContent className="py-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-amber-500/10">
                      <MessageCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <p className="font-semibold">Practice Q&A</p>
                      <p className="text-sm text-muted-foreground">Drill surveyor questions</p>
                    </div>
                  </div>
                  <FlashCardPractice />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Audit Binder Checklist - Shows with Phase 1 or All */}
          {(activePhase === "all" || activePhase === "documentation") && (
            <div className="mb-8">
              <AuditBinderChecklist />
            </div>
          )}

          {/* Phase Navigation Section */}
          <div className="mb-6" ref={phaseTabsRef}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">Phase Tasks</h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActivePhase("all");
                    toast.success("Back to Overview", {
                      description: "Showing all phases",
                      duration: 2000,
                    });
                    setTimeout(() => {
                      timelineRef.current?.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'start' 
                      });
                    }, 100);
                  }}
                  className="gap-2 bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/30 hover:border-primary/50"
                >
                  <ArrowUp className="h-4 w-4" />
                  <span className="hidden sm:inline">Back to Overview</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllPhases(!showAllPhases)}
                  className="gap-2"
                >
                  {showAllPhases ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      <span className="hidden sm:inline">Hide Future</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      <span className="hidden sm:inline">Show All</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetProgress}
                  className="gap-2 text-muted-foreground hover:text-destructive"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="hidden sm:inline">Reset</span>
                </Button>
              </div>
            </div>

            {/* Phase Tabs */}
            <Tabs value={activePhase} onValueChange={setActivePhase}>
              <TabsList className="w-full flex-wrap h-auto gap-1.5 p-1.5 bg-muted/50">
                <TabsTrigger value="all" className="flex-1 min-w-[70px] px-3 py-2">
                  <span className="text-sm font-medium">All</span>
                </TabsTrigger>
                {gamePlanPhases.map((phase) => {
                  const Icon = PhaseIcon(phase.icon);
                  const isUnlocked = isPhaseUnlocked(phase);
                  const progress = getPhaseProgress(phase);
                  return (
                    <TabsTrigger
                      key={phase.id}
                      value={phase.id}
                      disabled={!isUnlocked}
                      className={cn(
                        "flex-1 min-w-[60px] gap-1.5 relative px-2 py-2",
                        !isUnlocked && "opacity-50"
                      )}
                    >
                      {!isUnlocked && <Lock className="h-3 w-3 absolute top-0.5 right-0.5" />}
                      <Icon className="h-4 w-4 hidden md:block" />
                      <span className="text-sm font-medium">{phase.phase}</span>
                      {progress === 100 && <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </div>

          {/* Phases Content */}
          <div className="space-y-8">
            {filteredPhases.map((phase) => {
              const Icon = PhaseIcon(phase.icon);
              const isUnlocked = isPhaseUnlocked(phase);
              const progress = getPhaseProgress(phase);
              const isCurrent = currentPhase?.id === phase.id;
              const phaseTaskIds = phase.modules.flatMap(m => m.tasks.map(t => t.id));

              if (!isUnlocked) {
                return (
                  <Card key={phase.id} className="opacity-60">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-muted">
                            <Lock className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">Phase {phase.phase}: {phase.title}</CardTitle>
                            <CardDescription>{phase.daysRange} • Unlocks when closer to visit</CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                );
              }

              return (
                <Card 
                  key={phase.id} 
                  className={cn(
                    "border transition-all",
                    isCurrent && `bg-gradient-to-br ${phaseColors[phase.color]} border-2`
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "p-2 rounded-lg",
                          isCurrent ? `bg-gradient-to-br ${phaseColors[phase.color]}` : "bg-muted"
                        )}>
                          <Icon className={cn("h-5 w-5", phaseTextColors[phase.color])} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">Phase {phase.phase}: {phase.title}</CardTitle>
                            {isCurrent && (
                              <Badge className="bg-primary text-primary-foreground">Current</Badge>
                            )}
                            {progress === 100 && (
                              <Badge variant="outline" className="text-traffic-green border-traffic-green">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Complete
                              </Badge>
                            )}
                          </div>
                          <CardDescription>{phase.subtitle} • {phase.daysRange}</CardDescription>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{progress}%</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => resetPhase(phaseTaskIds)}
                          className="text-xs text-muted-foreground h-6 px-2"
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                    <Progress value={progress} className="h-2 mt-3" />
                  </CardHeader>
                  <CardContent>
                    <Accordion type="multiple" className="space-y-2">
                      {phase.modules.map((module) => {
                        const ModIcon = ModuleIcon(module.icon);
                        const moduleTaskIds = module.tasks.map(t => t.id);
                        const moduleProgress = getModuleProgress(moduleTaskIds);
                        const completedCount = module.tasks.filter(t => isTaskCompleted(t.id)).length;

                        return (
                          <AccordionItem 
                            key={module.id} 
                            value={module.id}
                            className="border rounded-lg px-4 bg-background/50"
                          >
                            <AccordionTrigger className="hover:no-underline py-3">
                              <div className="flex items-center gap-3 flex-1">
                                <ModIcon className="h-5 w-5 text-muted-foreground" />
                                <div className="text-left flex-1">
                                  <p className="font-medium">{module.title}</p>
                                  <p className="text-xs text-muted-foreground">{module.description}</p>
                                </div>
                                <div className="flex items-center gap-2 mr-2">
                                  <TextToSpeech 
                                    text={`${module.title}. ${module.description}. This section has ${module.tasks.length} tasks. ${module.tasks.map(t => `${t.title}: ${t.description}${t.oacReference ? `. Reference: ${t.oacReference}` : ''}${t.example ? `. Example: ${t.example}` : ''}`).join('. ')}`}
                                    className="h-7 w-7"
                                  />
                                  <span className="text-sm text-muted-foreground">
                                    {completedCount}/{module.tasks.length}
                                  </span>
                                  {moduleProgress === 100 && (
                                    <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                                  )}
                                </div>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="pb-4">
                              <div className="space-y-3 pt-2">
                                {module.tasks.map((task) => {
                                  const taskDetail = getTaskDetail(task.id);
                                  return (
                                    <div
                                      key={task.id}
                                      className={cn(
                                        "flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer group",
                                        isTaskCompleted(task.id) 
                                          ? "bg-traffic-green/10 border-traffic-green/30" 
                                          : "bg-muted/30 border-border hover:border-primary/30 hover:bg-muted/50"
                                      )}
                                      onClick={() => {
                                        setSelectedTask(task);
                                        setTaskDialogOpen(true);
                                      }}
                                    >
                                      <Checkbox
                                        id={task.id}
                                        checked={isTaskCompleted(task.id)}
                                        onCheckedChange={() => toggleTask(task.id)}
                                        className="mt-0.5"
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                          <label
                                            className={cn(
                                              "font-medium cursor-pointer block",
                                              isTaskCompleted(task.id) && "line-through text-muted-foreground"
                                            )}
                                          >
                                            {task.title}
                                            {task.isRequired && (
                                              <Badge variant="destructive" className="ml-2 text-xs">Required</Badge>
                                            )}
                                          </label>
                                          {/* Assigned To Badge */}
                                          {taskDetail?.assignedTo && (
                                            <Badge variant="outline" className="text-xs flex items-center gap-1 shrink-0">
                                              <User className="h-3 w-3" />
                                              {taskDetail.assignedTo}
                                            </Badge>
                                          )}
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-1">
                                          {task.description}
                                        </p>
                                        {task.oacReference && (
                                          <div className="mt-2 flex items-center gap-2">
                                            <Badge variant="outline" className="text-xs font-mono bg-primary/5 border-primary/20">
                                              <FileCode className="h-3 w-3 mr-1" />
                                              {task.oacReference}
                                            </Badge>
                                          </div>
                                        )}
                                        {task.example && (
                                          <div className="mt-2 p-2 bg-accent/50 rounded border border-accent">
                                            <div className="flex items-center gap-1 text-xs font-medium text-accent-foreground mb-1">
                                              <BookOpen className="h-3 w-3" />
                                              Example
                                            </div>
                                            <p className="text-xs text-muted-foreground italic">
                                              "{task.example}"
                                            </p>
                                          </div>
                                        )}
                                        {task.tips && task.tips.length > 0 && (
                                          <div className="mt-2 p-2 bg-primary/5 rounded border border-primary/10">
                                            <div className="flex items-center gap-1 text-xs font-medium text-primary mb-1">
                                              <Lightbulb className="h-3 w-3" />
                                              Tips
                                            </div>
                                            <ul className="text-xs text-muted-foreground space-y-0.5">
                                              {task.tips.map((tip, i) => (
                                                <li key={i}>• {tip}</li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}
                                        {/* Click hint */}
                                        <p className="text-xs text-muted-foreground mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                          Click to assign staff, set dates, and add notes
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* POC Helper Link for Post-Visit */}
          {(activePhase === "post-visit" || activePhase === "all") && (
            <Card className="mt-6 border-primary/30 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileEdit className="h-6 w-6 text-primary" />
                    <div>
                      <p className="font-semibold">Need to create a Plan of Correction?</p>
                      <p className="text-sm text-muted-foreground">Use our guided POC Helper tool</p>
                    </div>
                  </div>
                  <Button asChild>
                    <Link to="/poc-helper">
                      Go to POC Helper
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Back to Site Prep */}
          <div className="mt-8 text-center">
            <Button variant="outline" asChild>
              <Link to="/site-prep">
                <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
                Back to Site Prep Checklist
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Task Assignment Dialog */}
      <GamePlanTaskDialog
        task={selectedTask}
        detail={selectedTask ? getTaskDetail(selectedTask.id) : undefined}
        isCompleted={selectedTask ? isTaskCompleted(selectedTask.id) : false}
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        onUpdate={updateTaskDetail}
        onToggleComplete={(taskId) => {
          toggleTask(taskId);
          if (!isTaskCompleted(taskId)) {
            markTaskCompleted(taskId);
          } else {
            unmarkTaskCompleted(taskId);
          }
        }}
      />
    </Layout>
  );
}
