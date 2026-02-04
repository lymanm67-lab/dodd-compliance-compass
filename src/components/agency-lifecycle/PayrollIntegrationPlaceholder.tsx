import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, RefreshCw, Calculator, FileSpreadsheet, Lock, Zap, CheckCircle2, ExternalLink } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { usePayrollConnections } from "@/hooks/usePayrollConnections";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: RefreshCw, label: "Auto-Sync", description: "EVV hours flow directly to payroll" },
  { icon: Calculator, label: "Rate Management", description: "Handle multiple pay rates" },
  { icon: FileSpreadsheet, label: "Export Ready", description: "QuickBooks, ADP, Paychex formats" },
  { icon: Zap, label: "Real-time", description: "Instant calculation updates" },
];

const INTEGRATIONS = [
  { name: "QuickBooks", icon: "Q" },
  { name: "Gusto", icon: "G" },
  { name: "ADP", icon: "A" },
  { name: "Paychex", icon: "P" },
];

export function PayrollIntegrationPlaceholder() {
  const { hasFeatureAccess } = useSubscription();
  const { connections, isLoading } = usePayrollConnections();
  const hasAccess = hasFeatureAccess("payroll_integration");
  const connectedCount = connections?.length || 0;

  return (
    <Card className={cn(
      "relative overflow-hidden border-2",
      connectedCount > 0
        ? "border-green-500/30 bg-gradient-to-br from-green-500/5 to-emerald-500/5"
        : hasAccess 
          ? "border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-orange-500/5" 
          : "border-muted bg-muted/30"
    )}>
      {!hasAccess && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
          <div className="text-center p-4">
            <Lock className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">Enterprise Tier Feature</p>
            <p className="text-xs text-muted-foreground mt-1">Upgrade to access Payroll Integration</p>
          </div>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn(
              "p-2 rounded-lg",
              connectedCount > 0 ? "bg-green-500/10" : "bg-amber-500/10"
            )}>
              <DollarSign className={cn(
                "w-5 h-5",
                connectedCount > 0 ? "text-green-500" : "text-amber-500"
              )} />
            </div>
            <div>
              <CardTitle className="text-lg">Payroll Integration</CardTitle>
              <CardDescription>Seamless EVV to payroll workflow</CardDescription>
            </div>
          </div>
          {connectedCount > 0 ? (
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {connectedCount} Connected
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
              Enterprise
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center gap-3 py-2">
          {INTEGRATIONS.map((int, idx) => (
            <div 
              key={idx} 
              className={cn(
                "w-10 h-10 rounded-lg border flex items-center justify-center",
                connectedCount > 0
                  ? "bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30"
                  : "bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30"
              )}
            >
              <span className={cn(
                "text-sm font-bold",
                connectedCount > 0 ? "text-green-600" : "text-amber-600"
              )}>{int.icon}</span>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {FEATURES.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-background/50">
              <feature.icon className={cn(
                "w-4 h-4 mt-0.5 shrink-0",
                connectedCount > 0 ? "text-green-500" : "text-amber-500"
              )} />
              <div>
                <p className="text-xs font-medium">{feature.label}</p>
                <p className="text-[10px] text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className={cn(
          "p-3 rounded-lg border",
          connectedCount > 0 
            ? "bg-green-500/5 border-green-500/20"
            : "bg-amber-500/5 border-amber-500/20"
        )}>
          <p className="text-xs text-muted-foreground text-center">
            <span className={cn(
              "font-medium",
              connectedCount > 0 ? "text-green-600" : "text-amber-600"
            )}>
              {connectedCount > 0 ? "Active:" : "Time Saver:"}
            </span>{" "}
            {connectedCount > 0 
              ? "Auto-syncing EVV hours to your payroll provider"
              : "Eliminate manual timesheet entry errors"
            }
          </p>
        </div>
        
        {hasAccess && (
          <Button className="w-full" variant="outline" asChild>
            <Link to="/payroll-integrations">
              {connectedCount > 0 ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Manage Connections
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Connect Payroll System
                </>
              )}
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
