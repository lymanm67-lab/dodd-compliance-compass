import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Download,
  Calendar,
  PieChart,
  BarChart3,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Calculator,
  GraduationCap
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";
import { TaxEstimationPanel } from "./TaxEstimationPanel";
import { AdvancedFinancialReports } from "./AdvancedFinancialReports";

interface ReportData {
  revenue: number;
  expenses: number;
  netIncome: number;
  expensesByCategory: Record<string, number>;
  cashFlow: {
    operating: number;
    investing: number;
    financing: number;
    netChange: number;
  };
  trends: {
    revenueChange: number;
    expenseChange: number;
    profitMargin: number;
  };
}

interface FinancialReportsProps {
  canExport?: boolean;
}

export function FinancialReports({ canExport = true }: FinancialReportsProps) {
  const { user } = useAuth();
  const [period, setPeriod] = useState("month");
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (user) {
      fetchReportData();
    }
  }, [user, period]);

  // Phase 4: Real-time refresh when new expenses land
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("expense-receipts-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "expense_receipts",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          // Auto-refresh reports when a new receipt is saved
          fetchReportData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, period]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      // Calculate date range based on period
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "quarter":
          const quarter = Math.floor(now.getMonth() / 3);
          startDate = new Date(now.getFullYear(), quarter * 3, 1);
          break;
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      }

      // Fetch receipts for the period
      const { data: receipts, error } = await supabase
        .from("expense_receipts")
        .select(`
          *,
          expense_categories (name)
        `)
        .eq("user_id", user?.id)
        .gte("receipt_date", startDate.toISOString().split("T")[0])
        .lte("receipt_date", now.toISOString().split("T")[0]);

      if (error) throw error;

      // Fetch real revenue from billing_claims
      const { data: claims } = await supabase
        .from("billing_claims")
        .select("billed_amount, paid_amount, status")
        .eq("user_id", user?.id)
        .gte("service_date_start", startDate.toISOString().split("T")[0])
        .lte("service_date_start", now.toISOString().split("T")[0]);

      const totalRevenue = claims?.reduce((sum, c) => sum + (c.paid_amount || c.billed_amount || 0), 0) || 0;

      // Fetch prior period data for trend comparison
      const periodMs = now.getTime() - startDate.getTime();
      const priorStart = new Date(startDate.getTime() - periodMs);

      const [{ data: priorReceipts }, { data: priorClaims }] = await Promise.all([
        supabase
          .from("expense_receipts")
          .select("total_amount")
          .eq("user_id", user?.id)
          .gte("receipt_date", priorStart.toISOString().split("T")[0])
          .lt("receipt_date", startDate.toISOString().split("T")[0]),
        supabase
          .from("billing_claims")
          .select("billed_amount, paid_amount")
          .eq("user_id", user?.id)
          .gte("service_date_start", priorStart.toISOString().split("T")[0])
          .lt("service_date_start", startDate.toISOString().split("T")[0]),
      ]);

      const priorExpenses = priorReceipts?.reduce((s, r) => s + (r.total_amount || 0), 0) || 0;
      const priorRevenue = priorClaims?.reduce((s, c) => s + (c.paid_amount || c.billed_amount || 0), 0) || 0;

      // Calculate totals
      const totalExpenses = receipts?.reduce((sum, r) => sum + (r.total_amount || 0), 0) || 0;
      
      // Group by category
      const expensesByCategory: Record<string, number> = {};
      receipts?.forEach((r) => {
        const categoryName = (r.expense_categories as any)?.name || "Uncategorized";
        expensesByCategory[categoryName] = (expensesByCategory[categoryName] || 0) + (r.total_amount || 0);
      });

      // Real revenue from claims, or estimate from expenses if no claims exist
      const revenue = totalRevenue > 0 ? totalRevenue : totalExpenses * 1.4;
      const netIncome = revenue - totalExpenses;

      // Real trend calculations
      const revenueChange = priorRevenue > 0
        ? ((revenue - priorRevenue) / priorRevenue) * 100
        : 0;
      const expenseChange = priorExpenses > 0
        ? ((totalExpenses - priorExpenses) / priorExpenses) * 100
        : 0;
      const profitMargin = revenue > 0 ? (netIncome / revenue) * 100 : 0;

      // Fetch cash flow context from agency_financials
      const { data: financials } = await supabase
        .from("agency_financials")
        .select("cash_reserves, monthly_operating_expenses")
        .eq("user_id", user?.id)
        .order("snapshot_date", { ascending: false })
        .limit(1);

      const latestFinancials = financials?.[0];

      setReportData({
        revenue,
        expenses: totalExpenses,
        netIncome,
        expensesByCategory,
        cashFlow: {
          operating: netIncome + (totalExpenses * 0.1), // add back depreciation estimate
          investing: -(totalExpenses * 0.05),
          financing: 0,
          netChange: latestFinancials
            ? (latestFinancials.cash_reserves || 0) - (latestFinancials.monthly_operating_expenses || 0) + netIncome
            : netIncome,
        },
        trends: {
          revenueChange: Number(revenueChange.toFixed(1)),
          expenseChange: Number(expenseChange.toFixed(1)),
          profitMargin,
        },
      });
    } catch (error) {
      console.error("Error fetching report data:", error);
      toast.error("Failed to load financial data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const speakReport = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    if (!reportData) return;

    const profitStatus = reportData.netIncome >= 0 ? "profit" : "loss";
    const guidance = `
      Financial summary for the selected period.
      Total revenue: ${formatCurrency(reportData.revenue)}.
      Total expenses: ${formatCurrency(reportData.expenses)}.
      Net ${profitStatus}: ${formatCurrency(Math.abs(reportData.netIncome))}.
      Your profit margin is ${reportData.trends.profitMargin.toFixed(1)} percent.
      ${reportData.trends.profitMargin < 15 
        ? "Warning: Your profit margin is below the recommended 15% for healthcare agencies. Consider reviewing your largest expense categories."
        : "Good news: Your profit margin is healthy. Keep monitoring your expenses to maintain profitability."
      }
    `;

    speakText(guidance);
    setIsSpeaking(true);
  };

  const exportReport = () => {
    if (!reportData) return;

    const csvContent = [
      "Financial Report",
      `Period: ${period}`,
      "",
      "PROFIT & LOSS",
      `Revenue,${reportData.revenue}`,
      `Expenses,${reportData.expenses}`,
      `Net Income,${reportData.netIncome}`,
      "",
      "EXPENSES BY CATEGORY",
      ...Object.entries(reportData.expensesByCategory).map(([cat, amt]) => `${cat},${amt}`),
      "",
      "CASH FLOW",
      `Operating Activities,${reportData.cashFlow.operating}`,
      `Investing Activities,${reportData.cashFlow.investing}`,
      `Financing Activities,${reportData.cashFlow.financing}`,
      `Net Change,${reportData.cashFlow.netChange}`,
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `financial-report-${period}-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported successfully");
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Financial Reports
            </CardTitle>
            <CardDescription>
              Profit & Loss, Cash Flow, and Expense Analysis
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-[140px]">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={speakReport}>
              {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            {canExport ? (
              <Button variant="outline" onClick={exportReport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            ) : (
              <Button variant="outline" disabled className="opacity-60">
                <Lock className="h-4 w-4 mr-2" />
                Export (Pro)
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary" className="space-y-4">
          <TabsList className="bg-transparent h-auto p-0 flex flex-wrap gap-2">
            <TabsTrigger 
              value="summary" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
            >
              <PieChart className="h-4 w-4 text-blue-500" />
              Summary
            </TabsTrigger>
            <TabsTrigger 
              value="pl"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
            >
              <TrendingUp className="h-4 w-4 text-green-500" />
              P&L
            </TabsTrigger>
            <TabsTrigger 
              value="cashflow"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
            >
              <DollarSign className="h-4 w-4 text-amber-500" />
              Cash Flow
            </TabsTrigger>
            <TabsTrigger 
              value="expenses"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
            >
              <BarChart3 className="h-4 w-4 text-red-500" />
              Expenses
            </TabsTrigger>
            <TabsTrigger 
              value="taxes"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
            >
              <Calculator className="h-4 w-4 text-purple-500" />
              Taxes
            </TabsTrigger>
            <TabsTrigger 
              value="advanced"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none bg-transparent border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-3 py-2 gap-2"
            >
              <GraduationCap className="h-4 w-4 text-teal-500" />
              Advanced
            </TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-4">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border rounded-lg p-4"
              >
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">Revenue</span>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(reportData?.revenue || 0)}</p>
                <Badge variant="secondary" className="mt-2">
                  +{reportData?.trends.revenueChange}%
                </Badge>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border rounded-lg p-4"
              >
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <TrendingDown className="h-4 w-4" />
                  <span className="text-sm">Expenses</span>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(reportData?.expenses || 0)}</p>
                <Badge variant="outline" className="mt-2">
                  +{reportData?.trends.expenseChange}%
                </Badge>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`bg-card border rounded-lg p-4 ${
                  (reportData?.netIncome || 0) >= 0 ? "border-traffic-green/30" : "border-traffic-red/30"
                }`}
              >
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-sm">Net Income</span>
                </div>
                <p className={`text-2xl font-bold ${
                  (reportData?.netIncome || 0) >= 0 ? "text-traffic-green" : "text-traffic-red"
                }`}>
                  {formatCurrency(reportData?.netIncome || 0)}
                </p>
                {(reportData?.netIncome || 0) >= 0 ? (
                  <CheckCircle2 className="h-4 w-4 text-traffic-green mt-2" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-traffic-red mt-2" />
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-card border rounded-lg p-4"
              >
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <PieChart className="h-4 w-4" />
                  <span className="text-sm">Margin</span>
                </div>
                <p className="text-2xl font-bold">{reportData?.trends.profitMargin.toFixed(1)}%</p>
                <Badge 
                  variant={(reportData?.trends.profitMargin || 0) >= 15 ? "default" : "destructive"}
                  className="mt-2"
                >
                  {(reportData?.trends.profitMargin || 0) >= 15 ? "Healthy" : "Low"}
                </Badge>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="pl" className="space-y-4">
            <div className="bg-muted rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Profit & Loss Statement</h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span>Total Revenue</span>
                  <span className="font-medium">{formatCurrency(reportData?.revenue || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Total Expenses</span>
                  <span className="font-medium text-traffic-red">({formatCurrency(reportData?.expenses || 0)})</span>
                </div>
                <div className="flex justify-between py-2 text-lg font-bold">
                  <span>Net Income</span>
                  <span className={(reportData?.netIncome || 0) >= 0 ? "text-traffic-green" : "text-traffic-red"}>
                    {formatCurrency(reportData?.netIncome || 0)}
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="cashflow" className="space-y-4">
            <div className="bg-muted rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Cash Flow Statement</h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span>Operating Activities</span>
                  <span className="font-medium">{formatCurrency(reportData?.cashFlow.operating || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Investing Activities</span>
                  <span className="font-medium">{formatCurrency(reportData?.cashFlow.investing || 0)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Financing Activities</span>
                  <span className="font-medium">{formatCurrency(reportData?.cashFlow.financing || 0)}</span>
                </div>
                <div className="flex justify-between py-2 text-lg font-bold">
                  <span>Net Change in Cash</span>
                  <span className={(reportData?.cashFlow.netChange || 0) >= 0 ? "text-traffic-green" : "text-traffic-red"}>
                    {formatCurrency(reportData?.cashFlow.netChange || 0)}
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <div className="bg-muted rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Expenses by Category
              </h3>
              <div className="space-y-3">
                {reportData?.expensesByCategory && Object.entries(reportData.expensesByCategory)
                  .sort(([, a], [, b]) => b - a)
                  .map(([category, amount]) => {
                    const percentage = ((amount / (reportData.expenses || 1)) * 100).toFixed(1);
                    return (
                      <div key={category} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{category}</span>
                          <span>{formatCurrency(amount)} ({percentage}%)</span>
                        </div>
                        <div className="h-2 bg-background rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="h-full bg-primary rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                {(!reportData?.expensesByCategory || Object.keys(reportData.expensesByCategory).length === 0) && (
                  <p className="text-muted-foreground text-center py-4">
                    No expenses recorded for this period
                  </p>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="taxes">
            <TaxEstimationPanel
              revenue={reportData?.revenue || 0}
              expenses={reportData?.expenses || 0}
              netIncome={reportData?.netIncome || 0}
              expensesByCategory={reportData?.expensesByCategory || {}}
              period={period}
            />
          </TabsContent>

          <TabsContent value="advanced">
            <AdvancedFinancialReports period={period} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
