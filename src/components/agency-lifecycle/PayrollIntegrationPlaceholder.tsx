import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, RefreshCw, Calculator, FileSpreadsheet, Lock, Zap } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: RefreshCw, label: "Auto-Sync", description: "EVV hours flow directly to payroll" },
  { icon: Calculator, label: "Rate Management", description: "Handle multiple pay rates" },
  { icon: FileSpreadsheet, label: "Export Ready", description: "QuickBooks, ADP, Paychex formats" },
  { icon: Zap, label: "Real-time", description: "Instant calculation updates" },
];

const INTEGRATIONS = [
  { name: "QuickBooks", icon: "Q" },
  { name: "ADP", icon: "A" },
  { name: "Paychex", icon: "P" },
  { name: "Gusto", icon: "G" },
];

export function PayrollIntegrationPlaceholder() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("payroll_integration");

  return (
    <Card className={cn(
      "relative overflow-hidden border-2",
      hasAccess 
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
            <div className="p-2 rounded-lg bg-amber-500/10">
              <DollarSign className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Payroll Integration</CardTitle>
              <CardDescription>Seamless EVV to payroll workflow</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
            Enterprise
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center gap-3 py-2">
          {INTEGRATIONS.map((int, idx) => (
            <div 
              key={idx} 
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center"
            >
              <span className="text-sm font-bold text-amber-600">{int.icon}</span>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {FEATURES.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-background/50">
              <feature.icon className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium">{feature.label}</p>
                <p className="text-[10px] text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
          <p className="text-xs text-muted-foreground text-center">
            <span className="font-medium text-amber-600">Time Saver:</span> Eliminate manual timesheet entry errors
          </p>
        </div>
        
        {hasAccess && (
          <Button className="w-full" variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Connect Payroll System
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
