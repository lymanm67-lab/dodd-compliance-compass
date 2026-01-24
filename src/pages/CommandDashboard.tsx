import { useMemo, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Layout } from "@/components/Layout";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { cn } from "@/lib/utils";
import { AIAssistant } from "@/components/AIAssistant";
import { ConsultationForm } from "@/components/ConsultationForm";
import { ReviewCountdown } from "@/components/ReviewCountdown";
import { SnapshotPDFExport } from "@/components/SnapshotPDFExport";
import { SuccessJourney } from "@/components/SuccessJourney";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { SubscriptionStatusCard } from "@/components/SubscriptionStatusCard";
import { ColorfulMetricsDashboard } from "@/components/dashboard/ColorfulMetricsDashboard";
import { AIDenialAnalysis } from "@/components/billable/AIDenialAnalysis";
import { RealTimeClaimTracker } from "@/components/billable/RealTimeClaimTracker";
import { ScheduledBillingDigests } from "@/components/billable/ScheduledBillingDigests";
import { ClaimAppealsWorkflow } from "@/components/billable/ClaimAppealsWorkflow";
import { BillingPushNotifications } from "@/components/billable/BillingPushNotifications";
import { EVVReconciliationTool } from "@/components/billable/EVVReconciliationTool";
import { useDemo, demoSnapshotResults, demoSitePrepProgress, demoTrainingStatuses } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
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
    bgClass: "bg-[hsl(var(--traffic-green))]/10",
    textClass: "text-[hsl(var(--traffic-green))]",
    borderClass: "border-[hsl(var(--traffic-green))]/30",
    badgeClass: "bg-[hsl(var(--traffic-green))] text-white",
  },
  yellow: {
    label: "Needs Attention",
    bgClass: "bg-[hsl(var(--traffic-yellow))]/10",
    textClass: "text-[hsl(var(--traffic-yellow))]",
    borderClass: "border-[hsl(var(--traffic-yellow))]/30",
    badgeClass: "bg-[hsl(var(--traffic-yellow))] text-foreground",
  },
  red: {
    label: "Action Required",
    bgClass: "bg-[hsl(var(--traffic-red))]/10",
    textClass: "text-[hsl(var(--traffic-red))]",
    borderClass: "border-[hsl(var(--traffic-red))]/30",
    badgeClass: "bg-[hsl(var(--traffic-red))] text-white",
  },
};

type ResultsMap = Record<string, TrafficLight>;

