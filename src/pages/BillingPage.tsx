import { useState } from "react";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { DollarSign, FileText, Building2, CreditCard, TrendingUp, Link2, Zap, Briefcase, Receipt, FlaskConical, RefreshCw, X, Smartphone, Users, BookOpen, BarChart3 } from "lucide-react";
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
import { useDemo } from "@/contexts/DemoContext";
import { Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { demoBillingData } from "@/data/demoComplianceData";
import { BillingTTSInstructions } from "@/components/billing/BillingTTSInstructions";
import { DSPRetentionPayment } from "@/components/billing/DSPRetentionPayment";
import { BillingScenarios } from "@/components/billing/BillingScenarios";
import { WaiverBilling } from "@/components/billing/WaiverBilling";
import { WeeklyProviderReports } from "@/components/billing/WeeklyProviderReports";

export default function BillingPage() {
  const { user, loading } = useAuth();
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) {
    return <AuthLoadingState variant="dashboard" />;
  }

  if (!user && !isDemoMode) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3 mb-2">
            <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Finance & Billing</h1>
            <Badge variant="default" className="bg-blue-500 text-xs sm:text-sm">Pro</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Claims, MCO contracts, remittance, EVV, payroll, and expense tracking
          </p>
        </div>

        {/* Finance Sub-Tools Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <Link to="/evv" className="group">
            <Card className="border-green-500/20 bg-green-500/5 hover:bg-green-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-green-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-green-300 group-hover:text-green-200 transition-colors">EVV System</h3>
                  <p className="text-xs text-muted-foreground truncate">Electronic visit verification</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/payroll-integrations" className="group">
            <Card className="border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-emerald-300 group-hover:text-emerald-200 transition-colors">Payroll Sync</h3>
                  <p className="text-xs text-muted-foreground truncate">QuickBooks & Gusto</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/expenses" className="group">
            <Card className="border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                  <Receipt className="w-5 h-5 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-amber-300 group-hover:text-amber-200 transition-colors">Expense Tracker</h3>
                  <p className="text-xs text-muted-foreground truncate">AI receipt scanning & P&L</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/capital" className="group">
            <Card className="border-cyan-500/20 bg-cyan-500/5 hover:bg-cyan-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-cyan-300 group-hover:text-cyan-200 transition-colors">FocusOS Capital</h3>
                  <p className="text-xs text-muted-foreground truncate">Credit, funding & cash flow</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <button onClick={() => setActiveTab("retention")} className="group text-left">
            <Card className="border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 transition-colors cursor-pointer h-full">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-rose-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-rose-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-rose-300 group-hover:text-rose-200 transition-colors">DSP Retention Pay</h3>
                  <p className="text-xs text-muted-foreground truncate">DODD quarterly incentive</p>
                </div>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => setActiveTab("waiver")} className="group text-left">
            <Card className="border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-colors cursor-pointer h-full">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-blue-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-blue-300 group-hover:text-blue-200 transition-colors">Waiver Billing</h3>
                  <p className="text-xs text-muted-foreground truncate">Ohio DODD claims & eMBS</p>
                </div>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Demo Mode TTS Instructions */}
        <BillingTTSInstructions autoPlay={false} />

        {/* Demo Mode Toggle */}
        <div className={`p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDemoMode ? 'bg-gold/10 border-gold/30' : 'bg-muted/30 border-border'
        }`}>
          <div className="flex items-center gap-2 min-w-0">
            <FlaskConical className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 ${isDemoMode ? 'text-gold' : 'text-muted-foreground'}`} />
            <span className={`text-xs sm:text-sm truncate ${isDemoMode ? 'font-medium text-gold' : 'text-muted-foreground'}`}>
              {isDemoMode ? (
                <>
                  <span className="sm:hidden">Demo Active</span>
                  <span className="hidden sm:inline">Demo Mode - {demoBillingData.claims.length} sample claims</span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">Try demo mode</span>
                  <span className="hidden sm:inline">Enable demo mode to explore billing features</span>
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Demo</span>
            <Switch 
              checked={isDemoMode} 
              onCheckedChange={(enabled) => enabled ? enableDemoMode() : disableDemoMode()}
              className="data-[state=checked]:bg-gold"
            />
          </div>
        </div>

        {/* Demo Mode Banner with Actions */}
        {isDemoMode && (
          <Card className="bg-gradient-to-r from-gold/10 to-amber-500/10 border-gold/30">
            <CardContent className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FlaskConical className="h-4 w-4 text-gold flex-shrink-0" />
                  <span className="text-sm text-gold font-medium truncate">
                    Sample billing data loaded
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                    <RefreshCw className="h-3 w-3 sm:mr-1" />
                    <span className="hidden sm:inline">Refresh</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={disableDemoMode}>
                    <X className="h-3 w-3 sm:mr-1" />
                    <span className="hidden sm:inline">Exit</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Legacy Demo Banner - kept for backward compatibility */}
        {!isDemoMode && <BillingDemoBanner />}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full lg:w-auto lg:inline-grid lg:grid-cols-12">
            <TabsTrigger value="dashboard" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="waiver" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Waiver
            </TabsTrigger>
            <TabsTrigger value="retention" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Users className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              DSP Pay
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
            <TabsTrigger value="reports" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="scenarios" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <FileText className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Scenarios
            </TabsTrigger>
            <TabsTrigger value="expenses" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
              <Receipt className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Expenses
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

          <TabsContent value="waiver">
            <WaiverBilling />
          </TabsContent>

          <TabsContent value="retention">
            <DSPRetentionPayment />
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

          <TabsContent value="reports">
            <WeeklyProviderReports />
          </TabsContent>

          <TabsContent value="scenarios">
            <BillingScenarios />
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
