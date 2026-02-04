import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Receipt, 
  FolderOpen, 
  FileText, 
  TrendingUp,
  Sparkles,
  Volume2,
  Lock
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { ReceiptUploader } from "@/components/expenses/ReceiptUploader";
import { ExpenseCategories } from "@/components/expenses/ExpenseCategories";
import { FinancialReports } from "@/components/expenses/FinancialReports";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";

export default function ExpenseTrackerPage() {
  const { user, loading } = useAuth();
  const { hasFeatureAccess, tier } = useSubscription();
  const [activeTab, setActiveTab] = useState("scan");
  const [providerType] = useState("general");
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Feature access checks
  const hasBasicAccess = hasFeatureAccess("expense_tracker_basic");
  const hasAIAccess = hasFeatureAccess("expense_tracker_ai");
  const hasReportsAccess = hasFeatureAccess("expense_tracker_reports");
  const hasExportsAccess = hasFeatureAccess("expense_tracker_exports");

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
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
      <AppHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Receipt className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Expense Tracker</h1>
              {hasAIAccess ? (
                <Badge variant="default" className="bg-gradient-to-r from-primary to-accent">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI-Powered
                </Badge>
              ) : (
                <Badge variant="outline">
                  Basic
                </Badge>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={handleIntroSpeech}>
              <Volume2 className="h-4 w-4 mr-2" />
              {isSpeaking ? "Stop" : "Guide Me"}
            </Button>
          </div>
          <p className="text-muted-foreground">
            {hasAIAccess 
              ? "Scan receipts, track expenses, and generate financial reports with AI assistance"
              : "Track expenses manually • Upgrade to Growth for AI receipt scanning"}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="scan" className="gap-2">
              <Receipt className="h-4 w-4" />
              <span className="hidden sm:inline">Scan</span>
            </TabsTrigger>
            <TabsTrigger value="expenses" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Expenses</span>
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
                    <p className="text-sm text-muted-foreground mb-4">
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
                  <ol className="space-y-3 text-sm text-muted-foreground">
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
            <div className="text-center py-12 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Expense List Coming Soon</h3>
              <p>Your scanned receipts will appear here for review and management.</p>
            </div>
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
