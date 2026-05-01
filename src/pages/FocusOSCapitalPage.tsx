import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { PAYDEXMonitor } from "@/components/capital/PAYDEXMonitor";
import { IBanknetIntelligence } from "@/components/capital/iBanknetIntelligence";
import { CapitalStackPlanner } from "@/components/capital/CapitalStackPlanner";
import { BankabilityScore } from "@/components/capital/BankabilityScore";
import { DSCRCalculator } from "@/components/capital/DSCRCalculator";
import { BankStatementAnalyzer } from "@/components/capital/BankStatementAnalyzer";
import { LoanReadinessChecklist } from "@/components/capital/LoanReadinessChecklist";
import { FinancialRiskRadar } from "@/components/capital/FinancialRiskRadar";
import { CapitalTierGate } from "@/components/capital/CapitalTierGate";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Info, LayoutDashboard, CreditCard, Shield, FileWarning, TrendingUp,
  Hospital, Wallet, Calculator, HeartPulse, ShieldCheck, Bell,
  Building2, FolderLock, BotMessageSquare, Headphones, Gauge,
  Landmark, Layers, Award, BarChart3, ClipboardCheck, Activity,
} from "lucide-react";
import { DemoDataBadge } from "@/components/DemoDataBadge";

// Tier definitions for gating
export const CAPITAL_TIERS = {
  "credit-intelligence": {
    label: "Credit Intelligence",
    tabs: ["credit", "metro2", "disputes"],
  },
  "business-credit": {
    label: "Business Credit Builder",
    tabs: ["biz-credit", "paydex", "ibanknet", "capital-stack"],
  },
  "agency-financial": {
    label: "Agency Financial Intelligence",
    tabs: ["payroll", "medicaid", "funding", "dscr", "bank-analyzer"],
  },
  "agency-growth": {
    label: "Agency Growth Intelligence",
    tabs: ["bankability", "survival", "risk-radar", "simulator", "loan-ready"],
  },
};

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutDashboard, color: "text-sky-400", gradient: "from-sky-500/20 to-blue-500/20", tier: null, group: "General" },
  { value: "credit", label: "Credit Overview", icon: CreditCard, color: "text-emerald-400", gradient: "from-emerald-500/20 to-green-500/20", tier: "credit-intelligence", group: "Credit Intelligence" },
  { value: "metro2", label: "Metro2 Scanner", icon: Shield, color: "text-red-400", gradient: "from-red-500/20 to-rose-500/20", tier: "credit-intelligence", group: "Credit Intelligence" },
  { value: "disputes", label: "Dispute Manager", icon: FileWarning, color: "text-amber-400", gradient: "from-amber-500/20 to-yellow-500/20", tier: "credit-intelligence", group: "Credit Intelligence" },
  { value: "biz-credit", label: "Business Credit", icon: Building2, color: "text-teal-400", gradient: "from-teal-500/20 to-cyan-500/20", tier: "business-credit", group: "Business Credit" },
  { value: "paydex", label: "PAYDEX Monitor", icon: Gauge, color: "text-orange-400", gradient: "from-orange-500/20 to-amber-500/20", tier: "business-credit", group: "Business Credit" },
  { value: "ibanknet", label: "Banking Intel", icon: Landmark, color: "text-indigo-400", gradient: "from-indigo-500/20 to-blue-500/20", tier: "business-credit", group: "Business Credit" },
  { value: "capital-stack", label: "Capital Stack", icon: Layers, color: "text-violet-400", gradient: "from-violet-500/20 to-purple-500/20", tier: "business-credit", group: "Business Credit" },
  { value: "payroll", label: "Payroll Runway", icon: Wallet, color: "text-orange-400", gradient: "from-orange-500/20 to-amber-500/20", tier: "agency-financial", group: "Agency Financial" },
  { value: "medicaid", label: "Medicaid Pipeline", icon: Hospital, color: "text-blue-400", gradient: "from-blue-500/20 to-indigo-500/20", tier: "agency-financial", group: "Agency Financial" },
  { value: "funding", label: "Funding Score", icon: TrendingUp, color: "text-cyan-400", gradient: "from-cyan-500/20 to-teal-500/20", tier: "agency-financial", group: "Agency Financial" },
  { value: "dscr", label: "DSCR Calculator", icon: Calculator, color: "text-lime-400", gradient: "from-lime-500/20 to-green-500/20", tier: "agency-financial", group: "Agency Financial" },
  { value: "bank-analyzer", label: "Bank Analyzer", icon: BarChart3, color: "text-emerald-400", gradient: "from-emerald-500/20 to-teal-500/20", tier: "agency-financial", group: "Agency Financial" },
  { value: "bankability", label: "Bankability Score", icon: Award, color: "text-yellow-400", gradient: "from-yellow-500/20 to-amber-500/20", tier: "agency-growth", group: "Agency Growth" },
  { value: "survival", label: "Survival Index", icon: HeartPulse, color: "text-pink-400", gradient: "from-pink-500/20 to-rose-500/20", tier: "agency-growth", group: "Agency Growth" },
  { value: "risk-radar", label: "Risk Radar", icon: Activity, color: "text-red-400", gradient: "from-red-500/20 to-orange-500/20", tier: "agency-growth", group: "Agency Growth" },
  { value: "simulator", label: "Funding Simulator", icon: Calculator, color: "text-violet-400", gradient: "from-violet-500/20 to-purple-500/20", tier: "agency-growth", group: "Agency Growth" },
  { value: "loan-ready", label: "Loan Readiness", icon: ClipboardCheck, color: "text-cyan-400", gradient: "from-cyan-500/20 to-blue-500/20", tier: "agency-growth", group: "Agency Growth" },
  { value: "compliance", label: "Compliance Officer", icon: ShieldCheck, color: "text-yellow-400", gradient: "from-yellow-500/20 to-orange-500/20", tier: null, group: "Tools" },
  { value: "alerts", label: "Alerts", icon: Bell, color: "text-rose-400", gradient: "from-rose-500/20 to-red-500/20", tier: null, group: "Tools" },
  { value: "vault", label: "Document Vault", icon: FolderLock, color: "text-indigo-400", gradient: "from-indigo-500/20 to-violet-500/20", tier: null, group: "Tools" },
  { value: "coach", label: "AI Coach", icon: BotMessageSquare, color: "text-lime-400", gradient: "from-lime-500/20 to-green-500/20", tier: null, group: "Tools" },
  { value: "walkthrough", label: "TTS Walkthrough", icon: Headphones, color: "text-fuchsia-400", gradient: "from-fuchsia-500/20 to-pink-500/20", tier: null, group: "Tools" },
];

