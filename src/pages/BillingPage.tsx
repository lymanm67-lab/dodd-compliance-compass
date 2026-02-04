import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DollarSign, FileText, Building2, CreditCard, TrendingUp, Link2, Zap, Briefcase, Receipt } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { BillingDashboard } from "@/components/billing/BillingDashboard";
import { ClaimsManager } from "@/components/billing/ClaimsManager";
import { MCOManager } from "@/components/billing/MCOManager";
import { RemittanceTracker } from "@/components/billing/RemittanceTracker";
import { BillingAPIConnect } from "@/components/billing/BillingAPIConnect";
import { BillingDemoBanner } from "@/components/billing/BillingDemoBanner";
import { MCOClaimsAutomation } from "@/components/billing/MCOClaimsAutomation";
import { PayrollIntegration } from "@/components/billing/PayrollIntegration";
import { ReceiptUploader } from "@/components/expenses/ReceiptUploader";
import { FinancialReports } from "@/components/expenses/FinancialReports";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function BillingPage() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3 mb-2">
            <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Billing Management</h1>
            <Badge variant="default" className="bg-blue-500 text-xs sm:text-sm">Pro</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Claims, MCO contracts, and remittance reconciliation
          </p>
        </div>

        {/* Demo Mode Banner */}
        <BillingDemoBanner />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full lg:w-auto lg:inline-grid lg:grid-cols-8">
            <TabsTrigger value="dashboard" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="expenses" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Receipt className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="claims" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <FileText className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Claims
            </TabsTrigger>
            <TabsTrigger value="automation" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Zap className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              837P
            </TabsTrigger>
            <TabsTrigger value="mco" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Building2 className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              MCO
            </TabsTrigger>
            <TabsTrigger value="remittances" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Remit
            </TabsTrigger>
            <TabsTrigger value="payroll" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Payroll
            </TabsTrigger>
            <TabsTrigger value="api" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Link2 className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              API
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <BillingDashboard />
          </TabsContent>

          <TabsContent value="expenses">
            <div className="grid lg:grid-cols-2 gap-6">
              <ReceiptUploader providerType="general" />
              <FinancialReports />
            </div>
            <div className="mt-4 text-center">
              <Link to="/expenses">
                <Button variant="outline">
                  <Receipt className="h-4 w-4 mr-2" />
                  Open Full Expense Tracker
                </Button>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="claims">
            <ClaimsManager />
          </TabsContent>

          <TabsContent value="automation">
            <MCOClaimsAutomation />
          </TabsContent>

          <TabsContent value="mco">
            <MCOManager />
          </TabsContent>

          <TabsContent value="remittances">
            <RemittanceTracker />
          </TabsContent>

          <TabsContent value="payroll">
            <PayrollIntegration />
          </TabsContent>

          <TabsContent value="api">
            <BillingAPIConnect />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
