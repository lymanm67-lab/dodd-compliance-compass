import { useMemo, useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  FileCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Activity,
  Zap,
  Target,
  Upload,
  Sparkles,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, subDays, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { useDemo } from "@/contexts/DemoContext";
import { QuickAddClaimForm } from "./QuickAddClaimForm";
import { ClaimsCSVImport } from "./ClaimsCSVImport";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
  isDemo?: boolean;
}

interface BillingEvent {
  id: string;
  title: string;
  date: string;
  type: string;
  completed?: boolean;
}

export function ColorfulMetricsDashboard() {
  const [storedClaims, setStoredClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [storedEvents, setStoredEvents] = useLocalStorage<BillingEvent[]>("billing-calendar-events", []);
  const { isDemoMode } = useDemo();

  // Clean up stale demo data from localStorage when demo mode is off
  useEffect(() => {
    if (!isDemoMode && storedClaims.length > 0) {
      const nonDemoClaims = storedClaims.filter(c => {
        const hasIsDemo = c.isDemo === true;
        const hasDemoId = c.id && c.id.toString().startsWith('demo-');
        return !hasIsDemo && !hasDemoId;
      });
      
      if (nonDemoClaims.length !== storedClaims.length) {
        console.log('[ColorfulMetricsDashboard] Cleaning up stale demo claims from localStorage');
        setStoredClaims(nonDemoClaims);
      }
    }
    
    if (!isDemoMode && storedEvents.length > 0) {
      const nonDemoEvents = storedEvents.filter(e => {
        const hasIsDemo = (e as any).isDemo === true;
        const hasDemoId = e.id && e.id.toString().startsWith('demo-');
        return !hasIsDemo && !hasDemoId;
      });
      
      if (nonDemoEvents.length !== storedEvents.length) {
        console.log('[ColorfulMetricsDashboard] Cleaning up stale demo events from localStorage');
        setStoredEvents(nonDemoEvents);
      }
    }
  }, [isDemoMode, storedClaims, storedEvents, setStoredClaims, setStoredEvents]);

  // Always filter out demo data when demo mode is off, even if it exists in storage
  // This provides defense against stale demo data that wasn't properly cleared
  const claims = useMemo(() => {
    console.log('[ColorfulMetricsDashboard] isDemoMode:', isDemoMode, 'storedClaims count:', storedClaims.length);
    
    if (isDemoMode) {
      return storedClaims;
    }
    
    // When demo mode is off, strictly filter out any records with isDemo flag
    // Also filter out any claims with demo-like IDs (starting with 'demo-')
    const filteredClaims = storedClaims.filter(c => {
      const hasIsDemo = c.isDemo === true;
      const hasDemoId = c.id && c.id.toString().startsWith('demo-');
      const isDemo = hasIsDemo || hasDemoId;
      
      if (isDemo) {
        console.log('[ColorfulMetricsDashboard] Filtering out demo claim:', c.id);
      }
      
      return !isDemo;
    });
    
    console.log('[ColorfulMetricsDashboard] Filtered claims count:', filteredClaims.length);
    return filteredClaims;
  }, [storedClaims, isDemoMode]);
  
  const events = useMemo(() => {
    if (isDemoMode) {
      return storedEvents;
    }
    // Filter out events with isDemo flag or demo-like IDs
    return storedEvents.filter(e => {
      const hasIsDemo = (e as any).isDemo === true;
      const hasDemoId = e.id && e.id.toString().startsWith('demo-');
      return !hasIsDemo && !hasDemoId;
    });
  }, [storedEvents, isDemoMode]);

  const metrics = useMemo(() => {
    const now = new Date();
    const last7Days = { start: startOfDay(subDays(now, 7)), end: endOfDay(now) };
    const last30Days = { start: startOfDay(subDays(now, 30)), end: endOfDay(now) };

    // Claims metrics
    const totalRevenue = claims
      .filter(c => c.status === "paid")
      .reduce((sum, c) => sum + c.amount, 0);
    
    const pendingAmount = claims
      .filter(c => c.status === "pending")
      .reduce((sum, c) => sum + c.amount, 0);

    const deniedCount = claims.filter(c => c.status === "denied").length;
    const totalClaims = claims.length;
    const denialRate = totalClaims > 0 ? Math.round((deniedCount / totalClaims) * 100) : 0;

    const evvMatchRate = claims.length > 0
      ? Math.round((claims.filter(c => c.evvMatched).length / claims.length) * 100)
      : 100;

    // Recent activity
    const recentClaims = claims.filter(c => {
      const date = new Date(c.submittedDate);
      return isWithinInterval(date, last7Days);
    }).length;

    // Upcoming deadlines
    const upcomingDeadlines = events.filter(e => {
      const eventDate = new Date(e.date);
      return eventDate >= now && eventDate <= subDays(now, -7) && !e.completed;
    }).length;

    // Week-over-week change
    const thisWeekRevenue = claims
      .filter(c => {
        const date = new Date(c.serviceDate);
        return c.status === "paid" && isWithinInterval(date, last7Days);
      })
      .reduce((sum, c) => sum + c.amount, 0);

    const lastWeekStart = subDays(now, 14);
    const lastWeekEnd = subDays(now, 7);
    const lastWeekRevenue = claims
      .filter(c => {
        const date = new Date(c.serviceDate);
        return c.status === "paid" && isWithinInterval(date, { start: lastWeekStart, end: lastWeekEnd });
      })
      .reduce((sum, c) => sum + c.amount, 0);

    const weekChange = lastWeekRevenue > 0 
      ? Math.round(((thisWeekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100)
      : 0;

    return {
      totalRevenue,
      pendingAmount,
      denialRate,
      evvMatchRate,
      recentClaims,
      upcomingDeadlines,
      weekChange,
      totalClaims,
    };
  }, [claims, events]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const metricCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(metrics.totalRevenue),
      change: metrics.weekChange,
      icon: DollarSign,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-500/10 to-teal-600/10",
      iconBg: "bg-emerald-500",
    },
    {
      title: "Pending Claims",
      value: formatCurrency(metrics.pendingAmount),
      subtitle: `${claims.filter(c => c.status === "pending").length} claims`,
      icon: Clock,
      gradient: "from-amber-500 to-orange-600",
      bgGradient: "from-amber-500/10 to-orange-600/10",
      iconBg: "bg-amber-500",
    },
    {
      title: "EVV Match Rate",
      value: `${metrics.evvMatchRate}%`,
      status: metrics.evvMatchRate >= 95 ? "good" : metrics.evvMatchRate >= 85 ? "warning" : "bad",
      icon: CheckCircle2,
      gradient: "from-blue-500 to-indigo-600",
      bgGradient: "from-blue-500/10 to-indigo-600/10",
      iconBg: "bg-blue-500",
    },
    {
      title: "Denial Rate",
      value: `${metrics.denialRate}%`,
      status: metrics.denialRate <= 5 ? "good" : metrics.denialRate <= 10 ? "warning" : "bad",
      icon: AlertTriangle,
      gradient: "from-rose-500 to-pink-600",
      bgGradient: "from-rose-500/10 to-pink-600/10",
      iconBg: "bg-rose-500",
    },
    {
      title: "Weekly Activity",
      value: `${metrics.recentClaims}`,
      subtitle: "claims this week",
      icon: Activity,
      gradient: "from-purple-500 to-violet-600",
      bgGradient: "from-purple-500/10 to-violet-600/10",
      iconBg: "bg-purple-500",
    },
    {
      title: "Billing Health",
      value: metrics.denialRate <= 5 && metrics.evvMatchRate >= 95 ? "Excellent" : 
             metrics.denialRate <= 10 && metrics.evvMatchRate >= 85 ? "Good" : "Needs Work",
      status: metrics.denialRate <= 5 && metrics.evvMatchRate >= 95 ? "good" : 
              metrics.denialRate <= 10 && metrics.evvMatchRate >= 85 ? "warning" : "bad",
      icon: Target,
      gradient: "from-cyan-500 to-sky-600",
      bgGradient: "from-cyan-500/10 to-sky-600/10",
      iconBg: "bg-cyan-500",
    },
  ];

  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Show empty state when demo mode is off and no user claims
  if (!isDemoMode && claims.length === 0) {
    return (
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Real-Time Billing Overview</h2>
          <Badge variant="outline" className="text-xs">
            Live
          </Badge>
        </div>
        
        <Card className="border-dashed border-2 border-muted-foreground/25">
          <CardContent className="py-8">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                <DollarSign className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Get Started with Billing</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Add your first claim to start tracking revenue, or import claims from a CSV file.
              </p>
            </div>

            {/* Quick Add Form */}
            <Collapsible open={showQuickAdd} onOpenChange={setShowQuickAdd}>
              <div className="flex flex-col sm:flex-row gap-3 justify-center mb-4">
                <CollapsibleTrigger asChild>
                  <Button variant="default" className="gap-2">
                    {showQuickAdd ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <FileCheck className="h-4 w-4" />
                    )}
                    {showQuickAdd ? "Hide Form" : "Add First Claim"}
                  </Button>
                </CollapsibleTrigger>
                <ClaimsCSVImport variant="outline" />
              </div>

              <CollapsibleContent>
                <div className="mt-4 p-4 bg-muted/30 rounded-lg border max-w-xl mx-auto">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Quick Add Claim</span>
                  </div>
                  <QuickAddClaimForm onClaimAdded={() => setShowQuickAdd(false)} />
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Demo Mode Option */}
            <div className="text-center mt-4 pt-4 border-t border-dashed">
              <p className="text-xs text-muted-foreground">
                Want to explore with sample data?{" "}
                <button 
                  className="text-primary hover:underline font-medium"
                  onClick={() => {
                    const event = new CustomEvent("toggle-demo-mode");
                    window.dispatchEvent(event);
                  }}
                >
                  Enable Demo Mode
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Real-Time Billing Overview</h2>
        <Badge variant="outline" className="text-xs">
          Live
        </Badge>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metricCards.map((metric, index) => (
          <Card 
            key={index}
            className={cn(
              "relative overflow-hidden border-0 shadow-lg transition-all hover:scale-105 hover:shadow-xl",
              `bg-gradient-to-br ${metric.bgGradient}`
            )}
          >
            <div className={cn(
              "absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-20",
              `bg-gradient-to-br ${metric.gradient}`
            )} />
            <CardContent className="p-4 relative">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center mb-3",
                metric.iconBg
              )}>
                <metric.icon className="h-5 w-5 text-white" />
              </div>
              
              <p className="text-xs font-medium text-muted-foreground mb-1">
                {metric.title}
              </p>
              
              <p className="text-xl font-bold text-foreground">
                {metric.value}
              </p>
              
              {metric.change !== undefined && metric.change !== 0 && (
                <div className="flex items-center gap-1 mt-1">
                  {metric.change > 0 ? (
                    <TrendingUp className="h-3 w-3 text-[hsl(var(--traffic-green))]" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-destructive" />
                  )}
                  <span className={cn(
                    "text-xs font-medium",
                    metric.change > 0 ? "text-[hsl(var(--traffic-green))]" : "text-destructive"
                  )}>
                    {Math.abs(metric.change)}% vs last week
                  </span>
                </div>
              )}
              
              {metric.subtitle && (
                <p className="text-xs text-muted-foreground mt-1">
                  {metric.subtitle}
                </p>
              )}
              
              {metric.status && (
                <Badge 
                  variant="secondary" 
                  className={cn(
                    "mt-2 text-xs",
                    metric.status === "good" && "bg-accent/50 text-accent-foreground",
                    metric.status === "warning" && "bg-warning/20 text-warning",
                    metric.status === "bad" && "bg-destructive/20 text-destructive"
                  )}
                >
                  {metric.status === "good" ? "Healthy" : metric.status === "warning" ? "Monitor" : "Action Needed"}
                </Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
