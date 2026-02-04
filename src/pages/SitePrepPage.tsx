import { useState, useMemo, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Layout } from "@/components/Layout";
import { SitePrepPDFExport } from "@/components/SitePrepPDFExport";
import { SitePrepItemDialog } from "@/components/SitePrepItemDialog";
import { PostVisitResults } from "@/components/PostVisitResults";
import { TextToSpeech } from "@/components/TextToSpeech";
import { SitePrepTTSInstructions } from "@/components/SitePrepTTSInstructions";
import { SuccessJourney } from "@/components/SuccessJourney";
import { useSitePrepProgress } from "@/hooks/useSitePrepProgress";
import { useSiteVisitDate } from "@/hooks/useSiteVisitDate";
import { useDemo, demoSitePrepProgress, demoSiteVisitDate } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { toast } from "sonner";
import { PageTooltipOverlay, RestartTooltipsButton } from "@/components/PageTooltipOverlay";
import {
  SitePrepItemState,
  SitePrepStatus,
  sitePrepItems,
  complianceDomains,
  sampleStaff,
  SitePrepItem,
} from "@/complianceModels";
import {
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  Building2,
  Shield,
  Users,
  Crown,
  Star,
  PartyPopper,
  ArrowRight,
  MousePointerClick,
  CalendarDays,
  User,
  FileText,
  Settings2,
  Cloud,
  CloudOff,
  Loader2,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link, useNavigate } from "react-router-dom";
import { PageTourHeader } from "@/components/PageTourHeader";
import { format, isPast, isToday, differenceInDays, differenceInHours } from "date-fns";

const domainIcons: Record<string, React.ElementType> = {
  structure: Building2,
  compliance: Shield,
  accountability: Users,
  leadership: Crown,
  excellence: Star,
};

const statusConfig: Record<SitePrepStatus, { label: string; icon: React.ElementType; color: string }> = {
  not_started: { label: "Not Started", icon: Circle, color: "text-muted-foreground" },
  in_progress: { label: "In Progress", icon: Clock, color: "text-traffic-yellow" },
  done: { label: "Done", icon: CheckCircle2, color: "text-traffic-green" },
};

type StatusFilter = "all" | "done" | "in_progress" | "not_started";

