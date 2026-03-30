import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { AIDenialAnalysis } from "@/components/billable/AIDenialAnalysis";
import { RealTimeClaimTracker } from "@/components/billable/RealTimeClaimTracker";
import { ScheduledBillingDigests } from "@/components/billable/ScheduledBillingDigests";
import { ClaimAppealsWorkflow } from "@/components/billable/ClaimAppealsWorkflow";
import { BillingPushNotifications } from "@/components/billable/BillingPushNotifications";
import { EVVReconciliationTool } from "@/components/billable/EVVReconciliationTool";
import { DenialPreventionAlerts } from "@/components/billable/DenialPreventionAlerts";
import { RevenueRecoveryDashboard } from "@/components/billable/RevenueRecoveryDashboard";
import {
  Activity,
  FileCheck,
  Gavel,
  ShieldAlert,
  DollarSign,
  Brain,
  Mail,
  BellRing,
  ChevronDown,
} from "lucide-react";

export function BillingToolsWidget() {
  return (
    <Collapsible className="mb-6">
      <div className="flex items-center justify-between mb-3 gap-2">
        <h2 className="text-lg font-semibold text-foreground truncate">Billing & Claims</h2>
        <Tooltip>
          <TooltipTrigger asChild>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-foreground">
                <ChevronDown className="h-4 w-4" />
                <span className="text-sm">Expand</span>
              </Button>
            </CollapsibleTrigger>
          </TooltipTrigger>
          <TooltipContent><p>Expand Billing Tools</p></TooltipContent>
        </Tooltip>
      </div>
      <CollapsibleContent>
        <Tabs defaultValue="claims" className="mb-4">
          <TabsList className="flex flex-wrap h-auto gap-1 mb-4">
            {[
              { value: "claims", icon: Activity, label: "Claims" },
              { value: "evv", icon: FileCheck, label: "EVV" },
              { value: "appeals", icon: Gavel, label: "Appeals" },
              { value: "prevention", icon: ShieldAlert, label: "Prevention" },
              { value: "recovery", icon: DollarSign, label: "Recovery" },
              { value: "analysis", icon: Brain, label: "AI Analysis" },
              { value: "digests", icon: Mail, label: "Digests" },
              { value: "alerts", icon: BellRing, label: "Alerts" },
            ].map(({ value, icon: Icon, label }) => (
              <Tooltip key={value}>
                <TooltipTrigger asChild>
                  <TabsTrigger value={value} className="gap-1">
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent><p>{label}</p></TooltipContent>
              </Tooltip>
            ))}
          </TabsList>

          <TabsContent value="claims"><RealTimeClaimTracker /></TabsContent>
          <TabsContent value="evv"><EVVReconciliationTool /></TabsContent>
          <TabsContent value="appeals"><ClaimAppealsWorkflow /></TabsContent>
          <TabsContent value="prevention"><DenialPreventionAlerts /></TabsContent>
          <TabsContent value="recovery"><RevenueRecoveryDashboard /></TabsContent>
          <TabsContent value="analysis"><AIDenialAnalysis /></TabsContent>
          <TabsContent value="digests"><ScheduledBillingDigests /></TabsContent>
          <TabsContent value="alerts"><BillingPushNotifications /></TabsContent>
        </Tabs>
      </CollapsibleContent>
    </Collapsible>
  );
}