const MOBILE_GROUPS = ["General", "Credit Intelligence", "Business Credit", "Agency Financial", "Agency Growth", "Tools"];

function MobileTabSelector({ activeTab, onTabChange }: { activeTab: string; onTabChange: (v: string) => void }) {
  const currentTab = TABS.find(t => t.value === activeTab);
  const CurrentIcon = currentTab?.icon || LayoutDashboard;

  return (
    <Select value={activeTab} onValueChange={onTabChange}>
      <DemoDataBadge className="mb-4" />
      <SelectTrigger className="w-full bg-muted/40 border-border/50">
        <div className="flex items-center gap-2">
          <CurrentIcon className={`h-4 w-4 ${currentTab?.color || "text-muted-foreground"}`} />
          <SelectValue />
        </div>
      </SelectTrigger>
      <SelectContent className="max-h-80">
        {MOBILE_GROUPS.map(group => {
          const groupTabs = TABS.filter(t => t.group === group);
          if (groupTabs.length === 0) return null;
          return (
            <SelectGroup key={group}>
              <SelectLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">{group}</SelectLabel>
              {groupTabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <SelectItem key={tab.value} value={tab.value}>
                    <span className="flex items-center gap-2">
                      <Icon className={`h-3.5 w-3.5 ${tab.color}`} />
                      {tab.label}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectGroup>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export default function FocusOSCapitalPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const isMobile = useIsMobile();

  return (
    <>
      <Helmet>
        <title>FocusOS Capital — Credit Intelligence & Financial Command Center</title>
        <meta name="description" content="Credit analysis, Metro2 compliance, dispute management, and agency financial intelligence for DODD providers." />
      </Helmet>

      <div className="space-y-4 sm:space-y-6">
        {/* Page Header */}
        <div className="relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-blue-500/10 p-4 sm:p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-cyan-500/5" />
          <div className="relative">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              FocusOS Capital
            </h1>
            <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
              Credit Intelligence & Agency Financial Command Center
            </p>
          </div>
        </div>

        <Alert className="border-amber-500/30 bg-gradient-to-r from-amber-500/5 to-orange-500/5">
          <Info className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-xs text-muted-foreground">
            This platform provides financial education and operational intelligence tools. It does not provide lending services, credit repair services, or guarantee credit approvals.
          </AlertDescription>
        </Alert>

        {/* Mobile: Grouped dropdown selector */}
        {isMobile && (
          <MobileTabSelector activeTab={activeTab} onTabChange={setActiveTab} />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Desktop: Icon grid */}
          {!isMobile && (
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
                        {tab.tier && (
                          <span className="block text-[10px] text-muted-foreground">
                            {CAPITAL_TIERS[tab.tier as keyof typeof CAPITAL_TIERS]?.label}
                          </span>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </TabsList>
            </TooltipProvider>
          )}

          <TabsContent value="overview"><CapitalDashboardOverview onNavigate={setActiveTab} /></TabsContent>

          <TabsContent value="credit">
            <CapitalTierGate tier="credit-intelligence"><CreditOverviewPanel onNavigate={setActiveTab} /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="metro2">
            <CapitalTierGate tier="credit-intelligence"><Metro2RiskScanner onNavigate={setActiveTab} /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="disputes">
            <CapitalTierGate tier="credit-intelligence"><DisputeManager /></CapitalTierGate>
          </TabsContent>

          <TabsContent value="biz-credit">
            <CapitalTierGate tier="business-credit"><BusinessCreditBuilder /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="paydex">
            <CapitalTierGate tier="business-credit"><PAYDEXMonitor /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="ibanknet">
            <CapitalTierGate tier="business-credit"><IBanknetIntelligence /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="capital-stack">
            <CapitalTierGate tier="business-credit"><CapitalStackPlanner /></CapitalTierGate>
          </TabsContent>

          <TabsContent value="payroll">
            <CapitalTierGate tier="agency-financial"><PayrollRunwayPanel /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="medicaid">
            <CapitalTierGate tier="agency-financial"><MedicaidPipelinePanel /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="funding">
            <CapitalTierGate tier="agency-financial"><FundingReadinessPanel /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="dscr">
            <CapitalTierGate tier="agency-financial"><DSCRCalculator /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="bank-analyzer">
            <CapitalTierGate tier="agency-financial"><BankStatementAnalyzer /></CapitalTierGate>
          </TabsContent>

          <TabsContent value="bankability">
            <CapitalTierGate tier="agency-growth"><BankabilityScore /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="survival">
            <CapitalTierGate tier="agency-growth"><SurvivalIndexPanel /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="risk-radar">
            <CapitalTierGate tier="agency-growth"><FinancialRiskRadar /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="simulator">
            <CapitalTierGate tier="agency-growth"><FundingSimulatorPanel /></CapitalTierGate>
          </TabsContent>
          <TabsContent value="loan-ready">
            <CapitalTierGate tier="agency-growth"><LoanReadinessChecklist /></CapitalTierGate>
          </TabsContent>

          <TabsContent value="compliance"><AIComplianceOfficer /></TabsContent>
          <TabsContent value="alerts"><CapitalAlertsDashboard /></TabsContent>
          <TabsContent value="vault"><FinancialDocVault /></TabsContent>
          <TabsContent value="coach"><AIFinancialCoach /></TabsContent>
          <TabsContent value="walkthrough"><CapitalTTSWalkthrough /></TabsContent>
        </Tabs>
      </div>
    </>
  );
}
