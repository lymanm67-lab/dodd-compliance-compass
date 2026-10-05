import { useState } from "react";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  DollarSign, FileText, Building2, CreditCard, TrendingUp, Link2, Zap, 
  Briefcase, Receipt, FlaskConical, RefreshCw, X, Smartphone, Users, 
  BookOpen, BarChart3, ArrowRight, Landmark, Layers
} from "lucide-react";
import { BillingDashboard } from "@/components/billing/BillingDashboard";
import { ClaimsManager } from "@/components/billing/ClaimsManager";
import { MCOManager } from "@/components/billing/MCOManager";
import { RemittanceTracker } from "@/components/billing/RemittanceTracker";
import { BillingAPIConnect } from "@/components/billing/BillingAPIConnect";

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

const quickLinks = [
  { id: "evv", label: "EVV System", desc: "Electronic visit verification", icon: Smartphone, color: "green", href: "/evv" },
  { id: "payroll-link", label: "Payroll Sync", desc: "QuickBooks & Gusto", icon: DollarSign, color: "emerald", href: "/payroll-integrations" },
  { id: "expenses-link", label: "Expense Tracker", desc: "AI receipt scanning & P&L", icon: Receipt, color: "amber", href: "/expenses" },
  { id: "capital", label: "FocusOS Capital", desc: "Credit, funding & cash flow", icon: Landmark, color: "cyan", href: "/capital" },
  { id: "retention", label: "DSP Retention Pay", desc: "DODD quarterly incentive", icon: Users, color: "rose", tab: "retention" },
  { id: "waiver", label: "Waiver Billing Playbook", desc: "Step-by-step DODD claims, eMBS & pitfalls", icon: BookOpen, color: "blue", tab: "waiver" },
] as const;

import { colorMap } from "@/lib/colorMap";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { usePreviewMode } from "@/hooks/usePreviewMode";
import { PreviewModeBanner } from "@/components/PreviewModeBanner";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


export default function BillingPage() {
  const { liveMode } = useLiveMode("livedemo:billing");
  const { user, loading } = useAuth();
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const { isPreviewMode } = usePreviewMode();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) {
    return <AuthLoadingState variant="dashboard" />;
  }

  if (!user && !isDemoMode && !isPreviewMode) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:billing" />
      </div>
      <main className="container mx-auto px-4 py-8 space-y-8">
        {isPreviewMode && <PreviewModeBanner />}

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-blue-500/5 to-cyan-500/5 border border-primary/20 p-6 sm:p-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Finance & Billing</h1>
                  <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] sm:text-xs">Pro</Badge>
                </div>
                <p className="text-sm text-foreground">
                  Claims, MCO contracts, remittance, EVV, payroll & expense tracking
                </p>
              </div>
            </div>

            {/* Demo toggle — compact */}
            <div className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-colors ${
              isDemoMode ? 'bg-gold/10 border-gold/30' : 'bg-muted/20 border-border/50'
            }`}>
              <FlaskConical className={`h-4 w-4 flex-shrink-0 ${isDemoMode ? 'text-gold' : 'text-muted-foreground'}`} />
              <span className={`text-xs ${isDemoMode ? 'font-medium text-gold' : 'text-muted-foreground'}`}>
                {isDemoMode ? 'Demo Active' : 'Demo'}
              </span>
              <Switch
                checked={isDemoMode}
                onCheckedChange={(enabled) => enabled ? enableDemoMode() : disableDemoMode()}
                className="data-[state=checked]:bg-gold scale-90"
              />
              {isDemoMode && (
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={disableDemoMode}>
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Demo banner */}
        {isDemoMode && (
          <Card className="bg-gradient-to-r from-gold/10 to-amber-500/10 border-gold/30">
            <CardContent className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-gold flex-shrink-0" />
                  <span className="text-sm text-gold font-medium">
                    {demoBillingData.claims.length} sample claims loaded
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                  <RefreshCw className="h-3 w-3 mr-1" /> Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        

        {/* TTS Instructions */}
        <BillingTTSInstructions autoPlay={false} />

        {/* ── Quick Links ── */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Quick Access</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickLinks.map((item) => {
              const c = colorMap[item.color];
              const Icon = item.icon;
              const inner = (
                <Card className={`${c.border} ${c.bg} ${c.hover} transition-all cursor-pointer h-full group`}>
                  <CardContent className="py-4 px-3 flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg ${c.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-4.5 h-4.5 ${c.iconText}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className={`text-xs font-semibold ${c.title} ${c.titleHover} transition-colors leading-tight`}>{item.label}</h3>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.desc}</p>
                    </div>
                    <ArrowRight className={`w-3 h-3 ${c.iconText} opacity-0 group-hover:opacity-60 transition-opacity flex-shrink-0`} />
                  </CardContent>
                </Card>
              );

              if ('href' in item) {
                return <Link key={item.id} to={item.href}>{inner}</Link>;
              }
              if ('tab' in item) {
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.tab)} className="text-left">
                    {inner}
                  </button>
                );
              }
              return null;
            })}
          </div>
        </div>

        <Link to="/billing/county-board-export" className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow">
          <div className="min-w-0">
            <p className="font-semibold text-foreground">County Board Export</p>
            <p className="text-sm text-muted-foreground">Gatekeeper-ready utilization files with a rejection pre-check.</p>
          </div>
          <span className="text-sm font-medium text-primary shrink-0">Open →</span>
        </Link>

        {/* ── Main Tabs ── */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
            <TabsList className="inline-flex h-auto gap-1 p-1 bg-muted/30 rounded-xl">
              {[
                { value: "dashboard",      icon: TrendingUp, label: "Dashboard" },
                { value: "claims-pipeline", icon: Layers,     label: "Claims Pipeline" },
                { value: "mco",            icon: Building2,  label: "MCO" },
                { value: "reports",        icon: BarChart3,  label: "Reports" },
                { value: "scenarios",      icon: FileText,   label: "Scenarios" },
                { value: "expenses",       icon: Receipt,    label: "Expenses" },
                { value: "payroll",        icon: Briefcase,  label: "Payroll" },
                { value: "api",            icon: Link2,      label: "API" },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="text-xs px-3 py-2 gap-1.5 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm whitespace-nowrap"
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="dashboard"><BillingDashboard /></TabsContent>
          <TabsContent value="waiver"><WaiverBilling /></TabsContent>
          <TabsContent value="retention"><DSPRetentionPayment /></TabsContent>
          <TabsContent value="claims-pipeline">
            <Tabs defaultValue="claims" className="space-y-4">
              <TabsList className="bg-muted/20">
                <TabsTrigger value="claims" className="text-xs gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> Claims
                </TabsTrigger>
                <TabsTrigger value="automation" className="text-xs gap-1.5">
                  <Zap className="h-3.5 w-3.5" /> 837P Generator
                </TabsTrigger>
                <TabsTrigger value="remittances" className="text-xs gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" /> Remittance
                </TabsTrigger>
              </TabsList>
              <TabsContent value="claims"><ClaimsManager /></TabsContent>
              <TabsContent value="automation"><MCOClaimsAutomation /></TabsContent>
              <TabsContent value="remittances"><RemittanceTracker /></TabsContent>
            </Tabs>
          </TabsContent>
          <TabsContent value="mco"><MCOManager /></TabsContent>
          <TabsContent value="reports"><WeeklyProviderReports /></TabsContent>
          <TabsContent value="scenarios"><BillingScenarios /></TabsContent>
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
          <TabsContent value="payroll"><PayrollIntegration /></TabsContent>
          <TabsContent value="api"><BillingAPIConnect /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
