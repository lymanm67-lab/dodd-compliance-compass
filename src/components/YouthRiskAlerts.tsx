import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertTriangle,
  Bell,
  BellOff,
  Home,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  X
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface RiskAlert {
  id: string;
  youthName: string;
  program: string;
  county: string;
  alertType: "housing_at_risk" | "housing_unstable" | "housing_homeless" | "employment_lost" | "progress_decline";
  severity: "warning" | "critical";
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

interface YouthRiskAlertsProps {
  outcomes: Array<{
    id: string;
    youth_name: string;
    program: string;
    county: string;
    housing_status: string;
    employment_status: string;
    overall_progress: string;
  }>;
  previousOutcomes?: Array<{
    id: string;
    housing_status: string;
    employment_status: string;
    overall_progress: string;
  }>;
}

export function YouthRiskAlerts({ outcomes, previousOutcomes }: YouthRiskAlertsProps) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [showAcknowledged, setShowAcknowledged] = useState(false);

  // Generate alerts based on current outcome statuses
  useEffect(() => {
    const newAlerts: RiskAlert[] = [];

    outcomes.forEach(outcome => {
      // Housing alerts
      if (outcome.housing_status === "at_risk") {
        newAlerts.push({
          id: `housing-atrisk-${outcome.id}`,
          youthName: outcome.youth_name,
          program: outcome.program,
          county: outcome.county,
          alertType: "housing_at_risk",
          severity: "warning",
          message: `Housing status is at risk. Immediate intervention recommended.`,
          timestamp: new Date(),
          acknowledged: false
        });
      }

      if (outcome.housing_status === "unstable") {
        newAlerts.push({
          id: `housing-unstable-${outcome.id}`,
          youthName: outcome.youth_name,
          program: outcome.program,
          county: outcome.county,
          alertType: "housing_unstable",
          severity: "critical",
          message: `Housing is unstable. Urgent support needed.`,
          timestamp: new Date(),
          acknowledged: false
        });
      }

      if (outcome.housing_status === "homeless") {
        newAlerts.push({
          id: `housing-homeless-${outcome.id}`,
          youthName: outcome.youth_name,
          program: outcome.program,
          county: outcome.county,
          alertType: "housing_homeless",
          severity: "critical",
          message: `Youth is experiencing homelessness. Crisis intervention required.`,
          timestamp: new Date(),
          acknowledged: false
        });
      }

      // Employment alerts
      if (outcome.employment_status === "unemployed" || outcome.employment_status === "job_searching") {
        // Check if this is a change from previously employed
        const prev = previousOutcomes?.find(p => p.id === outcome.id);
        if (prev && (prev.employment_status === "full_time" || prev.employment_status === "part_time")) {
          newAlerts.push({
            id: `employment-lost-${outcome.id}`,
            youthName: outcome.youth_name,
            program: outcome.program,
            county: outcome.county,
            alertType: "employment_lost",
            severity: "warning",
            message: `Employment status changed from ${prev.employment_status === "full_time" ? "full-time" : "part-time"} to ${outcome.employment_status === "unemployed" ? "unemployed" : "job searching"}.`,
            timestamp: new Date(),
            acknowledged: false
          });
        }
      }

      // Progress alerts
      if (outcome.overall_progress === "needs_support" || 
          outcome.overall_progress === "at_risk" || 
          outcome.overall_progress === "crisis") {
        newAlerts.push({
          id: `progress-${outcome.id}`,
          youthName: outcome.youth_name,
          program: outcome.program,
          county: outcome.county,
          alertType: "progress_decline",
          severity: outcome.overall_progress === "crisis" ? "critical" : "warning",
          message: `Overall progress is ${outcome.overall_progress.replace("_", " ")}. Review recommended.`,
          timestamp: new Date(),
          acknowledged: false
        });
      }
    });

    setAlerts(newAlerts);

    // Show browser notification for critical alerts
    if (alertsEnabled && newAlerts.some(a => a.severity === "critical" && !a.acknowledged)) {
      const criticalCount = newAlerts.filter(a => a.severity === "critical").length;
      if (criticalCount > 0 && Notification.permission === "granted") {
        new Notification("Youth Risk Alert", {
          body: `${criticalCount} youth require immediate attention`,
          icon: "/favicon.png"
        });
      }
    }
  }, [outcomes, previousOutcomes, alertsEnabled]);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(a => a.id === alertId ? { ...a, acknowledged: true } : a)
    );
    toast.success("Alert acknowledged");
  };

  const acknowledgeAll = () => {
    setAlerts(prev => prev.map(a => ({ ...a, acknowledged: true })));
    toast.success("All alerts acknowledged");
  };

  const enableNotifications = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setAlertsEnabled(true);
        toast.success("Browser notifications enabled");
      } else {
        toast.error("Notification permission denied");
      }
    }
  };

  const filteredAlerts = showAcknowledged 
    ? alerts 
    : alerts.filter(a => !a.acknowledged);

  const criticalCount = alerts.filter(a => a.severity === "critical" && !a.acknowledged).length;
  const warningCount = alerts.filter(a => a.severity === "warning" && !a.acknowledged).length;

  const getAlertIcon = (alertType: RiskAlert["alertType"]) => {
    switch (alertType) {
      case "housing_at_risk":
      case "housing_unstable":
      case "housing_homeless":
        return <Home className="h-4 w-4" />;
      case "employment_lost":
        return <Briefcase className="h-4 w-4" />;
      case "progress_decline":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <Card className="border-amber-500/30 bg-amber-500/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5 text-amber-500" />
            Risk Alerts
            {criticalCount > 0 && (
              <Badge variant="destructive" className="ml-2">{criticalCount} Critical</Badge>
            )}
            {warningCount > 0 && (
              <Badge className="ml-1 bg-amber-500 hover:bg-amber-600">{warningCount} Warning</Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch 
                id="show-acknowledged"
                checked={showAcknowledged}
                onCheckedChange={setShowAcknowledged}
              />
              <Label htmlFor="show-acknowledged" className="text-sm">Show Acknowledged</Label>
            </div>
            {filteredAlerts.length > 0 && (
              <Button variant="outline" size="sm" onClick={acknowledgeAll}>
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Acknowledge All
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!alertsEnabled && (
          <div className="flex items-center justify-between p-3 mb-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BellOff className="h-4 w-4" />
              Browser notifications are disabled
            </div>
            <Button variant="outline" size="sm" onClick={enableNotifications}>
              Enable Notifications
            </Button>
          </div>
        )}

        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500" />
            <p className="font-medium">No active risk alerts</p>
            <p className="text-sm">All youth are progressing well</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-3">
              {filteredAlerts.map(alert => (
                <div 
                  key={alert.id}
                  className={`p-3 rounded-lg border transition-all ${
                    alert.acknowledged 
                      ? "bg-muted/50 border-muted opacity-60"
                      : alert.severity === "critical"
                        ? "bg-destructive/10 border-destructive/30"
                        : "bg-amber-500/10 border-amber-500/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-full ${
                        alert.severity === "critical" ? "bg-destructive/20 text-destructive" : "bg-amber-500/20 text-amber-600"
                      }`}>
                        {getAlertIcon(alert.alertType)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{alert.youthName}</span>
                          <Badge variant="outline" className="text-xs">
                            {alert.program}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{alert.county}</span>
                        </div>
                        <p className="text-sm mt-1">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(alert.timestamp, "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      </div>
                    </div>
                    {!alert.acknowledged && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
