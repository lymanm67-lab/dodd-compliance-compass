import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bell, AlertTriangle, CheckCircle2, Clock, TrendingDown, ShieldAlert, RefreshCw, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

interface CapitalAlert {
  id: string;
  type: "payroll" | "denial" | "compliance" | "runway" | "census";
  severity: "critical" | "warning" | "info";
  title: string;
  message: string;
  timestamp: Date;
}

export function CapitalAlertsDashboard() {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const { data: financials } = useQuery({
    queryKey: ["agency-financials-alerts", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from("agency_financials")
        .select("*")
        .eq("user_id", user.id)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: disputes = [] } = useQuery({
    queryKey: ["disputes-for-alerts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from("credit_disputes")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "submitted");
      return data || [];
    },
    enabled: !!user?.id,
  });

  // Generate alerts from current data
  const alerts: CapitalAlert[] = [];
  const now = new Date();

  if (financials) {
    // Payroll runway alerts
    const cash = financials.cash_reserves || 0;
    const payroll = financials.biweekly_payroll || 0;
    const expenses = financials.monthly_operating_expenses || 0;
    const dailyBurn = payroll > 0 ? (payroll / 14) + (expenses / 30) : 0;
    const runwayDays = dailyBurn > 0 ? Math.floor(cash / dailyBurn) : 999;

    if (runwayDays < 30) {
      alerts.push({
        id: "payroll-critical",
        type: "payroll",
        severity: "critical",
        title: "Critical Payroll Runway",
        message: `Only ${runwayDays} days of payroll coverage remaining. Secure bridge funding immediately.`,
        timestamp: now,
      });
    } else if (runwayDays < 60) {
      alerts.push({
        id: "payroll-warning",
        type: "runway",
        severity: "warning",
        title: "Payroll Runway Caution",
        message: `${runwayDays} days of payroll coverage remaining. Review receivables timeline and plan accordingly.`,
        timestamp: now,
      });
    }

    // Denial rate alerts
    const approved = financials.claims_approved || 0;
    const denied = financials.claims_denied || 0;
    const totalClaims = approved + denied;
    if (totalClaims > 0) {
      const denialRate = (denied / totalClaims) * 100;
      if (denialRate > 15) {
        alerts.push({
          id: "denial-critical",
          type: "denial",
          severity: "critical",
          title: "High Claim Denial Rate",
          message: `Denial rate at ${denialRate.toFixed(1)}%. This could cut effective revenue by 20%+. Review claim documentation immediately.`,
          timestamp: now,
        });
      } else if (denialRate > 5) {
        alerts.push({
          id: "denial-warning",
          type: "denial",
          severity: "warning",
          title: "Rising Denial Rate",
          message: `Denial rate at ${denialRate.toFixed(1)}%. Investigate expired authorizations and billing codes.`,
          timestamp: now,
        });
      }
    }

    // Survival index alert
    if (financials.survival_index !== null && financials.survival_index !== undefined) {
      if (financials.survival_index < 45) {
        alerts.push({
          id: "survival-critical",
          type: "compliance",
          severity: "critical",
          title: "High Risk Survival Index",
          message: `Agency Survival Index at ${financials.survival_index}/100. Multiple risk factors need immediate attention.`,
          timestamp: now,
        });
      } else if (financials.survival_index < 70) {
        alerts.push({
          id: "survival-warning",
          type: "compliance",
          severity: "warning",
          title: "Moderate Risk Survival Index",
          message: `Agency Survival Index at ${financials.survival_index}/100. Review and address declining factors.`,
          timestamp: now,
        });
      }
    }

    // Client census
    if (financials.client_census !== null && financials.client_census !== undefined && financials.client_census < 40) {
      alerts.push({
        id: "census-warning",
        type: "census",
        severity: "warning",
        title: "Low Client Census",
        message: `Client census score at ${financials.client_census}%. Consider referral partnerships to grow.`,
        timestamp: now,
      });
    }
  }

  // Dispute timer alerts
  disputes.forEach((d: any) => {
    if (d.response_due_date) {
      const dueDate = new Date(d.response_due_date);
      const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 5 && daysLeft > 0) {
        alerts.push({
          id: `dispute-expiring-${d.id}`,
          type: "compliance",
          severity: "warning",
          title: "Dispute Response Due Soon",
          message: `Dispute with ${d.bureau} has ${daysLeft} day(s) remaining in the 30-day investigation window.`,
          timestamp: now,
        });
      } else if (daysLeft <= 0) {
        alerts.push({
          id: `dispute-overdue-${d.id}`,
          type: "compliance",
          severity: "critical",
          title: "Dispute Response Overdue",
          message: `${d.bureau} has exceeded the 30-day investigation deadline. Consider escalating or filing a complaint.`,
          timestamp: now,
        });
      }
    }
  });

  // No-data alerts
  if (!financials) {
    alerts.push({
      id: "no-data",
      type: "compliance",
      severity: "info",
      title: "No Financial Data",
      message: "Save financial snapshots in the Payroll Runway, Medicaid Pipeline, or Survival Index tabs to enable automated alerts.",
      timestamp: now,
    });
  }

  const criticalCount = alerts.filter((a) => a.severity === "critical").length;
  const warningCount = alerts.filter((a) => a.severity === "warning").length;

  const severityIcon = (severity: string) => {
    switch (severity) {
      case "critical": return <AlertTriangle className="h-4 w-4 text-red-400" />;
      case "warning": return <Clock className="h-4 w-4 text-amber-400" />;
      default: return <CheckCircle2 className="h-4 w-4 text-blue-400" />;
    }
  };

  const severityBorder = (severity: string) => {
    switch (severity) {
      case "critical": return "border-red-500/30 bg-red-500/5";
      case "warning": return "border-amber-500/30 bg-amber-500/5";
      default: return "border-blue-500/30 bg-blue-500/5";
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Capital Alerts</h2>
          {criticalCount > 0 && (
            <Badge variant="destructive" className="text-xs">{criticalCount} Critical</Badge>
          )}
          {warningCount > 0 && (
            <Badge variant="secondary" className="text-xs">{warningCount} Warning</Badge>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); }}
          className="gap-1.5"
        >
          {refreshing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Refresh
        </Button>
      </div>

      {alerts.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium mb-1">All Clear</p>
            <p className="text-sm">No active alerts. Your agency metrics are within healthy ranges.</p>
          </CardContent>
        </Card>
      )}

      {/* Alert Cards */}
      <div className="space-y-3">
        {alerts
          .sort((a, b) => {
            const order = { critical: 0, warning: 1, info: 2 };
            return order[a.severity] - order[b.severity];
          })
          .map((alert) => (
            <Alert key={alert.id} className={severityBorder(alert.severity)}>
              {severityIcon(alert.severity)}
              <AlertDescription>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-medium text-sm">{alert.title}</span>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0 ml-4">
                    {format(alert.timestamp, "h:mm a")}
                  </span>
                </div>
              </AlertDescription>
            </Alert>
          ))}
      </div>
    </div>
  );
}
