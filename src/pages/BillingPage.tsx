import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DollarSign, FileText, Building2, CreditCard, TrendingUp } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { BillingDashboard } from "@/components/billing/BillingDashboard";
import { ClaimsManager } from "@/components/billing/ClaimsManager";
import { MCOManager } from "@/components/billing/MCOManager";
import { RemittanceTracker } from "@/components/billing/RemittanceTracker";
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
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Billing Management</h1>
            <Badge variant="default" className="bg-blue-500">Pro Feature</Badge>
          </div>
          <p className="text-muted-foreground">
            Claims tracking, MCO contract management, and remittance reconciliation for Ohio Medicaid
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="claims" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Claims
            </TabsTrigger>
            <TabsTrigger value="mco" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              MCO Contracts
            </TabsTrigger>
            <TabsTrigger value="remittances" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Remittances
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <BillingDashboard />
          </TabsContent>

          <TabsContent value="claims">
            <ClaimsManager />
          </TabsContent>

          <TabsContent value="mco">
            <MCOManager />
          </TabsContent>

          <TabsContent value="remittances">
            <RemittanceTracker />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
