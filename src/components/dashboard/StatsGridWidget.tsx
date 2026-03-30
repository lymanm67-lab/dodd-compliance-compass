import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReviewCountdown } from "@/components/ReviewCountdown";
import {
  ClipboardCheck,
  GraduationCap,
  TrendingUp,
  FileText,
  Users,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { differenceInDays, parseISO, isPast, format } from "date-fns";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSitePrepProgress } from "@/hooks/useSitePrepProgress";
import { useDemo, demoSitePrepProgress, demoTrainingStatuses } from "@/contexts/DemoContext";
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

export function useComplianceStats() {
  const { itemStates: sitePrepStates } = useSitePrepProgress();
  const [trainingStatuses] = useLocalStorage<StaffTrainingStatus[]>("trainingStatuses", []);
  const [logs] = useLocalStorage<LogEntry[]>("complianceLogs", []);
  const [customStaff] = useLocalStorage<StaffMember[]>("staffMembers", sampleStaff);
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const showDemoData = isDemoMode && settings.showAnalytics;

  const effectiveSitePrepStates = sitePrepStates.length > 0
    ? sitePrepStates
    : (showDemoData ? demoSitePrepProgress.map(p => ({ itemId: p.itemId, status: p.status, notes: p.notes || "" })) : []);

  const sitePrepStats = useMemo(() => {
    const completed = effectiveSitePrepStates.filter(s => s.status === "done").length;
    const inProgress = effectiveSitePrepStates.filter(s => s.status === "in_progress").length;
    const total = sitePrepItems.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, inProgress, total, percentage };
  }, [effectiveSitePrepStates]);

  const effectiveTrainingStatuses = trainingStatuses.length > 0
    ? trainingStatuses
    : (showDemoData ? demoTrainingStatuses.map(t => ({
        staffId: t.staffId,
        trainingId: t.trainingId,
        completedOn: t.completedOn,
        expiresOn: t.expiresOn,
      })) : []);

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

  const riskLevel: "high" | "medium" | "low" = trainingStats.expired > 0 || sitePrepStats.percentage < 50
    ? "high"
    : trainingStats.expiringSoon > 2 || sitePrepStats.percentage < 80
    ? "medium"
    : "low";

  return { sitePrepStats, trainingStats, logs, customStaff, riskLevel };
}

export function StatsGridWidget() {
  const { sitePrepStats, trainingStats, logs, customStaff } = useComplianceStats();

  const recentLogs = useMemo(() => {
    return [...logs]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  }, [logs]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-tour="command-metrics">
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
            <span className="text-2xl font-bold text-foreground">{sitePrepStats.percentage}%</span>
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
              View Checklist <ArrowRight className="h-4 w-4 ml-2" />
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
              View Matrix <ArrowRight className="h-4 w-4 ml-2" />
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
              View All Logs <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
