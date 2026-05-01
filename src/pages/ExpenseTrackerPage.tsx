import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { AuthLoadingState } from "@/components/AuthLoadingState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Receipt, 
  FolderOpen, 
  FileText, 
  TrendingUp,
  Sparkles,
  Volume2,
  Lock,
  FlaskConical,
  PiggyBank,
  Play,
  X
} from "lucide-react";
import { ReceiptUploader } from "@/components/expenses/ReceiptUploader";
import { ExpenseCategories } from "@/components/expenses/ExpenseCategories";
import { FinancialReports } from "@/components/expenses/FinancialReports";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useDemo } from "@/contexts/DemoContext";
import { demoExpenses, demoExpenseSummary, demoExpenseCategories } from "@/data/demoExpenseData";
import { toast } from "sonner";
import { ExpenseTrackerTTSInstructions } from "@/components/ExpenseTrackerTTSInstructions";
import { BudgetBuilder } from "@/components/expenses/BudgetBuilder";
import { usePreviewMode } from "@/hooks/usePreviewMode";
import { PreviewModeBanner } from "@/components/PreviewModeBanner";

export default function ExpenseTrackerPage() {
  const { user, loading } = useAuth();
  const { hasFeatureAccess, tier } = useSubscription();
  const [activeTab, setActiveTab] = useState("scan");
  const [providerType] = useState("general");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const { isPreviewMode } = usePreviewMode();

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
      toast.success("Demo mode activated with sample expense data");
    } else {
      disableDemoMode();
    }
  };

  // Feature access checks
  const hasBasicAccess = hasFeatureAccess("expense_tracker_basic");
  const hasAIAccess = hasFeatureAccess("expense_tracker_ai") || isDemoMode;
  const hasReportsAccess = hasFeatureAccess("expense_tracker_reports") || isDemoMode;
  const hasExportsAccess = hasFeatureAccess("expense_tracker_exports") || isDemoMode;

  if (loading) {
    return <AuthLoadingState variant="dashboard" />;
  }

  // Allow access in demo mode without auth
  if (!user && !isDemoMode && !isPreviewMode) {
    return <Navigate to="/auth" replace />;
  }

  const handleIntroSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const intro = hasAIAccess 
      ? `Welcome to the Expense Tracker. 
          This is your AI-powered financial command center. 
          Use the Scan tab to capture receipts with your camera or upload files. 
          Our AI will automatically extract vendor names, amounts, dates, and suggest categories based on your agency type.
          The Reports tab provides Profit and Loss statements, Cash Flow analysis, and expense breakdowns.
          All data is organized for easy tax preparation and audit compliance.
          Start by scanning your first receipt.`
      : `Welcome to the Expense Tracker.
          The free tier includes manual expense entry and category organization.
          Upgrade to Growth to unlock AI-powered receipt scanning and financial reports.`;

    speakText(intro);
    setIsSpeaking(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Smart Expense Tracker & Receipt Scanner"
        description="AI-powered receipt scanning, budget builder, and financial reports for Ohio HCBS providers."
        keywords="HCBS expense tracking, receipt scanner, agency budget tool, provider expense management"
        url="/expenses"
      />
      <main className="container mx-auto px-4 py-8">
        {isPreviewMode && <PreviewModeBanner />}
        {/* Demo Mode TTS Instructions */}
        <ExpenseTrackerTTSInstructions autoPlay={false} />
        
        {/* Demo Summary Card */}
        {isDemoMode && (
          <Card className="mb-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-emerald-500 text-white">Demo Data</Badge>
                <span className="text-sm text-foreground">Sample expense records loaded</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Total Expenses</p>
                  <p className="font-semibold text-lg">${demoExpenseSummary.totalExpenses.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Verified</p>
                  <p className="font-semibold text-emerald-600">${demoExpenseSummary.verifiedExpenses.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pending</p>
                  <p className="font-semibold text-amber-600">${demoExpenseSummary.pendingExpenses.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Budget Used</p>
                  <p className="font-semibold">{demoExpenseSummary.budgetUsed}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mb-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-3 mb-2">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
              <Receipt className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Expense Tracker</h1>
              {hasAIAccess ? (
                <Badge variant="default" className="bg-gradient-to-r from-primary to-accent text-xs sm:text-sm">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs sm:text-sm">
                  Basic
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* Demo Mode Toggle */}
              {!isDemoMode && (
                <div className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30">
                  <FlaskConical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground hidden sm:inline">Demo</span>
                  <Switch 
                    checked={isDemoMode} 
                    onCheckedChange={handleDemoToggle}
                    className="data-[state=checked]:bg-emerald-500"
                  />
                </div>
              )}
              <Button variant="outline" size="sm" onClick={handleIntroSpeech} className="flex-shrink-0">
                <Volume2 className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{isSpeaking ? "Stop" : "Guide Me"}</span>
              </Button>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-foreground">
            {hasAIAccess 
              ? "Scan receipts and generate financial reports"
              : "Track expenses • Upgrade for AI scanning"}
          </p>
        </div>

        {/* Video Overview Card */}
        {!showVideo ? (
          <Card className="mb-6 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20 cursor-pointer hover:border-primary/40 transition-colors" onClick={() => setShowVideo(true)}>
            <CardContent className="py-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Play className="h-5 w-5 text-primary ml-0.5" />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">Quick Start: Expense Tracker Overview</p>
                <p className="text-xs text-muted-foreground">Learn how receipt scanning → budgets → reports work together • 2 min</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-6 border-primary/20">
            <CardContent className="py-4">
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-sm text-foreground">Expense Tracker Overview</p>
                <Button variant="ghost" size="sm" onClick={() => setShowVideo(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="aspect-video rounded-lg bg-muted overflow-hidden">
                <video
                  className="w-full h-full object-cover"
                  src="/expense-tracker-overview.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  title="Expense Tracker Overview"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground">
                <div className="p-2 rounded-md bg-muted/50">
                  <Receipt className="h-4 w-4 mx-auto mb-1 text-primary" />
                  <span>Scan Receipts</span>
                </div>
                <div className="p-2 rounded-md bg-muted/50">
                  <PiggyBank className="h-4 w-4 mx-auto mb-1 text-primary" />
                  <span>Build Budgets</span>
                </div>
                <div className="p-2 rounded-md bg-muted/50">
                  <TrendingUp className="h-4 w-4 mx-auto mb-1 text-primary" />
                  <span>Live Reports</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="scan" className="gap-2">
              <Receipt className="h-4 w-4" />
              <span className="hidden sm:inline">Scan</span>
            </TabsTrigger>
            <TabsTrigger value="expenses" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Expenses</span>
            </TabsTrigger>
            <TabsTrigger value="budget" className="gap-2">
              <PiggyBank className="h-4 w-4" />
              <span className="hidden sm:inline">Budget</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-2">
              <FolderOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Categories</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2 relative">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Reports</span>
              {!hasReportsAccess && <Lock className="h-3 w-3 ml-1 text-muted-foreground" />}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scan">
            <div className="grid lg:grid-cols-2 gap-6">
              {hasAIAccess ? (
                <ReceiptUploader 
                  providerType={providerType}
                  onReceiptProcessed={(data, filePath) => {
                    console.log("Receipt processed:", data, filePath);
                  }}
                />
              ) : (
                <div className="space-y-4">
                  <InPageUpgradeCTA
                    requiredTier="growth"
                    featureName="AI Receipt Scanning"
                    featureDescription="Automatically extract vendor, amount, date, and category from receipts using AI-powered OCR."
                    variant="card"
                  />
                  {/* Manual entry placeholder for free tier */}
                  <div className="bg-card border rounded-lg p-6">
                    <h3 className="font-semibold mb-4">Manual Entry Available</h3>
                    <p className="text-sm text-foreground mb-4">
                      Free tier includes manual expense tracking. Use the Categories tab to organize expenses by type.
                    </p>
                    <Button variant="outline" onClick={() => setActiveTab("categories")}>
                      <FolderOpen className="h-4 w-4 mr-2" />
                      View Categories
                    </Button>
                  </div>
                </div>
              )}
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-primary/10 to-accent/10 border rounded-lg p-6">
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    How It Works
                  </h3>
                  <ol className="space-y-3 text-sm text-foreground">
                    <li className="flex gap-3">
                      <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-xs">1</span>
                      <span>{hasAIAccess ? "Take a photo or upload a receipt/invoice" : "Enter expense details manually"}</span>
                    </li>
                    <li className="flex gap-3">
                      <span className={`rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-xs ${hasAIAccess ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>2</span>
                      <span className={!hasAIAccess ? "opacity-60" : ""}>
                        {hasAIAccess ? "AI extracts vendor, amount, date, and line items" : "AI extraction (Growth tier)"}
                        {!hasAIAccess && <Lock className="h-3 w-3 inline ml-1" />}
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className={`rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-xs ${hasAIAccess ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>3</span>
                      <span className={!hasAIAccess ? "opacity-60" : ""}>
                        {hasAIAccess ? "Auto-categorized based on your agency type" : "Auto-categorization (Growth tier)"}
                        {!hasAIAccess && <Lock className="h-3 w-3 inline ml-1" />}
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center shrink-0 text-xs">4</span>
                      <span>Review, verify, and save for tax preparation</span>
                    </li>
                  </ol>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                  <h4 className="font-medium text-amber-700 dark:text-amber-300 mb-2">
                    Tax Tip
                  </h4>
                  <p className="text-sm text-amber-600 dark:text-amber-400">
                    Keep original receipts for 7 years. Digital copies paired with originals provide 
                    the strongest audit protection. Our system maintains the link between your 
                    scanned data and the original file.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="expenses">
            <ExpenseList />
          </TabsContent>

          <TabsContent value="budget">
            <BudgetBuilder />
          </TabsContent>

          <TabsContent value="categories">
            <ExpenseCategories 
              providerType={providerType}
              onCategorySelect={(category) => {
                console.log("Selected category:", category);
              }}
            />
          </TabsContent>

          <TabsContent value="reports">
            {hasReportsAccess ? (
              <FinancialReports canExport={hasExportsAccess} />
            ) : (
              <InPageUpgradeCTA
                requiredTier="growth"
                featureName="Financial Reports"
                featureDescription="Access P&L statements, Cash Flow analysis, and expense breakdowns."
                variant="card"
              />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
