import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DollarSign, FileText, Building2, CreditCard, TrendingUp, Link2, Zap, Briefcase } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { BillingDashboard } from "@/components/billing/BillingDashboard";
import { ClaimsManager } from "@/components/billing/ClaimsManager";
import { MCOManager } from "@/components/billing/MCOManager";
import { RemittanceTracker } from "@/components/billing/RemittanceTracker";
import { BillingAPIConnect } from "@/components/billing/BillingAPIConnect";
import { BillingDemoBanner } from "@/components/billing/BillingDemoBanner";
import { MCOClaimsAutomation } from "@/components/billing/MCOClaimsAutomation";
import { PayrollIntegration } from "@/components/billing/PayrollIntegration";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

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
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Billing Management</h1>
            <Badge variant="default" className="bg-blue-500">Pro Feature</Badge>
          </div>
          <p className="text-muted-foreground">
            Claims tracking, MCO contract management, and remittance reconciliation for Ohio Medicaid
          </p>
        </div>

        {/* Demo Mode Banner */}
        <BillingDemoBanner />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full lg:w-auto lg:inline-grid lg:grid-cols-7">
            <TabsTrigger value="dashboard" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Dashboard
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
