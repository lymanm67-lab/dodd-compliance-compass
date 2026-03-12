import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Info } from "lucide-react";

export default function FocusOSCapitalPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <>
      <Helmet>
        <title>FocusOS Capital — Credit Intelligence & Financial Command Center</title>
        <meta name="description" content="Credit analysis, Metro2 compliance, dispute management, and agency financial intelligence for DODD providers." />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            FocusOS Capital
          </h1>
          <p className="text-muted-foreground mt-1">
            Credit Intelligence & Agency Financial Command Center
          </p>
        </div>

        <Alert className="border-amber-500/30 bg-amber-500/5">
          <Info className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-xs text-muted-foreground">
            This system provides financial education, credit analysis, and operational planning tools. It does not provide credit repair services or guarantee removal of credit report items.
          </AlertDescription>
        </Alert>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
            {[
              { value: "overview", label: "Overview" },
              { value: "credit", label: "Credit Overview" },
              { value: "metro2", label: "Metro2 Scanner" },
              { value: "disputes", label: "Dispute Manager" },
              { value: "funding", label: "Funding Score" },
              { value: "medicaid", label: "Medicaid Pipeline" },
              { value: "payroll", label: "Payroll Runway" },
              { value: "simulator", label: "Funding Simulator" },
              { value: "survival", label: "Survival Index" },
              { value: "compliance", label: "🛡️ Compliance Officer" },
              { value: "alerts", label: "🔔 Alerts" },
              { value: "biz-credit", label: "Business Credit" },
              { value: "vault", label: "Document Vault" },
              { value: "coach", label: "AI Coach" },
              { value: "walkthrough", label: "🎧 TTS Walkthrough" },
            ].map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs px-3 py-1.5">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview"><CapitalDashboardOverview onNavigate={setActiveTab} /></TabsContent>
          <TabsContent value="credit"><CreditOverviewPanel onNavigate={setActiveTab} /></TabsContent>
          <TabsContent value="metro2"><Metro2RiskScanner /></TabsContent>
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
