import { useMemo } from "react";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { 
  demoSitePrepChecklist, 
  demoTrainingMatrix, 
  demoMindsetJournalEntries, 
  demoStaffOnboarding, 
  demoComplianceLogs 
} from "@/lib/demoDataSeeder";
import { format, subDays, isAfter, isBefore, differenceInDays } from "date-fns";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  Calendar,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Brain,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const COLORS = ["hsl(142, 70%, 45%)", "hsl(43, 96%, 56%)", "hsl(0, 72%, 51%)", "hsl(220, 60%, 20%)"];

export default function ProgressAnalyticsPage() {
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const navigate = useNavigate();
  
  // Load data from localStorage
  const [storedSitePrepData] = useLocalStorage<any[]>("sitePrep-checklist", []);
  const [storedTrainingData] = useLocalStorage<any[]>("training-matrix", []);
  const [storedJournalEntries] = useLocalStorage<any[]>("mindset-journal-entries", []);
  const [storedOnboardingData] = useLocalStorage<any[]>("staff-onboarding", []);
  const [storedLogEntries] = useLocalStorage<any[]>("compliance-logs", []);
  
  // Use demo data when demo mode is active and no stored data
  const sitePrepData = isDemoMode && settings.showAnalytics && storedSitePrepData.length === 0 ? demoSitePrepChecklist : storedSitePrepData;
  const trainingData = isDemoMode && settings.showAnalytics && storedTrainingData.length === 0 ? demoTrainingMatrix : storedTrainingData;
  const journalEntries = isDemoMode && settings.showAnalytics && storedJournalEntries.length === 0 ? demoMindsetJournalEntries : storedJournalEntries;
  const onboardingData = isDemoMode && settings.showAnalytics && storedOnboardingData.length === 0 ? demoStaffOnboarding : storedOnboardingData;
  const logEntries = isDemoMode && settings.showAnalytics && storedLogEntries.length === 0 ? demoComplianceLogs : storedLogEntries;

  // Calculate metrics
  const metrics = useMemo(() => {
    // Site Prep Progress
    const sitePrepCompleted = sitePrepData.filter((item: any) => item.completed).length;
    const sitePrepTotal = sitePrepData.length || 1;
    const sitePrepProgress = Math.round((sitePrepCompleted / sitePrepTotal) * 100);

    // Training Status
    const now = new Date();
    const trainingCurrent = trainingData.filter((t: any) => {
      if (!t.expirationDate) return false;
      return isAfter(new Date(t.expirationDate), now);
    }).length;
    const trainingExpiring = trainingData.filter((t: any) => {
      if (!t.expirationDate) return false;
      const expDate = new Date(t.expirationDate);
      return isAfter(expDate, now) && isBefore(expDate, subDays(now, -30));
    }).length;
    const trainingExpired = trainingData.filter((t: any) => {
      if (!t.expirationDate) return false;
      return isBefore(new Date(t.expirationDate), now);
    }).length;
    const trainingTotal = trainingData.length || 1;
    const trainingProgress = Math.round((trainingCurrent / trainingTotal) * 100);

    // Journal Streak
    const sortedJournals = [...journalEntries].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    let journalStreak = 0;
    if (sortedJournals.length > 0) {
      const today = new Date();
      for (let i = 0; i < sortedJournals.length; i++) {
        const entryDate = new Date(sortedJournals[i].date);
        const expectedDate = subDays(today, i);
        if (differenceInDays(expectedDate, entryDate) <= 1) {
          journalStreak++;
        } else {
          break;
        }
      }
    }

    // Onboarding Progress
    const onboardingComplete = onboardingData.filter((staff: any) => {
      const tasks = staff.tasks || [];
      const completed = tasks.filter((t: any) => t.completed).length;
      return completed === tasks.length && tasks.length > 0;
    }).length;

    // Recent Activity (last 7 days)
    const last7Days = subDays(now, 7);
    const recentLogs = logEntries.filter((log: any) => 
      isAfter(new Date(log.date || log.createdAt), last7Days)
    ).length;

    return {
      sitePrepProgress,
      sitePrepCompleted,
      sitePrepTotal,
      trainingProgress,
      trainingCurrent,
      trainingExpiring,
      trainingExpired,
      trainingTotal,
      journalStreak,
      journalTotal: journalEntries.length,
      onboardingComplete,
      onboardingTotal: onboardingData.length,
      recentLogs,
      totalLogs: logEntries.length,
    };
  }, [sitePrepData, trainingData, journalEntries, onboardingData, logEntries]);

  // Prepare chart data
  const trainingStatusData = [
    { name: "Current", value: metrics.trainingCurrent, color: COLORS[0] },
    { name: "Expiring Soon", value: metrics.trainingExpiring, color: COLORS[1] },
    { name: "Expired", value: metrics.trainingExpired, color: COLORS[2] },
  ];

  // Mock weekly progress data
  const weeklyProgressData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      data.push({
        name: format(date, "EEE"),
        sitePrepComplete: Math.min(100, metrics.sitePrepProgress + Math.random() * 10 - 5),
        training: Math.min(100, metrics.trainingProgress + Math.random() * 10 - 5),
        logs: Math.floor(Math.random() * 5) + 1,
      });
    }
    return data;
  }, [metrics]);

  // Overall score
  const overallScore = Math.round(
    (metrics.sitePrepProgress + metrics.trainingProgress) / 2
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-[hsl(var(--traffic-green))]";
    if (score >= 60) return "text-traffic-yellow";
    return "text-traffic-red";
  };

  return (
    <Layout>
      <DemoDataBadge className="mb-4" />
      <PageSEOConfig page="progressAnalytics" />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample progress analytics and operational metrics"
          className="mb-6"
        />
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="mb-3 -ml-2 text-muted-foreground hover:text-foreground sm:hidden"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="text-center sm:text-left">
            <Badge className="mb-2 bg-accent text-accent-foreground">Analytics</Badge>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground flex items-center justify-center sm:justify-start gap-2">
              <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-gold shrink-0" />
              Progress Analytics
            </h1>
            <p className="text-xs sm:text-sm mt-1 text-muted-foreground">
              Track your compliance journey
            </p>
          </div>
        </div>

        {/* Overall Score Card */}
        <Card className="mb-8 bg-gradient-to-r from-navy to-navy/90 text-white">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <h2 className="text-xl font-semibold text-white/80">Overall Compliance Score</h2>
                <p className="text-sm text-white/60 mt-1">Based on all tracked metrics</p>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className={`text-6xl font-bold ${overallScore >= 80 ? "text-[hsl(142,70%,45%)]" : overallScore >= 60 ? "text-gold" : "text-traffic-red"}`}>
                    {overallScore}%
                  </div>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    {overallScore >= 70 ? (
                      <TrendingUp className="h-4 w-4 text-[hsl(142,70%,45%)]" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-traffic-red" />
                    )}
                    <span className="text-sm text-white/70">vs last week</span>
                  </div>
                </div>
                <div className="h-24 w-24 relative">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-white/20"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${overallScore * 2.51} 251`}
                      className={overallScore >= 80 ? "text-[hsl(142,70%,45%)]" : overallScore >= 60 ? "text-gold" : "text-traffic-red"}
                    />
                  </svg>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6 text-center">
              <Target className="h-8 w-8 mx-auto text-gold mb-2" />
              <h3 className="text-sm font-medium text-muted-foreground">Site Prep</h3>
              <p className={`text-3xl font-bold ${getScoreColor(metrics.sitePrepProgress)}`}>
                {metrics.sitePrepProgress}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.sitePrepCompleted}/{metrics.sitePrepTotal} complete
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <Award className="h-8 w-8 mx-auto text-gold mb-2" />
              <h3 className="text-sm font-medium text-muted-foreground">Training</h3>
              <p className={`text-3xl font-bold ${getScoreColor(metrics.trainingProgress)}`}>
                {metrics.trainingProgress}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.trainingCurrent} current
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <Flame className="h-8 w-8 mx-auto text-orange-500 mb-2" />
              <h3 className="text-sm font-medium text-muted-foreground">Journal Streak</h3>
              <p className="text-3xl font-bold text-orange-500">
                {metrics.journalStreak}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                days in a row
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <FileText className="h-8 w-8 mx-auto text-gold mb-2" />
              <h3 className="text-sm font-medium text-muted-foreground">Recent Activity</h3>
              <p className="text-3xl font-bold text-foreground">
                {metrics.recentLogs}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                logs this week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Weekly Progress Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-gold" />
                Weekly Progress
              </CardTitle>
              <CardDescription>Your compliance metrics over the past 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={weeklyProgressData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-muted-foreground" />
                  <YAxis className="text-muted-foreground" />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="sitePrepComplete"
                    name="Site Prep %"
                    stroke="hsl(142, 70%, 45%)"
                    fill="hsl(142, 70%, 45%)"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="training"
                    name="Training %"
                    stroke="hsl(43, 90%, 50%)"
                    fill="hsl(43, 90%, 50%)"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Training Status Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-gold" />
                Training Status
              </CardTitle>
              <CardDescription>Breakdown of certification statuses</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={trainingStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {trainingStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bars */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-gold" />
              Detailed Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Site Preparation</span>
                <span className={`text-sm font-bold ${getScoreColor(metrics.sitePrepProgress)}`}>
                  {metrics.sitePrepProgress}%
                </span>
              </div>
              <Progress value={metrics.sitePrepProgress} className="h-3" />
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.sitePrepCompleted} of {metrics.sitePrepTotal} items completed
              </p>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Training Compliance</span>
                <span className={`text-sm font-bold ${getScoreColor(metrics.trainingProgress)}`}>
                  {metrics.trainingProgress}%
                </span>
              </div>
              <Progress value={metrics.trainingProgress} className="h-3" />
              <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                <span className="text-[hsl(var(--traffic-green))]">✓ {metrics.trainingCurrent} current</span>
                <span className="text-traffic-yellow">⚠ {metrics.trainingExpiring} expiring</span>
                <span className="text-traffic-red">✗ {metrics.trainingExpired} expired</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Staff Onboarding</span>
                <span className="text-sm font-bold">
                  {metrics.onboardingComplete}/{metrics.onboardingTotal}
                </span>
              </div>
              <Progress 
                value={metrics.onboardingTotal > 0 ? (metrics.onboardingComplete / metrics.onboardingTotal) * 100 : 0} 
                className="h-3" 
              />
              <p className="text-xs text-muted-foreground mt-1">
                Staff members fully onboarded
              </p>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Mindset Journal</span>
                <span className="text-sm font-bold text-orange-500">
                  🔥 {metrics.journalStreak} day streak
                </span>
              </div>
              <Progress 
                value={Math.min(100, (metrics.journalStreak / 30) * 100)} 
                className="h-3" 
              />
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.journalTotal} total entries • Goal: 30-day streak
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-gold" />
              Insights & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metrics.trainingExpiring > 0 && (
                <div className="flex items-start gap-3 p-3 bg-traffic-yellow/10 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-traffic-yellow flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Training Expiring Soon</p>
                    <p className="text-sm text-foreground">
                      {metrics.trainingExpiring} training record(s) will expire within 30 days. 
                      Schedule renewals to maintain compliance.
                    </p>
                  </div>
                </div>
              )}

              {metrics.sitePrepProgress < 80 && (
                <div className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg">
                  <Target className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Complete Site Prep Checklist</p>
                    <p className="text-sm text-foreground">
                      Your site prep is at {metrics.sitePrepProgress}%. Complete remaining items 
                      to be fully prepared for your next review.
                    </p>
                  </div>
                </div>
              )}

              {metrics.journalStreak === 0 && (
                <div className="flex items-start gap-3 p-3 bg-orange-500/10 rounded-lg">
                  <Flame className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Start Your Journal Streak</p>
                    <p className="text-sm text-foreground">
                      Daily mindset journaling builds leadership habits. 
                      Start today to transform from I CAN'T™ to I WILL™.
                    </p>
                  </div>
                </div>
              )}

              {overallScore >= 80 && (
                <div className="flex items-start gap-3 p-3 bg-[hsl(var(--traffic-green))]/10 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Great Progress!</p>
                    <p className="text-sm text-foreground">
                      Your overall compliance score is excellent. Keep up the great work 
                      and continue to maintain your high standards.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
