import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CreditOverviewPanel } from "@/components/capital/CreditOverviewPanel";
import { Metro2RiskScanner } from "@/components/capital/Metro2RiskScanner";
import { DisputeManager } from "@/components/capital/DisputeManager";
import { FundingReadinessPanel } from "@/components/capital/FundingReadinessPanel";
import { MedicaidPipelinePanel } from "@/components/capital/MedicaidPipelinePanel";
import { PayrollRunwayPanel } from "@/components/capital/PayrollRunwayPanel";
import { FundingSimulatorPanel } from "@/components/capital/FundingSimulatorPanel";
import { SurvivalIndexPanel } from "@/components/capital/SurvivalIndexPanel";
import { BusinessCreditBuilder } from "@/components/capital/BusinessCreditBuilder";
import { FinancialDocVault } from "@/components/capital/FinancialDocVault";
import { AIFinancialCoach } from "@/components/capital/AIFinancialCoach";
import { AIComplianceOfficer } from "@/components/capital/AIComplianceOfficer";
import { CapitalDashboardOverview } from "@/components/capital/CapitalDashboardOverview";
import { CapitalTTSWalkthrough } from "@/components/capital/CapitalTTSWalkthrough";
import { CapitalAlertsDashboard } from "@/components/capital/CapitalAlertsDashboard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Info, LayoutDashboard, CreditCard, Shield, FileWarning, TrendingUp,
  Hospital, Wallet, Calculator, HeartPulse, ShieldCheck, Bell,
  Building2, FolderLock, BotMessageSquare, Headphones,
} from "lucide-react";

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutDashboard, color: "text-sky-400", gradient: "from-sky-500/20 to-blue-500/20" },
  { value: "credit", label: "Credit Overview", icon: CreditCard, color: "text-emerald-400", gradient: "from-emerald-500/20 to-green-500/20" },
  { value: "metro2", label: "Metro2 Scanner", icon: Shield, color: "text-red-400", gradient: "from-red-500/20 to-rose-500/20" },
  { value: "disputes", label: "Dispute Manager", icon: FileWarning, color: "text-amber-400", gradient: "from-amber-500/20 to-yellow-500/20" },
  { value: "funding", label: "Funding Score", icon: TrendingUp, color: "text-cyan-400", gradient: "from-cyan-500/20 to-teal-500/20" },
  { value: "medicaid", label: "Medicaid Pipeline", icon: Hospital, color: "text-blue-400", gradient: "from-blue-500/20 to-indigo-500/20" },
  { value: "payroll", label: "Payroll Runway", icon: Wallet, color: "text-orange-400", gradient: "from-orange-500/20 to-amber-500/20" },
  { value: "simulator", label: "Funding Simulator", icon: Calculator, color: "text-violet-400", gradient: "from-violet-500/20 to-purple-500/20" },
  { value: "survival", label: "Survival Index", icon: HeartPulse, color: "text-pink-400", gradient: "from-pink-500/20 to-rose-500/20" },
  { value: "compliance", label: "Compliance Officer", icon: ShieldCheck, color: "text-yellow-400", gradient: "from-yellow-500/20 to-orange-500/20" },
  { value: "alerts", label: "Alerts", icon: Bell, color: "text-rose-400", gradient: "from-rose-500/20 to-red-500/20" },
  { value: "biz-credit", label: "Business Credit", icon: Building2, color: "text-teal-400", gradient: "from-teal-500/20 to-cyan-500/20" },
  { value: "vault", label: "Document Vault", icon: FolderLock, color: "text-indigo-400", gradient: "from-indigo-500/20 to-violet-500/20" },
  { value: "coach", label: "AI Coach", icon: BotMessageSquare, color: "text-lime-400", gradient: "from-lime-500/20 to-green-500/20" },
  { value: "walkthrough", label: "TTS Walkthrough", icon: Headphones, color: "text-fuchsia-400", gradient: "from-fuchsia-500/20 to-pink-500/20" },
];

export default function FocusOSCapitalPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <>
      <Helmet>
        <title>FocusOS Capital — Credit Intelligence & Financial Command Center</title>
        <meta name="description" content="Credit analysis, Metro2 compliance, dispute management, and agency financial intelligence for DODD providers." />
      </Helmet>

      <div className="space-y-6">
        {/* Page Header with gradient */}
        <div className="relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-blue-500/10 p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-cyan-500/5" />
          <div className="relative">
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              FocusOS Capital
            </h1>
            <p className="text-muted-foreground mt-1">
              Credit Intelligence & Agency Financial Command Center
            </p>
          </div>
        </div>

        <Alert className="border-amber-500/30 bg-gradient-to-r from-amber-500/5 to-orange-500/5">
          <Info className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-xs text-muted-foreground">
            This system provides financial education, credit analysis, and operational planning tools. It does not provide credit repair services or guarantee removal of credit report items.
          </AlertDescription>
        </Alert>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TooltipProvider delayDuration={200}>
            <TabsList className="flex flex-wrap h-auto gap-1 bg-gradient-to-r from-muted/60 via-muted/40 to-muted/60 p-2 rounded-xl border border-border/30">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.value;
                return (
                  <Tooltip key={tab.value}>
                    <TooltipTrigger asChild>
                      <TabsTrigger
                        value={tab.value}
                        className={`px-2.5 py-2 rounded-lg transition-all duration-200 ${
                          isActive
                            ? `bg-gradient-to-br ${tab.gradient} border border-border/50 shadow-sm`
                            : "hover:bg-accent/50"
                        } data-[state=active]:shadow-none`}
                      >
                        <Icon className={`h-4 w-4 ${tab.color} ${isActive ? "scale-110" : ""} transition-transform`} />
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="text-xs font-medium">
                      {tab.label}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </TabsList>
          </TooltipProvider>

          <TabsContent value="overview"><CapitalDashboardOverview onNavigate={setActiveTab} /></TabsContent>
          <TabsContent value="credit"><CreditOverviewPanel onNavigate={setActiveTab} /></TabsContent>
          <TabsContent value="metro2"><Metro2RiskScanner onNavigate={setActiveTab} /></TabsContent>
          <TabsContent value="disputes"><DisputeManager /></TabsContent>
          <TabsContent value="funding"><FundingReadinessPanel /></TabsContent>
          <TabsContent value="medicaid"><MedicaidPipelinePanel /></TabsContent>
          <TabsContent value="payroll"><PayrollRunwayPanel /></TabsContent>
          <TabsContent value="simulator"><FundingSimulatorPanel /></TabsContent>
          <TabsContent value="survival"><SurvivalIndexPanel /></TabsContent>
          <TabsContent value="compliance"><AIComplianceOfficer /></TabsContent>
          <TabsContent value="alerts"><CapitalAlertsDashboard /></TabsContent>
          <TabsContent value="biz-credit"><BusinessCreditBuilder /></TabsContent>
          <TabsContent value="vault"><FinancialDocVault /></TabsContent>
          <TabsContent value="coach"><AIFinancialCoach /></TabsContent>
          <TabsContent value="walkthrough"><CapitalTTSWalkthrough /></TabsContent>
        </Tabs>
      </div>
    </>
  );
}