export default function CommandDashboard() {
  const [sitePrepStates] = useLocalStorage<SitePrepItemState[]>("sitePrepStates", []);
  const [trainingStatuses] = useLocalStorage<StaffTrainingStatus[]>("trainingStatuses", []);
  const [logs] = useLocalStorage<LogEntry[]>("complianceLogs", []);
  const [customStaff] = useLocalStorage<StaffMember[]>("staffMembers", sampleStaff);
  
  // Demo mode
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const showDemoData = isDemoMode && settings.showAnalytics;
  
  // Snapshot results from localStorage
  const [snapshotResults, setSnapshotResults] = useState<ResultsMap | null>(null);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);
  
  useEffect(() => {
    const savedResults = localStorage.getItem("complianceResults");
    const savedDate = localStorage.getItem("snapshotDate");
    if (savedResults) {
      setSnapshotResults(JSON.parse(savedResults));
    } else if (showDemoData) {
      setSnapshotResults(demoSnapshotResults as ResultsMap);
    }
    if (savedDate) {
      setSnapshotDate(savedDate);
    } else if (showDemoData) {
      setSnapshotDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
    }
  }, [showDemoData]);
  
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

  const quickActions = [
    { href: "/site-prep", label: "Site Prep Checklist", icon: ClipboardCheck, color: "bg-blue-500" },
    { href: "/training", label: "Training Matrix", icon: GraduationCap, color: "bg-green-500" },
    { href: "/logs", label: "Add Log Entry", icon: FileText, color: "bg-purple-500" },
    { href: "/evaluate", label: "AI Idea Evaluator", icon: Lightbulb, color: "bg-gold" },
    { href: "/onboarding", label: "Staff Onboarding", icon: Users, color: "bg-orange-500" },
    { href: "/calendar", label: "Compliance Calendar", icon: Calendar, color: "bg-indigo-500" },
  ];

  // Risk assessment summary
  const riskLevel = trainingStats.expired > 0 || sitePrepStats.percentage < 50 
    ? "high" 
    : trainingStats.expiringSoon > 2 || sitePrepStats.percentage < 80 
    ? "medium" 
    : "low";

  return (
    <Layout>
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Compliance Command Center
              </h1>
              <p className="text-muted-foreground mt-1">
                {format(new Date(), "EEEE, MMMM d, yyyy")}
              </p>
            </div>
            <ConsultationForm />
          </div>

          {/* Colorful Billing Metrics Dashboard */}
          <ColorfulMetricsDashboard />

          {/* Billing Features Tabs */}
          <Tabs defaultValue="overview" className="mb-8">
            <TabsList className="grid w-full grid-cols-7 mb-4">
              <TabsTrigger value="overview" className="gap-1">
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="claims" className="gap-1">
                <Activity className="w-4 h-4" />
                <span className="hidden sm:inline">Live Claims</span>
              </TabsTrigger>
              <TabsTrigger value="evv" className="gap-1">
                <FileCheck className="w-4 h-4" />
                <span className="hidden sm:inline">EVV</span>
              </TabsTrigger>
              <TabsTrigger value="appeals" className="gap-1">
                <Gavel className="w-4 h-4" />
                <span className="hidden sm:inline">Appeals</span>
              </TabsTrigger>
              <TabsTrigger value="analysis" className="gap-1">
                <Brain className="w-4 h-4" />
                <span className="hidden sm:inline">AI Analysis</span>
              </TabsTrigger>
              <TabsTrigger value="digests" className="gap-1">
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">Digests</span>
              </TabsTrigger>
              <TabsTrigger value="alerts" className="gap-1">
                <BellRing className="w-4 h-4" />
                <span className="hidden sm:inline">Alerts</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview">
              {/* Demo Data Indicator */}
              {showDemoData && (sitePrepStates.length === 0 || trainingStatuses.length === 0) && (
                <DemoDataIndicator 
                  show={true} 
                  label="Showing demo metrics - your real data will appear once you start using the app"
                  className="mb-6"
                />
              )}

          {/* Risk/Opportunity Snapshot */}
          <Card className={cn(
            "mb-6 border-2",
            riskLevel === "high" ? "bg-traffic-red/5 border-traffic-red/30" :
            riskLevel === "medium" ? "bg-traffic-yellow/5 border-traffic-yellow/30" :
            "bg-traffic-green/5 border-traffic-green/30"
          )}>
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                  riskLevel === "high" ? "bg-traffic-red/20" :
                  riskLevel === "medium" ? "bg-traffic-yellow/20" :
                  "bg-traffic-green/20"
                )}>
                  {riskLevel === "high" ? (
                    <AlertTriangle className="h-6 w-6 text-traffic-red" />
                  ) : riskLevel === "medium" ? (
                    <Clock className="h-6 w-6 text-traffic-yellow" />
                  ) : (
                    <CheckCircle2 className="h-6 w-6 text-traffic-green" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className={cn(
                    "font-semibold",
                    riskLevel === "high" ? "text-traffic-red" :
                    riskLevel === "medium" ? "text-traffic-yellow" :
                    "text-traffic-green"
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

          {/* Subscription Status & Success Journey */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <SuccessJourney variant="full" />
            </div>
            <div>
              <SubscriptionStatusCard />
            </div>
          </div>

          {/* Snapshot Results Section */}
          {snapshotResults && (
            <Card className="mb-6 border-2 border-accent/30">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Shield className="h-5 w-5 text-accent" />
                      Your Compliance Snapshot
                    </CardTitle>
                    {formattedSnapshotDate && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Taken on {formattedSnapshotDate}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <SnapshotPDFExport results={snapshotResults} snapshotDate={snapshotDate} />
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/snapshot">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Retake
                      </Link>
                    </Button>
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
                          "p-3 rounded-lg border",
                          config.bgClass,
                          config.borderClass
                        )}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className={cn("h-4 w-4", config.textClass)} />
                          <span className="font-medium text-sm">{domain.scaleKey}</span>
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

          {/* Start Journey CTA for users without Snapshot */}
          {!snapshotResults && (
            <Card className="mb-6 border-2 border-dashed border-primary/50 bg-gradient-to-r from-primary/5 to-accent/5">
              <CardContent className="py-8">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-display font-bold text-foreground mb-2">
                    Start Your Compliance Journey
                  </h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Take our 5-minute Compliance Snapshot to identify your strengths and areas for improvement. 
                    This is the first step toward being audit-ready.
                  </p>
                  <Button asChild size="lg" className="gap-2">
                    <Link to="/snapshot">
                      Take Compliance Snapshot
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {quickActions.map((action) => (
              <Link key={action.href} to={action.href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 flex flex-col items-center text-center">
                    <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center mb-3`}>
                      <action.icon className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{action.label}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Feature Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Training Video Library Card */}
            <Link to="/training-videos">
              <Card className="hover:shadow-lg transition-all cursor-pointer h-full border-2 hover:border-primary/30 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display font-semibold text-foreground mb-1">
                        Training Video Library
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Access curated compliance training videos for your entire team
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          New Videos
                        </Badge>
                        <span className="text-xs text-primary font-medium flex items-center gap-1">
                          Watch Now <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* DODD Rule Changes Card */}
            <Link to="/dodd-changes">
              <Card className="hover:shadow-lg transition-all cursor-pointer h-full border-2 hover:border-primary/30 bg-gradient-to-br from-orange-500/5 to-amber-500/5">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display font-semibold text-foreground mb-1">
                        DODD Rule Changes
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Stay updated on 2025–2026 regulatory changes and compliance updates
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs border-orange-500/30 text-orange-600">
                          2025 Updates
                        </Badge>
                        <span className="text-xs text-primary font-medium flex items-center gap-1">
                          View Changes <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Review Countdown */}
            <ReviewCountdown />
            
            {/* Site Prep Progress */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-blue-500" />
                  Site Prep Readiness
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-3">
                  <Progress value={sitePrepStats.percentage} className="flex-1 h-3" />
                  <span className="text-2xl font-bold text-foreground">
                    {sitePrepStats.percentage}%
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{sitePrepStats.completed} completed</span>
                  <span>{sitePrepStats.inProgress} in progress</span>
                  <span>{sitePrepStats.total - sitePrepStats.completed - sitePrepStats.inProgress} remaining</span>
                </div>
                <Link to="/site-prep">
                  <Button variant="outline" size="sm" className="w-full mt-4">
                    View Checklist
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Training Status */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-green-500" />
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
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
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

          {/* Recent Activity */}
          <Card>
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
            </TabsContent>
            
            <TabsContent value="claims">
              <RealTimeClaimTracker />
            </TabsContent>
            
            <TabsContent value="evv">
              <EVVReconciliationTool />
            </TabsContent>
            
            <TabsContent value="appeals">
              <ClaimAppealsWorkflow />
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
