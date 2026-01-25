import { useState, useMemo, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { useSiteVisitDate } from "@/hooks/useSiteVisitDate";
import { useGamePlanProgress } from "@/hooks/useGamePlanProgress";
import { useGamePlanTaskDetails } from "@/hooks/useGamePlanTaskDetails";
import { useSitePrepProgress } from "@/hooks/useSitePrepProgress";
import { SuccessJourney } from "@/components/SuccessJourney";
import SmartRecommendations from "@/components/SmartRecommendations";
import PeerReviewScoringSheet from "@/components/PeerReviewScoringSheet";
import FlashCardPractice from "@/components/FlashCardPractice";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { TextToSpeech } from "@/components/TextToSpeech";
import { GamePlanTaskDialog } from "@/components/GamePlanTaskDialog";
import { GamePlanPDFExport } from "@/components/GamePlanPDFExport";
import { GamePlanProgressReport } from "@/components/GamePlanProgressReport";
import { useDemo } from "@/contexts/DemoContext";
import { demoGamePlanProgress, demoSiteVisitDate } from "@/contexts/DemoContext";
import { gamePlanPhases, getPhaseForDaysRemaining, GamePlanPhase, GamePlanModule, GamePlanTask } from "@/data/gamePlanContent";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { format, differenceInDays, isPast, isToday, parseISO } from "date-fns";
import {
  FileText,
  Search,
  MessageCircle,
  Calendar,
  Zap,
  Flag,
  CalendarDays,
  ArrowRight,
  Lock,
  Unlock,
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
  FileCode,
  Settings,
  BarChart3,
  User,
} from "lucide-react";

const phaseIcons: Record<string, React.ElementType> = {
  FileText,
  Search,
  MessageCircle,
  Calendar,
  Zap,
  Flag,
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
};

const phaseColors: Record<string, string> = {
  blue: "from-blue-500/20 to-blue-600/10 border-blue-500/30",
  purple: "from-purple-500/20 to-purple-600/10 border-purple-500/30",
  amber: "from-amber-500/20 to-amber-600/10 border-amber-500/30",
  orange: "from-orange-500/20 to-orange-600/10 border-orange-500/30",
  red: "from-red-500/20 to-red-600/10 border-red-500/30",
  green: "from-green-500/20 to-green-600/10 border-green-500/30",
};

const phaseTextColors: Record<string, string> = {
  blue: "text-blue-600 dark:text-blue-400",
  purple: "text-purple-600 dark:text-purple-400",
  amber: "text-amber-600 dark:text-amber-400",
  orange: "text-orange-600 dark:text-orange-400",
  red: "text-red-600 dark:text-red-400",
  green: "text-green-600 dark:text-green-400",
};

export default function GamePlanPage() {
  const { siteVisitDate: realSiteVisitDate } = useSiteVisitDate();
  const { completedTasks: realCompletedTasks, toggleTask, isTaskCompleted: realIsTaskCompleted, getModuleProgress: realGetModuleProgress, resetProgress, resetPhase } = useGamePlanProgress();
  const { taskDetails, getTaskDetail, updateTaskDetail, markTaskCompleted, unmarkTaskCompleted } = useGamePlanTaskDetails();
  const { itemStates } = useSitePrepProgress();
  const { isDemoMode } = useDemo();
  const [showAllPhases, setShowAllPhases] = useState(true);
  const [activePhase, setActivePhase] = useState<string>("all");
  const [snapshotCompleted, setSnapshotCompleted] = useState(false);
  const [certificationsDue, setCertificationsDue] = useState(0);
  const [selectedTask, setSelectedTask] = useState<GamePlanTask | null>(null);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [showReport, setShowReport] = useState(false);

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
    // Check if snapshot was completed
    const snapshotResults = localStorage.getItem("snapshotResults");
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

  const overallProgress = useMemo(() => {
    const totalTasks = gamePlanPhases.reduce((sum, phase) => 
      sum + phase.modules.reduce((mSum, mod) => mSum + mod.tasks.length, 0), 0);
    if (totalTasks === 0) return 0;
    return Math.round((completedTasks.length / totalTasks) * 100);
  }, [completedTasks]);

  const getPhaseProgress = (phase: GamePlanPhase) => {
    const taskIds = phase.modules.flatMap(m => m.tasks.map(t => t.id));
    return getModuleProgress(taskIds);
  };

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
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header with Navigation */}
          <div className="mb-6">
            {/* Quick Navigation */}
            <div className="flex items-center gap-2 text-sm mb-3">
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
              <span className="font-medium text-foreground">30-Day Game Plan</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">
                  30-Day Game Plan
                </h1>
                <p className="text-muted-foreground mt-1">
                  Your step-by-step guide to being mentally and procedurally ready
                </p>
              </div>
              <div className="flex items-center gap-2">
                <TextToSpeech 
                  text="Welcome to your 30-Day Game Plan. This is your step-by-step guide to being mentally and procedurally ready for your site visit. The plan is divided into 6 phases: Phase 1 covers Final Documentation during days 30 to 21. Phase 2 is Mock Audit from days 20 to 14. Phase 3 focuses on Q&A Training from days 13 to 7. Phase 4 is Final Week Prep from days 6 to 1. Phase 5 is Visit Day. And Phase 6 covers Post-Visit activities. Each section includes tasks with examples and OAC administrative code references so you can verify compliance requirements. Click the speaker icon on any module to hear its tasks read aloud."
                  variant="button"
                  label="Listen"
                />
                <GamePlanPDFExport 
                  completedTasks={completedTasks}
                  taskDetails={taskDetails}
                  siteVisitDate={siteVisitDate}
                />
                <Button
                  variant={showReport ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowReport(!showReport)}
                  className="gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  {showReport ? "Hide Report" : "View Report"}
                </Button>
                {isDemoMode && <DemoDataBadge />}
              </div>
            </div>
          </div>

          {/* Journey Context */}
          <div className="mb-6">
            <SuccessJourney variant="compact" currentStep="game-plan" />
          </div>

          {/* Progress Report */}
          {showReport && (
            <div className="mb-6">
              <GamePlanProgressReport 
                taskDetails={taskDetails}
                completedTasks={completedTasks}
              />
            </div>
          )}

          {/* Visit Date & Current Phase */}
          <Card className="mb-6">
            <CardContent className="py-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-3 rounded-full",
                    currentPhase ? `bg-gradient-to-br ${phaseColors[currentPhase.color]}` : "bg-muted"
                  )}>
                    <CalendarDays className={cn(
                      "h-6 w-6",
                      currentPhase ? phaseTextColors[currentPhase.color] : "text-muted-foreground"
                    )} />
                  </div>
                  <div>
                    {siteVisitDate ? (
                      <>
                        <p className="text-sm text-muted-foreground">Site Visit Date</p>
                        <p className="font-semibold text-foreground">
                          {format(siteVisitDate, "MMMM d, yyyy")}
                        </p>
                        {daysRemaining !== null && (
                          <p className={cn(
                            "text-sm font-medium",
                            daysRemaining < 0 ? "text-traffic-green" :
                            daysRemaining === 0 ? "text-traffic-red" :
                            daysRemaining <= 7 ? "text-traffic-yellow" : "text-primary"
                          )}>
                            {daysRemaining < 0 ? "Visit completed!" :
                             daysRemaining === 0 ? "Today is the day!" :
                             `${daysRemaining} days remaining`}
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="font-medium text-foreground">No visit date set</p>
                        <p className="text-sm text-muted-foreground">
                          <Link to="/site-prep" className="text-primary hover:underline">
                            Set your date on the Site Prep page
                          </Link>
                        </p>
                      </>
                    )}
                  </div>
                </div>
                {currentPhase && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={cn("px-3 py-1", phaseTextColors[currentPhase.color])}>
                      Current: Phase {currentPhase.phase} - {currentPhase.title}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Overall Progress */}
          <Card className="mb-6">
            <CardContent className="py-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Overall Progress</span>
                <span className="text-sm text-muted-foreground">{completedTasks.length} tasks completed</span>
              </div>
              <div className="flex items-center gap-4">
                <Progress value={overallProgress} className="flex-1 h-3" />
                <span className="text-2xl font-bold text-foreground">{overallProgress}%</span>
              </div>
            </CardContent>
          </Card>

          {/* Smart Recommendations */}
          <div className="mb-6">
            <SmartRecommendations
              siteVisitDate={siteVisitDate}
              sitePrepProgress={sitePrepProgress}
              gamePlanProgress={overallProgress}
              certificationsDue={certificationsDue}
              snapshotCompleted={snapshotCompleted}
            />
          </div>

          {/* Peer Review Scoring Sheet Quick Access */}
          <Card className="mb-6 border-primary/30 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Users className="h-6 w-6 text-primary" />
                  <div>
                    <p className="font-medium">Ready for a Mock Survey?</p>
                    <p className="text-sm text-muted-foreground">Use our scoring sheet during peer reviews</p>
                  </div>
                </div>
                <PeerReviewScoringSheet />
              </div>
            </CardContent>
          </Card>

          {/* Flash Card Practice Quick Access */}
          <Card className="mb-6 border-amber-500/30 bg-amber-500/5">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-6 w-6 text-amber-600" />
                  <div>
                    <p className="font-medium">Practice Surveyor Questions</p>
                    <p className="text-sm text-muted-foreground">Drill Q&A with interactive flash cards</p>
                  </div>
                </div>
                <FlashCardPractice />
              </div>
            </CardContent>
          </Card>

          {/* Missing Documentation Recovery Guide */}
          <Card className="mb-6 border-destructive/30 bg-destructive/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-destructive/10">
                    <FileWarning className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Missing Documentation Recovery</CardTitle>
                    <CardDescription>What to do if you discover gaps during your audit</CardDescription>
                  </div>
                </div>
                <TextToSpeech 
                  text="Missing Documentation Recovery Guide. If you discover missing or incomplete documentation during your audit, here's what to do. Step 1: Stay Calm and Acknowledge. Don't panic or make excuses. Simply acknowledge the gap to the surveyor. Say something like: I see we don't have that document readily available. Let me note that and locate it. Step 2: Document What's Missing. Write down exactly what's missing, including the person's name, date range, and document type. This shows organization and intent to correct. Step 3: Offer a Timeline. Tell the surveyor: I can have this to you by end of day today, or within 24 hours. This demonstrates proactive problem-solving. Step 4: Create or Locate Immediately. Assign someone to find or recreate the documentation right away. If it truly doesn't exist, be honest but show your plan to prevent future gaps. Step 5: For ISPs and MARs, if Individual Service Plans or Medication Administration Records are missing, explain your backup tracking process. Show any supporting documentation like logs, communication records, or progress notes. Step 6: For Training Records, if training documentation is missing, contact the training provider for duplicate certificates. Document the request and expected delivery. Step 7: For Background Checks, missing background check documentation is serious. Contact BCII immediately for verification letters. Document your request with timestamps. Step 8: Post-Audit Recovery. After the audit, include all missing documentation issues in your Plan of Correction. Create systems to prevent recurrence. Consider a monthly documentation audit. Remember, surveyors understand that no agency is perfect. They evaluate your response to problems as much as the problems themselves. A calm, organized, proactive approach demonstrates strong leadership."
                  variant="icon"
                />
              </div>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="immediate-steps">
                  <AccordionTrigger className="text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      Immediate Steps During the Audit
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div className="p-3 bg-background rounded-lg border">
                      <div className="flex items-start gap-2">
                        <Badge className="bg-destructive/10 text-destructive border-0 shrink-0">Step 1</Badge>
                        <div>
                          <p className="font-medium">Stay Calm and Acknowledge</p>
                          <p className="text-muted-foreground mt-1">Don't panic or make excuses. Simply acknowledge the gap to the surveyor.</p>
                          <div className="mt-2 p-2 bg-accent/50 rounded border border-accent italic text-xs">
                            "I see we don't have that document readily available. Let me note that and locate it."
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 bg-background rounded-lg border">
                      <div className="flex items-start gap-2">
                        <Badge className="bg-destructive/10 text-destructive border-0 shrink-0">Step 2</Badge>
                        <div>
                          <p className="font-medium">Document What's Missing</p>
                          <p className="text-muted-foreground mt-1">Write down exactly what's missing: person's name, date range, and document type. This shows organization.</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 bg-background rounded-lg border">
                      <div className="flex items-start gap-2">
                        <Badge className="bg-destructive/10 text-destructive border-0 shrink-0">Step 3</Badge>
                        <div>
                          <p className="font-medium">Offer a Timeline</p>
                          <p className="text-muted-foreground mt-1">Tell the surveyor when you can provide the documentation.</p>
                          <div className="mt-2 p-2 bg-accent/50 rounded border border-accent italic text-xs">
                            "I can have this to you by end of day today" or "within 24 hours."
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 bg-background rounded-lg border">
                      <div className="flex items-start gap-2">
                        <Badge className="bg-destructive/10 text-destructive border-0 shrink-0">Step 4</Badge>
                        <div>
                          <p className="font-medium">Create or Locate Immediately</p>
                          <p className="text-muted-foreground mt-1">Assign someone to find or recreate the documentation right away. If it truly doesn't exist, be honest but show your plan to prevent future gaps.</p>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="specific-documents">
                  <AccordionTrigger className="text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <FileSearch className="h-4 w-4 text-amber-600" />
                      Specific Document Types
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div className="p-3 bg-background rounded-lg border border-amber-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <ClipboardCheck className="h-4 w-4 text-amber-600" />
                        <p className="font-medium">ISPs & MARs</p>
                        <Badge variant="outline" className="text-xs font-mono">OAC 5123-17-02</Badge>
                      </div>
                      <ul className="text-muted-foreground space-y-1 ml-6">
                        <li>• Explain your backup tracking process</li>
                        <li>• Show supporting documentation (logs, communication records, progress notes)</li>
                        <li>• Contact the SSA for copies of the ISP if needed</li>
                      </ul>
                    </div>
                    <div className="p-3 bg-background rounded-lg border border-blue-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="h-4 w-4 text-blue-600" />
                        <p className="font-medium">Training Records</p>
                        <Badge variant="outline" className="text-xs font-mono">OAC 5123-2-08</Badge>
                      </div>
                      <ul className="text-muted-foreground space-y-1 ml-6">
                        <li>• Contact training provider for duplicate certificates</li>
                        <li>• Check online training portals for completion records</li>
                        <li>• Document your request with timestamps</li>
                      </ul>
                    </div>
                    <div className="p-3 bg-background rounded-lg border border-red-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="h-4 w-4 text-red-600" />
                        <p className="font-medium">Background Checks</p>
                        <Badge variant="outline" className="text-xs font-mono">OAC 5123-2-02</Badge>
                      </div>
                      <ul className="text-muted-foreground space-y-1 ml-6">
                        <li>• Contact BCII immediately for verification letters</li>
                        <li>• Check your Webcheck account for records</li>
                        <li>• Document your request with timestamps</li>
                        <li className="text-red-600 font-medium">• This is a critical compliance area - act immediately</li>
                      </ul>
                    </div>
                    <div className="p-3 bg-background rounded-lg border border-purple-500/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Pill className="h-4 w-4 text-purple-600" />
                        <p className="font-medium">Medication Logs & Physician Orders</p>
                        <Badge variant="outline" className="text-xs font-mono">OAC 5123-17-04</Badge>
                      </div>
                      <ul className="text-muted-foreground space-y-1 ml-6">
                        <li>• Contact pharmacy for medication history</li>
                        <li>• Request copies from physician's office</li>
                        <li>• Check electronic health records if applicable</li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="post-audit">
                  <AccordionTrigger className="text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <FileEdit className="h-4 w-4 text-green-600" />
                      Post-Audit Recovery Actions
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 text-sm">
                    <div className="p-3 bg-green-500/5 rounded-lg border border-green-500/30">
                      <p className="font-medium text-green-700 dark:text-green-400 mb-2">Include in Your Plan of Correction:</p>
                      <ul className="text-muted-foreground space-y-2">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          <span>List each missing document with specific dates and individuals</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          <span>Explain root cause (e.g., staff turnover, filing error, system gap)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          <span>Document corrective action taken and completion dates</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          <span>Create systems to prevent recurrence (monthly audits, checklists)</span>
                        </li>
                      </ul>
                    </div>
                    <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="h-4 w-4 text-primary" />
                        <p className="font-medium text-primary">Pro Tip</p>
                      </div>
                      <p className="text-muted-foreground">
                        Surveyors evaluate your <strong>response</strong> to problems as much as the problems themselves. 
                        A calm, organized, proactive approach demonstrates strong leadership and commitment to quality care.
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              
              {/* Quick Link to POC Helper */}
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Need help creating a Plan of Correction?</p>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/poc-helper" className="gap-2">
                    POC Helper
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* View Toggle */}
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllPhases(!showAllPhases)}
              className="gap-2"
            >
              {showAllPhases ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  Hide Future Phases
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  Show All Phases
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
              Reset All
            </Button>
          </div>

          {/* Phase Tabs */}
          <Tabs value={activePhase} onValueChange={setActivePhase} className="mb-6">
            <TabsList className="w-full flex-wrap h-auto gap-1 p-1">
              <TabsTrigger value="all" className="flex-1 min-w-[80px]">
                All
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
                      "flex-1 min-w-[80px] gap-1 relative",
                      !isUnlocked && "opacity-50"
                    )}
                  >
                    {!isUnlocked && <Lock className="h-3 w-3 absolute top-1 right-1" />}
                    <Icon className="h-4 w-4 hidden sm:block" />
                    <span className="text-xs sm:text-sm">{phase.phase}</span>
                    {progress === 100 && <CheckCircle2 className="h-3 w-3 text-traffic-green" />}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          {/* Phases Content */}
          <div className="space-y-6">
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