export default function SitePrepPage() {
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const [showDemoGlow, setShowDemoGlow] = useState(false);
  
  const {
    itemStates: realItemStates,
    loading,
    syncing,
    isLoggedIn,
    updateItem,
    cycleStatus,
    resetAll,
    getItemState: getRealItemState,
    getItemStatus: getRealItemStatus,
  } = useSitePrepProgress();
  
  const [activeTab, setActiveTab] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedItem, setSelectedItem] = useState<SitePrepItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  // Site visit date with cloud sync
  const { 
    siteVisitDate: realSiteVisitDate, 
    setSiteVisitDate, 
    loading: visitDateLoading, 
    syncing: visitDateSyncing 
  } = useSiteVisitDate();

  // Check if we should use demo data - always show demo data when demo mode is on
  const shouldUseDemoData = isDemoMode && settings.showSitePrep;

  // Show glow effect when demo data loads
  useEffect(() => {
    if (shouldUseDemoData && !showDemoGlow) {
      setShowDemoGlow(true);
      toast.info("Demo data loaded", { description: "Viewing sample site prep progress" });
      const timer = setTimeout(() => setShowDemoGlow(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [shouldUseDemoData]);
  
  // Create demo item states
  const demoItemStates: SitePrepItemState[] = useMemo(() => {
    if (!shouldUseDemoData) return [];
    return demoSitePrepProgress.map(item => ({
      itemId: item.itemId,
      status: item.status,
      notes: item.notes || "",
      assignedTo: item.assignedTo || "",
      dueDate: item.dueDate || "",
    }));
  }, [shouldUseDemoData]);

  // Use demo or real data
  const itemStates = shouldUseDemoData ? demoItemStates : realItemStates;
  
  const getItemState = (itemId: string): SitePrepItemState | undefined => {
    if (shouldUseDemoData) {
      return demoItemStates.find(s => s.itemId === itemId);
    }
    return getRealItemState(itemId);
  };
  
  const getItemStatus = (itemId: string): SitePrepStatus => {
    if (shouldUseDemoData) {
      const state = demoItemStates.find(s => s.itemId === itemId);
      return state?.status || "not_started";
    }
    return getRealItemStatus(itemId);
  };

  // Use demo or real site visit date
  const siteVisitDate = shouldUseDemoData ? new Date(demoSiteVisitDate) : realSiteVisitDate;

  const countdown = useMemo(() => {
    if (!siteVisitDate) return null;
    const now = new Date();
    const days = differenceInDays(siteVisitDate, now);
    const hours = differenceInHours(siteVisitDate, now) % 24;
    const isPastDate = isPast(siteVisitDate) && !isToday(siteVisitDate);
    return { days, hours, isPastDate, isToday: isToday(siteVisitDate) };
  }, [siteVisitDate]);

  const openItemDialog = (item: SitePrepItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const stats = useMemo(() => {
    const completed = itemStates.filter(s => s.status === "done").length;
    const inProgress = itemStates.filter(s => s.status === "in_progress").length;
    const total = sitePrepItems.length;
    const remaining = total - completed - inProgress;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, inProgress, remaining, total, percentage };
  }, [itemStates]);

  const domainStats = useMemo(() => {
    return complianceDomains.map(domain => {
      const domainItems = sitePrepItems.filter(item => item.domainId === domain.id);
      const completed = domainItems.filter(item => getItemStatus(item.id) === "done").length;
      const percentage = domainItems.length > 0 ? Math.round((completed / domainItems.length) * 100) : 0;
      return { ...domain, total: domainItems.length, completed, percentage };
    });
  }, [itemStates]);

  const filteredItems = useMemo(() => {
    let items = sitePrepItems;
    
    // Filter by domain
    if (activeTab !== "all") {
      items = items.filter(item => item.domainId === activeTab);
    }
    
    // Filter by status
    if (statusFilter !== "all") {
      items = items.filter(item => getItemStatus(item.id) === statusFilter);
    }
    
    return items;
  }, [activeTab, statusFilter, itemStates]);

  const isAllComplete = stats.percentage === 100;
  const prevCompleteRef = useRef(false);

  // Set completion flag on mount if already complete (for previously completed users)
  useEffect(() => {
    if (isAllComplete && !loading) {
      localStorage.setItem("sitePrepComplete", "true");
      window.dispatchEvent(new CustomEvent("sitePrepCompleted"));
    }
  }, [isAllComplete, loading]);

  // Trigger confetti and dispatch completion event when all items are completed
  useEffect(() => {
    if (isAllComplete && !prevCompleteRef.current && !loading) {
      // Set completion flag for SuccessJourney (especially for logged-in users with DB storage)
      localStorage.setItem("sitePrepComplete", "true");
      
      // Dispatch completion event for SuccessJourney to detect
      window.dispatchEvent(new CustomEvent("sitePrepCompleted"));
      
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#22c55e', '#eab308', '#3b82f6']
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#22c55e', '#eab308', '#3b82f6']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
    prevCompleteRef.current = isAllComplete;
  }, [isAllComplete, loading]);

  return (
    <Layout>
      <PageSEOConfig page="sitePrep" />
      <PageTooltipOverlay pageId="site-prep" />
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Navigation & Tour Header */}
          <PageTourHeader routePath="/site-prep" />
          
          {/* Demo Mode TTS Instructions */}
          <SitePrepTTSInstructions autoPlay={false} />
          
          {/* Demo Mode Indicator */}
          {shouldUseDemoData && (
            <DemoDataIndicator 
              show={true} 
              label="Viewing sample site prep progress" 
              className="mb-4"
              showGlow={showDemoGlow}
            />
          )}
          
          {/* Sync Status Banner */}
          {(loading || syncing) && !shouldUseDemoData && (
            <div className="mb-4 flex items-center justify-center gap-2 p-2 bg-primary/10 rounded-lg text-sm text-primary">
              <Loader2 className="h-4 w-4 animate-spin" />
              {syncing ? "Syncing your progress to your account..." : "Loading your progress..."}
            </div>
          )}
          
          {/* Logged-in indicator */}
          {!loading && !syncing && (
            <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
              {isLoggedIn ? (
                <>
                  <Cloud className="h-4 w-4 text-traffic-green" />
                  <span>Progress synced to your account</span>
                </>
              ) : (
                <>
                  <CloudOff className="h-4 w-4" />
                  <span>Progress saved locally • <Link to="/auth" className="text-primary hover:underline">Sign in</Link> to sync across devices</span>
                </>
              )}
            </div>
          )}

          {/* Header */}
          <div className="mb-6 text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
              Site Visit Prep
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Prepare for your next DODD survey
            </p>
          </div>

          {/* Journey Context */}
          <div className="mb-6">
            <SuccessJourney variant="compact" currentStep="site-prep" />
          </div>

          {/* Site Visit Countdown */}
          <Card className={cn(
            "mb-6 border",
            countdown?.isPastDate ? "border-traffic-red bg-traffic-red/5" :
            countdown?.isToday ? "border-traffic-yellow bg-traffic-yellow/5" :
            countdown ? "border-primary bg-primary/5" : "border-border"
          )}>
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-3 rounded-full",
                    countdown?.isPastDate ? "bg-traffic-red/20" :
                    countdown?.isToday ? "bg-traffic-yellow/20" :
                    countdown ? "bg-primary/20" : "bg-muted"
                  )}>
                    <CalendarDays className={cn(
                      "h-6 w-6",
                      countdown?.isPastDate ? "text-traffic-red" :
                      countdown?.isToday ? "text-traffic-yellow" :
                      countdown ? "text-primary" : "text-muted-foreground"
                    )} />
                  </div>
                  <div>
                    {siteVisitDate ? (
                      <>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">Site Visit Date</p>
                          {visitDateSyncing && (
                            <Loader2 className="h-3 w-3 animate-spin text-primary" />
                          )}
                        </div>
                        <p className="font-semibold text-foreground">
                          {format(siteVisitDate, "EEEE, MMMM d, yyyy")}
                        </p>
                        {countdown && (
                          <p className={cn(
                            "text-sm font-medium mt-1",
                            countdown.isPastDate ? "text-traffic-red" :
                            countdown.isToday ? "text-traffic-yellow" : "text-primary"
                          )}>
                            {countdown.isPastDate ? "Visit has passed" :
                             countdown.isToday ? "Visit is TODAY!" :
                             countdown.days === 0 ? `${countdown.hours} hours away` :
                             countdown.days === 1 ? "Tomorrow!" :
                             `${countdown.days} days away`}
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="font-medium text-foreground">Set Your Site Visit Date</p>
                        <p className="text-sm text-muted-foreground">Track your countdown & get email reminders</p>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={siteVisitDate ? "outline" : "default"} size="sm">
                        <CalendarDays className="h-4 w-4 mr-2" />
                        {siteVisitDate ? "Change Date" : "Set Date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <Calendar
                        mode="single"
                        selected={siteVisitDate}
                        onSelect={setSiteVisitDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {siteVisitDate && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSiteVisitDate(undefined)}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How to Use Instructions - Enhanced with examples */}
          <Card className="mb-6 border-gold/50 bg-gold/5">
            <CardContent className="py-4">
              <div className="flex items-start gap-3">
                <MousePointerClick className="h-5 w-5 text-gold flex-shrink-0 mt-0.5" />
                <div className="space-y-4 flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground mb-2">How to Use This Checklist</p>
                      <p className="text-sm text-muted-foreground mb-3">
                        <strong>Click the circle icon</strong> on any item to cycle through statuses:
                      </p>
                    </div>
                    <TextToSpeech 
                      text="How to Use This Checklist. Click the circle icon on any item to cycle through statuses: Not Started, In Progress, and Done. For example, the first click on an item like Policy manual is current turns it yellow, meaning In Progress. The second click on the same item turns it green, meaning Done. The third click resets it back to gray, meaning Not Started. You can also click the gear icon on any item to add due dates, assign staff members, or add notes. Set your site visit date above to see a countdown and get email reminders as your date approaches."
                      variant="button"
                      label="Listen"
                      className="flex-shrink-0"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
                    <span className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded bg-muted/50 border border-border">
                      <Circle className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                      <span className="hidden sm:inline">Not Started</span>
                      <span className="sm:hidden">○</span>
                    </span>
                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                    <span className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded bg-traffic-yellow/10 border border-traffic-yellow/30">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-traffic-yellow flex-shrink-0" />
                      <span className="hidden sm:inline">In Progress</span>
                      <span className="sm:hidden">...</span>
                    </span>
                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                    <span className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded bg-traffic-green/10 border border-traffic-green/30">
                      <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4 text-traffic-green flex-shrink-0" />
                      <span className="hidden sm:inline">Done</span>
                      <span className="sm:hidden">✓</span>
                    </span>
                  </div>
                  
                  {/* Example walkthrough */}
                  <div className="p-2 sm:p-3 bg-background/50 rounded-lg border border-border/50">
                    <p className="text-xs sm:text-sm font-medium text-foreground mb-2">Example:</p>
                    <ol className="text-xs sm:text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
                      <li className="leading-relaxed"><strong>First click</strong> on "Policy manual is current" → turns <span className="text-traffic-yellow font-medium whitespace-nowrap">yellow (In Progress)</span></li>
                      <li className="leading-relaxed"><strong>Second click</strong> on the same item → turns <span className="text-traffic-green font-medium whitespace-nowrap">green (Done)</span></li>
                      <li className="leading-relaxed"><strong>Third click</strong> resets it back to <span className="whitespace-nowrap">gray (Not Started)</span></li>
                    </ol>
                  </div>

                  {/* Additional features */}
                  <div className="flex flex-wrap gap-2 sm:gap-4 text-[10px] sm:text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Settings2 className="h-3 w-3 flex-shrink-0" />
                      <span className="hidden sm:inline">Click the gear icon to add due dates, assign staff, or add notes</span>
                      <span className="sm:hidden">Gear icon for details</span>
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completion CTA - Shows when 100% complete */}
          {isAllComplete && (
            <Card className="mb-6 border-2 border-traffic-green bg-gradient-to-br from-traffic-green/20 via-traffic-green/10 to-primary/10 animate-fade-in overflow-hidden relative">
              {/* Animated background pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,hsl(var(--traffic-green))_0%,transparent_50%)]" />
                <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,hsl(var(--primary))_0%,transparent_50%)]" />
              </div>
              <CardContent className="py-8 relative">
                <div className="flex flex-col items-center text-center gap-6">
                  {/* Trophy animation */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-traffic-green/30 rounded-full blur-xl animate-pulse" />
                    <div className="relative p-4 rounded-full bg-gradient-to-br from-traffic-green to-traffic-green/80 shadow-lg">
                      <PartyPopper className="h-12 w-12 text-white animate-bounce" />
                    </div>
                    <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full p-1">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  </div>
                  
                  {/* Celebration message */}
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-foreground">
                      🎉 Congratulations! You're Ready! 🎉
                    </h3>
                    <p className="text-lg text-traffic-green font-semibold">
                      All {stats.total} checklist items completed!
                    </p>
                    <p className="text-muted-foreground max-w-md">
                      Your preparation is complete. Now it's time to focus on your mental readiness with the 90-Day Game Plan.
                    </p>
                  </div>
                  
                  {/* Achievement badge */}
                  <div className="flex items-center gap-2 px-4 py-2 bg-background/80 rounded-full border border-traffic-green/30">
                    <Star className="h-5 w-5 text-gold fill-gold" />
                    <span className="text-sm font-medium">Site Prep Master</span>
                    <Star className="h-5 w-5 text-gold fill-gold" />
                  </div>
                  
                  {/* Action buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 mt-2">
                    <Button asChild size="lg" className="bg-primary hover:bg-primary/90 shadow-lg">
                      <Link to="/game-plan">
                        <CalendarDays className="h-5 w-5 mr-2" />
                        Start 90-Day Game Plan
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </Link>
                    </Button>
                    <SitePrepPDFExport states={itemStates} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Game Plan CTA - Shows when progress is high but not complete */}
          {stats.percentage >= 50 && stats.percentage < 100 && (
            <Card className="mb-6 border-primary/30 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CalendarDays className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm sm:text-base">Ready to level up?</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">Start your 90-Day Game Plan</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild className="flex-shrink-0 w-full sm:w-auto">
                    <Link to="/game-plan">
                      <span className="sm:hidden">Game Plan</span>
                      <span className="hidden sm:inline">View Game Plan</span>
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Risk Framing Note */}
          <Card className="mb-6 bg-navy/5 border-navy/20">
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Not just a checklist:</strong> Each incomplete item represents 
                potential risk — to your certification, your finances, or your team's wellbeing. 
                Completing these items reduces your chances of being cited and increases confidence for your next survey.
              </p>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card className="mb-6">
            <CardContent className="py-6">
              <div className="flex items-center gap-4 mb-4">
                <Progress value={stats.percentage} className="flex-1 h-4" />
                <span className="text-3xl font-bold text-foreground">
                  {stats.percentage}%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <button
                  onClick={() => setStatusFilter(statusFilter === "done" ? "all" : "done")}
                  className={cn(
                    "p-3 rounded-lg transition-all",
                    statusFilter === "done" ? "bg-traffic-green/20 ring-2 ring-traffic-green" : "hover:bg-muted"
                  )}
                >
                  <p className="text-2xl font-bold text-traffic-green">{stats.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </button>
                <button
                  onClick={() => setStatusFilter(statusFilter === "in_progress" ? "all" : "in_progress")}
                  className={cn(
                    "p-3 rounded-lg transition-all",
                    statusFilter === "in_progress" ? "bg-traffic-yellow/20 ring-2 ring-traffic-yellow" : "hover:bg-muted"
                  )}
                >
                  <p className="text-2xl font-bold text-traffic-yellow">{stats.inProgress}</p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </button>
                <button
                  onClick={() => setStatusFilter(statusFilter === "not_started" ? "all" : "not_started")}
                  className={cn(
                    "p-3 rounded-lg transition-all",
                    statusFilter === "not_started" ? "bg-muted ring-2 ring-border" : "hover:bg-muted"
                  )}
                >
                  <p className="text-2xl font-bold text-muted-foreground">{stats.remaining}</p>
                  <p className="text-sm text-muted-foreground">Remaining</p>
                </button>
              </div>
              {statusFilter !== "all" && (
                <div className="text-center mt-4">
                  <Button variant="ghost" size="sm" onClick={() => setStatusFilter("all")}>
                    Clear Filter
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Domain Progress */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            {domainStats.map(domain => {
              const Icon = domainIcons[domain.id] || Shield;
              return (
                <Card 
                  key={domain.id}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    activeTab === domain.id && "ring-2 ring-gold"
                  )}
                  onClick={() => setActiveTab(activeTab === domain.id ? "all" : domain.id)}
                >
                  <CardContent className="p-3 text-center">
                    <Icon className="h-5 w-5 mx-auto mb-1 text-navy" />
                    <p className="text-xs font-medium truncate">{domain.name}</p>
                    <p className="text-lg font-bold text-foreground">{domain.percentage}%</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Status Filter Dropdown for Mobile */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4" data-demo="filter-domain">
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="done">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                    Completed ({stats.completed})
                  </span>
                </SelectItem>
                <SelectItem value="in_progress">
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-traffic-yellow" />
                    In Progress ({stats.inProgress})
                  </span>
                </SelectItem>
                <SelectItem value="not_started">
                  <span className="flex items-center gap-2">
                    <Circle className="h-4 w-4 text-muted-foreground" />
                    Remaining ({stats.remaining})
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4 h-auto flex flex-wrap sm:inline-flex sm:flex-nowrap w-full sm:w-auto gap-1 p-1">
              <TabsTrigger value="all" className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
                <span className="sm:hidden">All</span>
                <span className="hidden sm:inline">All Items</span>
              </TabsTrigger>
              {complianceDomains.map(domain => (
                <TabsTrigger key={domain.id} value={domain.id} className="flex-1 sm:flex-none text-xs sm:text-sm px-2 sm:px-3">
                  <span className="sm:hidden">{domain.name.split(' ')[0]}</span>
                  <span className="hidden sm:inline">{domain.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeTab}>
              <Card>
                <CardContent className="p-4">
                  {filteredItems.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No items match your current filters.</p>
                      <Button variant="link" onClick={() => { setStatusFilter("all"); setActiveTab("all"); }}>
                        Clear all filters
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredItems.map(item => {
                        const status = getItemStatus(item.id);
                        const itemState = getItemState(item.id);
                        const config = statusConfig[status];
                        const StatusIcon = config.icon;
                        const domain = complianceDomains.find(d => d.id === item.domainId);
                        const assignedStaff = itemState?.assignedTo ? sampleStaff.find(s => s.id === itemState.assignedTo) : null;
                        const dueDate = itemState?.dueDate ? new Date(itemState.dueDate) : null;
                        const isOverdue = dueDate && isPast(dueDate) && !isToday(dueDate) && status !== "done";
                        const isDueToday = dueDate && isToday(dueDate) && status !== "done";

                        return (
                          <div
                            key={item.id}
                            data-demo={filteredItems.indexOf(item) === 0 ? "checklist-item" : undefined}
                            className={cn(
                              "flex items-start gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg transition-all group",
                              status === "done" ? "bg-traffic-green/10" :
                              status === "in_progress" ? "bg-traffic-yellow/10" :
                              "bg-muted/50 hover:bg-muted",
                              isOverdue && "ring-2 ring-destructive/50"
                            )}
                          >
                            {/* Clickable status icon */}
                            <button
                              onClick={() => cycleStatus(item.id)}
                              className="flex-shrink-0 p-1 -m-1 rounded hover:bg-background/50 transition-colors"
                              title="Click to change status"
                            >
                              <StatusIcon className={cn("h-5 w-5", config.color)} />
                            </button>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start gap-2 flex-wrap">
                                <p className={cn(
                                  "font-medium text-sm sm:text-base leading-tight",
                                  status === "done" && "line-through text-muted-foreground"
                                )}>
                                  {item.text}
                                </p>
                                {activeTab === "all" && domain && (
                                  <Badge variant="secondary" className="text-[10px] sm:text-xs px-1.5 whitespace-nowrap flex-shrink-0">
                                    <span className="sm:hidden">{domain.name.split(' ')[0]}</span>
                                    <span className="hidden sm:inline">{domain.name}</span>
                                  </Badge>
                                )}
                              </div>
                              {item.hint && (
                                <p className="text-sm text-muted-foreground mt-0.5">{item.hint}</p>
                              )}
                              
                              {/* Item metadata row */}
                              {(assignedStaff || dueDate || itemState?.notes) && (
                                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                                  {assignedStaff && (
                                    <span className="flex items-center gap-1 text-muted-foreground">
                                      <User className="h-3 w-3" />
                                      {assignedStaff.name}
                                    </span>
                                  )}
                                  {dueDate && (
                                    <span className={cn(
                                      "flex items-center gap-1",
                                      isOverdue ? "text-destructive font-medium" :
                                      isDueToday ? "text-traffic-yellow font-medium" :
                                      "text-muted-foreground"
                                    )}>
                                      <CalendarDays className="h-3 w-3" />
                                      {isOverdue ? "Overdue: " : isDueToday ? "Due today: " : ""}
                                      {format(dueDate, "MMM d")}
                                    </span>
                                  )}
                                  {itemState?.notes && (
                                    <span className="flex items-center gap-1 text-muted-foreground">
                                      <FileText className="h-3 w-3" />
                                      Has notes
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                              <Badge variant="outline" className={cn("text-[10px] sm:text-xs px-1.5 sm:px-2 whitespace-nowrap", config.color)}>
                                <span className="sm:hidden">
                                  {status === "done" ? "✓" : status === "in_progress" ? "..." : "○"}
                                </span>
                                <span className="hidden sm:inline">{config.label}</span>
                              </Badge>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 sm:h-7 sm:w-7 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                                onClick={(e) => openItemDialog(item, e)}
                                title="Edit details"
                              >
                                <Settings2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Bottom CTA Section */}
          <Card className={cn(
            "mt-8 border-2 transition-all",
            isAllComplete 
              ? "border-traffic-green bg-traffic-green/10" 
              : "border-dashed border-muted-foreground/30 bg-muted/20"
          )}>
            <CardContent className="py-8">
              {isAllComplete ? (
                <div className="flex flex-col items-center text-center gap-6">
                  <div className="p-4 rounded-full bg-traffic-green/20">
                    <PartyPopper className="h-10 w-10 text-traffic-green" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">You're All Set!</h3>
                    <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                      All {stats.total} items are complete. You're well-prepared for your site visit.
                    </p>
                  </div>
                  
                  {/* Export Actions */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <SitePrepPDFExport states={itemStates} />
                    <Button asChild>
                      <Link to="/command-center">
                        Go to Command Center
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </div>

                  {/* Next Steps */}
                  <div className="w-full max-w-2xl pt-6 border-t border-border/50">
                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
                      Recommended Next Steps
                    </h4>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <Link 
                        to="/compliance-calendar" 
                        className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                      >
                        <CalendarDays className="h-5 w-5 text-primary mb-2" />
                        <p className="font-medium text-foreground group-hover:text-primary transition-colors">Review Calendar</p>
                        <p className="text-xs text-muted-foreground mt-1">Check upcoming compliance dates</p>
                      </Link>
                      <Link 
                        to="/certifications" 
                        className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                      >
                        <Shield className="h-5 w-5 text-primary mb-2" />
                        <p className="font-medium text-foreground group-hover:text-primary transition-colors">Check Certifications</p>
                        <p className="text-xs text-muted-foreground mt-1">Verify staff credentials are current</p>
                      </Link>
                      <Link 
                        to="/training" 
                        className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                      >
                        <Users className="h-5 w-5 text-primary mb-2" />
                        <p className="font-medium text-foreground group-hover:text-primary transition-colors">Training Status</p>
                        <p className="text-xs text-muted-foreground mt-1">Ensure all training is up to date</p>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="text-4xl font-bold text-primary">{stats.percentage}%</div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {stats.remaining} items remaining
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Keep going! Complete all items to be fully prepared for your site visit.
                    </p>
                  </div>
                  {stats.percentage >= 75 && (
                    <Badge variant="secondary" className="text-traffic-yellow border-traffic-yellow/30">
                      Almost there!
                    </Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Post-Visit Results Section - Shows after visit date */}
          {siteVisitDate && countdown && (countdown.isPastDate || countdown.isToday) && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-foreground mb-4">Post-Visit Results</h3>
              <PostVisitResults 
                visitDate={siteVisitDate} 
                onResultSaved={() => setSiteVisitDate(undefined)} 
              />
            </div>
          )}

          {/* Score-Based Next Steps */}
          <Card className="mt-6 border-primary/30 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-primary" />
                Recommended Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.percentage === 100 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Excellent! Your checklist is complete. Now focus on mental and procedural readiness.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Link 
                      to="/game-plan"
                      className="group p-4 rounded-lg bg-background border-2 border-primary hover:bg-primary/10 transition-all text-left"
                    >
                      <CalendarDays className="h-6 w-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
                      <p className="font-semibold text-foreground group-hover:text-primary transition-colors">Start 90-Day Game Plan</p>
                      <p className="text-xs text-muted-foreground mt-1">Mental & procedural prep for your visit</p>
                    </Link>
                    <Link 
                      to="/report"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <FileText className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Generate Report</p>
                      <p className="text-xs text-muted-foreground mt-1">Create a compliance status report</p>
                    </Link>
                  </div>
                </div>
              ) : stats.percentage >= 75 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    You're almost there! Focus on completing the remaining {stats.remaining} items.
                  </p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <Link 
                      to="/game-plan"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <CalendarDays className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Preview Game Plan</p>
                      <p className="text-xs text-muted-foreground mt-1">See what's next after completion</p>
                    </Link>
                    <Link 
                      to="/certifications"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <Shield className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Check Certifications</p>
                      <p className="text-xs text-muted-foreground mt-1">Verify staff credentials</p>
                    </Link>
                    <Link 
                      to="/training"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <Users className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Training Status</p>
                      <p className="text-xs text-muted-foreground mt-1">Review staff training</p>
                    </Link>
                  </div>
                </div>
              ) : stats.percentage >= 50 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Good progress! Keep going to reach 100% completion.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Link 
                      to="/documents"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <FileText className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Document Vault</p>
                      <p className="text-xs text-muted-foreground mt-1">Organize your documentation</p>
                    </Link>
                    <Link 
                      to="/calendar"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <CalendarDays className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Compliance Calendar</p>
                      <p className="text-xs text-muted-foreground mt-1">Track important dates</p>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Just getting started? Focus on completing items one domain at a time.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Link 
                      to="/mindset"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <Star className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Mindset Framework</p>
                      <p className="text-xs text-muted-foreground mt-1">Build your "I WILL" mindset</p>
                    </Link>
                    <Link 
                      to="/training"
                      className="group p-4 rounded-lg bg-background border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <Users className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">Training Matrix</p>
                      <p className="text-xs text-muted-foreground mt-1">Track staff training</p>
                    </Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bottom Actions */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-6 pb-4">
            <SitePrepPDFExport states={itemStates} />
            <Button variant="outline" onClick={resetAll} disabled={loading || syncing}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset Progress
            </Button>
          </div>

          {/* Item Detail Dialog */}
          <SitePrepItemDialog
            item={selectedItem}
            state={selectedItem ? getItemState(selectedItem.id) : undefined}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onUpdate={updateItem}
            onStatusChange={cycleStatus}
          />
        </div>
      </div>
    </Layout>
  );
}
