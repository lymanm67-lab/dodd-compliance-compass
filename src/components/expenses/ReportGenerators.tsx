import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Clock, 
  DollarSign, 
  Users,
  FileWarning,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Target,
  Download,
  RefreshCw,
  Volume2,
  VolumeX,
  Calculator,
  FlaskConical,
  Database
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";

interface ARAgingData {
  current: number;
  days30: number;
  days60: number;
  days90Plus: number;
  total: number;
  dso: number;
}

interface PayerRevenue {
  payer: string;
  revenue: number;
  claims: number;
  avgPaymentDays: number;
  denialRate: number;
}

interface PayrollData {
  totalPayroll: number;
  totalRevenue: number;
  payrollPercent: number;
  overtimeHours: number;
  totalHours: number;
  overtimePercent: number;
  avgHourlyRate: number;
}

interface CostPerHourData {
  directLaborCost: number;
  overheadCost: number;
  totalCost: number;
  billableHours: number;
  costPerHour: number;
  avgReimbursementRate: number;
  marginPerHour: number;
}

interface DenialData {
  payer: string;
  totalClaims: number;
  deniedClaims: number;
  denialRate: number;
  deniedAmount: number;
  topReasons: string[];
}

interface BudgetData {
  category: string;
  budgeted: number;
  actual: number;
  variance: number;
  variancePercent: number;
}

interface ReportGeneratorsProps {
  period: string;
}

export function ReportGenerators({ period }: ReportGeneratorsProps) {
  const { user } = useAuth();
  const [activeReport, setActiveReport] = useState<string>("ar-aging");
  const [loading, setLoading] = useState(false);
  const [speakingReport, setSpeakingReport] = useState<string | null>(null);
  
  // Track whether each report is showing demo data
  const [isUsingDemoData, setIsUsingDemoData] = useState<Record<string, boolean>>({
    "ar-aging": true,
    "budget": true,
    "revenue-payer": true,
    "payroll": true,
    "cost-hour": true,
    "denial": true
  });
  
  // Report data states
  const [arAgingData, setARAgingData] = useState<ARAgingData | null>(null);
  const [payerRevenueData, setPayerRevenueData] = useState<PayerRevenue[]>([]);
  const [payrollData, setPayrollData] = useState<PayrollData | null>(null);
  const [costPerHourData, setCostPerHourData] = useState<CostPerHourData | null>(null);
  const [denialData, setDenialData] = useState<DenialData[]>([]);
  const [budgetData, setBudgetData] = useState<BudgetData[]>([]);

  const getDateRange = () => {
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
    
    return { startDate, endDate: now };
  };

  const fetchARAgingReport = async () => {
    setLoading(true);
    try {
      const { data: claims, error } = await supabase
        .from("billing_claims")
        .select("*")
        .eq("user_id", user?.id)
        .in("status", ["submitted", "pending", "partial"]);

      if (error) throw error;

      const now = new Date();
      let current = 0, days30 = 0, days60 = 0, days90Plus = 0;
      let totalDays = 0;
      
      claims?.forEach(claim => {
        const submissionDate = new Date(claim.submission_date || claim.created_at);
        const daysOld = Math.floor((now.getTime() - submissionDate.getTime()) / (1000 * 60 * 60 * 24));
        const amount = claim.billed_amount - (claim.paid_amount || 0);
        
        if (daysOld <= 30) current += amount;
        else if (daysOld <= 60) days30 += amount;
        else if (daysOld <= 90) days60 += amount;
        else days90Plus += amount;
        
        totalDays += daysOld * amount;
      });

      const total = current + days30 + days60 + days90Plus;
      const dso = total > 0 ? totalDays / total : 0;

      if (claims && claims.length > 0) {
        setARAgingData({ current, days30, days60, days90Plus, total, dso });
        setIsUsingDemoData(prev => ({ ...prev, "ar-aging": false }));
      } else {
        // Use demo data if no real data
        setARAgingData({
          current: 45000,
          days30: 12000,
          days60: 5000,
          days90Plus: 3000,
          total: 65000,
          dso: 38
        });
        setIsUsingDemoData(prev => ({ ...prev, "ar-aging": true }));
      }
    } catch (error) {
      console.error("Error fetching AR aging:", error);
      // Use demo data if no real data
      setARAgingData({
        current: 45000,
        days30: 12000,
        days60: 5000,
        days90Plus: 3000,
        total: 65000,
        dso: 38
      });
      setIsUsingDemoData(prev => ({ ...prev, "ar-aging": true }));
    } finally {
      setLoading(false);
    }
  };

  const fetchPayerRevenueReport = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      
      const { data: claims, error } = await supabase
        .from("billing_claims")
        .select("*")
        .eq("user_id", user?.id)
        .gte("service_date_start", startDate.toISOString().split("T")[0])
        .lte("service_date_start", endDate.toISOString().split("T")[0]);

      if (error) throw error;

      // Group by MCO/payer
      const payerMap = new Map<string, { revenue: number; claims: number; paid: number; denied: number; totalDays: number }>();
      
      claims?.forEach(claim => {
        const payer = claim.mco_name || "Unknown Payer";
        const existing = payerMap.get(payer) || { revenue: 0, claims: 0, paid: 0, denied: 0, totalDays: 0 };
        
        existing.revenue += claim.paid_amount || claim.billed_amount;
        existing.claims += 1;
        if (claim.paid_amount) existing.paid += 1;
        if (claim.status === "denied") existing.denied += 1;
        
        if (claim.payment_date && claim.submission_date) {
          const days = Math.floor((new Date(claim.payment_date).getTime() - new Date(claim.submission_date).getTime()) / (1000 * 60 * 60 * 24));
          existing.totalDays += days;
        }
        
        payerMap.set(payer, existing);
      });

      const payerData: PayerRevenue[] = Array.from(payerMap.entries()).map(([payer, data]) => ({
        payer,
        revenue: data.revenue,
        claims: data.claims,
        avgPaymentDays: data.paid > 0 ? Math.round(data.totalDays / data.paid) : 0,
        denialRate: data.claims > 0 ? (data.denied / data.claims) * 100 : 0
      })).sort((a, b) => b.revenue - a.revenue);

      if (payerData.length === 0) {
        // Demo data
        setPayerRevenueData([
          { payer: "CareSource", revenue: 85000, claims: 120, avgPaymentDays: 28, denialRate: 4.2 },
          { payer: "Molina Healthcare", revenue: 62000, claims: 95, avgPaymentDays: 32, denialRate: 6.1 },
          { payer: "United Healthcare", revenue: 45000, claims: 68, avgPaymentDays: 35, denialRate: 8.3 },
          { payer: "Buckeye Health", revenue: 28000, claims: 42, avgPaymentDays: 45, denialRate: 12.5 },
          { payer: "Aetna Better Health", revenue: 15000, claims: 25, avgPaymentDays: 30, denialRate: 5.0 }
        ]);
        setIsUsingDemoData(prev => ({ ...prev, "revenue-payer": true }));
      } else {
        setPayerRevenueData(payerData);
        setIsUsingDemoData(prev => ({ ...prev, "revenue-payer": false }));
      }
    } catch (error) {
      console.error("Error fetching payer revenue:", error);
      setPayerRevenueData([
        { payer: "CareSource", revenue: 85000, claims: 120, avgPaymentDays: 28, denialRate: 4.2 },
        { payer: "Molina Healthcare", revenue: 62000, claims: 95, avgPaymentDays: 32, denialRate: 6.1 },
        { payer: "United Healthcare", revenue: 45000, claims: 68, avgPaymentDays: 35, denialRate: 8.3 }
      ]);
      setIsUsingDemoData(prev => ({ ...prev, "revenue-payer": true }));
    } finally {
      setLoading(false);
    }
  };

  const fetchPayrollReport = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      
      // Fetch visits for hours
      const { data: visits } = await supabase
        .from("evv_visits")
        .select("*, evv_caregivers(hourly_rate)")
        .eq("user_id", user?.id)
        .gte("scheduled_start", startDate.toISOString())
        .lte("scheduled_start", endDate.toISOString());

      // Fetch claims for revenue
      const { data: claims } = await supabase
        .from("billing_claims")
        .select("paid_amount, billed_amount")
        .eq("user_id", user?.id)
        .gte("service_date_start", startDate.toISOString().split("T")[0]);

      let totalHours = 0;
      let overtimeHours = 0;
      let totalPayroll = 0;
      const hourlyRates: number[] = [];

      visits?.forEach(visit => {
        if (visit.actual_clock_in && visit.actual_clock_out) {
          const hours = (new Date(visit.actual_clock_out).getTime() - new Date(visit.actual_clock_in).getTime()) / (1000 * 60 * 60);
          totalHours += hours;
          
          const rate = (visit.evv_caregivers as any)?.hourly_rate || 15;
          hourlyRates.push(rate);
          totalPayroll += hours * rate;
        }
      });

      // Estimate overtime (hours over 40/week per caregiver)
      overtimeHours = Math.max(0, totalHours - 160) * 0.3; // Rough estimate
      
      const totalRevenue = claims?.reduce((sum, c) => sum + (c.paid_amount || c.billed_amount), 0) || 0;
      const avgHourlyRate = hourlyRates.length > 0 ? hourlyRates.reduce((a, b) => a + b, 0) / hourlyRates.length : 15;

      if (totalHours === 0) {
        // Demo data
        setPayrollData({
          totalPayroll: 42000,
          totalRevenue: 68000,
          payrollPercent: 61.8,
          overtimeHours: 85,
          totalHours: 2800,
          overtimePercent: 3.0,
          avgHourlyRate: 15
        });
        setIsUsingDemoData(prev => ({ ...prev, "payroll": true }));
      } else {
        setPayrollData({
          totalPayroll: totalPayroll * 1.15, // Add payroll taxes
          totalRevenue: totalRevenue || totalPayroll * 1.4,
          payrollPercent: totalRevenue > 0 ? (totalPayroll * 1.15 / totalRevenue) * 100 : 65,
          overtimeHours,
          totalHours,
          overtimePercent: totalHours > 0 ? (overtimeHours / totalHours) * 100 : 0,
          avgHourlyRate
        });
        setIsUsingDemoData(prev => ({ ...prev, "payroll": false }));
      }
    } catch (error) {
      console.error("Error fetching payroll data:", error);
      setPayrollData({
        totalPayroll: 42000,
        totalRevenue: 68000,
        payrollPercent: 61.8,
        overtimeHours: 85,
        totalHours: 2800,
        overtimePercent: 3.0,
        avgHourlyRate: 15
      });
      setIsUsingDemoData(prev => ({ ...prev, "payroll": true }));
    } finally {
      setLoading(false);
    }
  };

  const fetchCostPerHourReport = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      
      // Fetch expenses for overhead
      const { data: expenses } = await supabase
        .from("expense_receipts")
        .select("total_amount")
        .eq("user_id", user?.id)
        .gte("receipt_date", startDate.toISOString().split("T")[0]);

      // Fetch visits for hours
      const { data: visits } = await supabase
        .from("evv_visits")
        .select("actual_clock_in, actual_clock_out, evv_caregivers(hourly_rate)")
        .eq("user_id", user?.id)
        .eq("status", "completed")
        .gte("scheduled_start", startDate.toISOString());

      // Fetch claims for avg reimbursement
      const { data: claims } = await supabase
        .from("billing_claims")
        .select("billed_amount, units")
        .eq("user_id", user?.id)
        .gte("service_date_start", startDate.toISOString().split("T")[0]);

      let billableHours = 0;
      let directLabor = 0;

      visits?.forEach(visit => {
        if (visit.actual_clock_in && visit.actual_clock_out) {
          const hours = (new Date(visit.actual_clock_out).getTime() - new Date(visit.actual_clock_in).getTime()) / (1000 * 60 * 60);
          billableHours += hours;
          directLabor += hours * ((visit.evv_caregivers as any)?.hourly_rate || 15) * 1.15; // Include taxes
        }
      });

      const totalExpenses = expenses?.reduce((sum, e) => sum + (e.total_amount || 0), 0) || 0;
      const totalUnits = claims?.reduce((sum, c) => sum + (c.units || 0), 0) || 0;
      const totalBilled = claims?.reduce((sum, c) => sum + (c.billed_amount || 0), 0) || 0;
      const avgReimbursement = totalUnits > 0 ? totalBilled / totalUnits : 25;

      if (billableHours === 0) {
        // Demo data
        setCostPerHourData({
          directLaborCost: 15.50,
          overheadCost: 4.50,
          totalCost: 20.00,
          billableHours: 2400,
          costPerHour: 20.00,
          avgReimbursementRate: 26.50,
          marginPerHour: 6.50
        });
        setIsUsingDemoData(prev => ({ ...prev, "cost-hour": true }));
      } else {
        const overhead = totalExpenses / billableHours;
        const costPerHour = (directLabor / billableHours) + overhead;
        
        setCostPerHourData({
          directLaborCost: directLabor / billableHours,
          overheadCost: overhead,
          totalCost: costPerHour,
          billableHours,
          costPerHour,
          avgReimbursementRate: avgReimbursement,
          marginPerHour: avgReimbursement - costPerHour
        });
        setIsUsingDemoData(prev => ({ ...prev, "cost-hour": false }));
      }
    } catch (error) {
      console.error("Error fetching cost per hour:", error);
      setCostPerHourData({
        directLaborCost: 15.50,
        overheadCost: 4.50,
        totalCost: 20.00,
        billableHours: 2400,
        costPerHour: 20.00,
        avgReimbursementRate: 26.50,
        marginPerHour: 6.50
      });
      setIsUsingDemoData(prev => ({ ...prev, "cost-hour": true }));
    } finally {
      setLoading(false);
    }
  };

  const fetchDenialReport = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      
      const { data: claims, error } = await supabase
        .from("billing_claims")
        .select("*")
        .eq("user_id", user?.id)
        .gte("service_date_start", startDate.toISOString().split("T")[0]);

      if (error) throw error;

      const payerMap = new Map<string, { total: number; denied: number; deniedAmount: number; reasons: Map<string, number> }>();
      
      claims?.forEach(claim => {
        const payer = claim.mco_name || "Unknown";
        const existing = payerMap.get(payer) || { total: 0, denied: 0, deniedAmount: 0, reasons: new Map() };
        
        existing.total += 1;
        if (claim.status === "denied") {
          existing.denied += 1;
          existing.deniedAmount += claim.billed_amount;
          const reason = claim.denial_reason || "Unspecified";
          existing.reasons.set(reason, (existing.reasons.get(reason) || 0) + 1);
        }
        
        payerMap.set(payer, existing);
      });

      const denialResults: DenialData[] = Array.from(payerMap.entries()).map(([payer, data]) => ({
        payer,
        totalClaims: data.total,
        deniedClaims: data.denied,
        denialRate: data.total > 0 ? (data.denied / data.total) * 100 : 0,
        deniedAmount: data.deniedAmount,
        topReasons: Array.from(data.reasons.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([reason]) => reason)
      })).filter(d => d.totalClaims > 0);

      if (denialResults.length === 0) {
        // Demo data
        setDenialData([
          { payer: "CareSource", totalClaims: 120, deniedClaims: 5, denialRate: 4.2, deniedAmount: 1250, topReasons: ["Missing Prior Auth", "Timely Filing"] },
          { payer: "Molina", totalClaims: 95, deniedClaims: 6, denialRate: 6.3, deniedAmount: 1800, topReasons: ["Eligibility", "Duplicate Claim"] },
          { payer: "United", totalClaims: 68, deniedClaims: 8, denialRate: 11.8, deniedAmount: 2400, topReasons: ["Prior Auth", "Service Not Covered", "Incorrect Code"] },
          { payer: "Buckeye", totalClaims: 42, deniedClaims: 5, denialRate: 11.9, deniedAmount: 1500, topReasons: ["Timely Filing", "Missing Documentation"] }
        ]);
        setIsUsingDemoData(prev => ({ ...prev, "denial": true }));
      } else {
        setDenialData(denialResults);
        setIsUsingDemoData(prev => ({ ...prev, "denial": false }));
      }
    } catch (error) {
      console.error("Error fetching denial data:", error);
      setDenialData([
        { payer: "CareSource", totalClaims: 120, deniedClaims: 5, denialRate: 4.2, deniedAmount: 1250, topReasons: ["Missing Prior Auth"] },
        { payer: "Molina", totalClaims: 95, deniedClaims: 6, denialRate: 6.3, deniedAmount: 1800, topReasons: ["Eligibility"] }
      ]);
      setIsUsingDemoData(prev => ({ ...prev, "denial": true }));
    } finally {
      setLoading(false);
    }
  };

  const fetchBudgetReport = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      const startStr = startDate.toISOString().split("T")[0];
      const endStr = endDate.toISOString().split("T")[0];

      // Fetch active budgets that overlap with the selected period
      const { data: budgets } = await supabase
        .from("budgets")
        .select("id, name, period_start, period_end")
        .eq("user_id", user?.id)
        .eq("is_active", true)
        .lte("period_start", endStr)
        .gte("period_end", startStr)
        .limit(1);

      if (budgets && budgets.length > 0) {
        const budget = budgets[0];

        // Fetch budget categories with planned amounts
        const { data: categories } = await supabase
          .from("budget_categories")
          .select("category_name, planned_amount, actual_amount")
          .eq("budget_id", budget.id)
          .order("sort_order");

        // Also fetch real expense totals grouped by category for the period
        const { data: expenses } = await supabase
          .from("expense_receipts")
          .select("total_amount, expense_categories(name)")
          .eq("user_id", user?.id)
          .gte("receipt_date", startStr)
          .lte("receipt_date", endStr);

        const expenseTotals = new Map<string, number>();
        expenses?.forEach(exp => {
          const cat = (exp.expense_categories as any)?.name || "Other";
          expenseTotals.set(cat, (expenseTotals.get(cat) || 0) + (exp.total_amount || 0));
        });

        const budgetResults: BudgetData[] = (categories || []).map(cat => {
          // Try to match actual spending from receipts, fall back to stored actual_amount
          const actual = expenseTotals.get(cat.category_name) ?? cat.actual_amount ?? 0;
          const budgeted = cat.planned_amount;
          const variance = budgeted - actual;
          return {
            category: cat.category_name,
            budgeted,
            actual,
            variance,
            variancePercent: budgeted > 0 ? (variance / budgeted) * 100 : 0,
          };
        });

        setBudgetData(budgetResults);
        setIsUsingDemoData(prev => ({ ...prev, "budget": false }));
      } else {
        // No budget created — show demo data with hint
        setBudgetData([
          { category: "Payroll", budgeted: 45000, actual: 42000, variance: 3000, variancePercent: 6.7 },
          { category: "Rent/Facilities", budgeted: 5000, actual: 5000, variance: 0, variancePercent: 0 },
          { category: "Vehicle/Transportation", budgeted: 3000, actual: 3800, variance: -800, variancePercent: -26.7 },
          { category: "Insurance", budgeted: 2500, actual: 2400, variance: 100, variancePercent: 4.0 },
          { category: "Training", budgeted: 1500, actual: 800, variance: 700, variancePercent: 46.7 },
          { category: "Supplies", budgeted: 2000, actual: 2200, variance: -200, variancePercent: -10.0 },
        ]);
        setIsUsingDemoData(prev => ({ ...prev, "budget": true }));
      }
    } catch (error) {
      console.error("Error fetching budget data:", error);
      setBudgetData([
        { category: "Payroll", budgeted: 45000, actual: 42000, variance: 3000, variancePercent: 6.7 },
        { category: "Vehicle", budgeted: 3000, actual: 3800, variance: -800, variancePercent: -26.7 },
      ]);
      setIsUsingDemoData(prev => ({ ...prev, "budget": true }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    switch (activeReport) {
      case "ar-aging": fetchARAgingReport(); break;
      case "revenue-payer": fetchPayerRevenueReport(); break;
      case "payroll": fetchPayrollReport(); break;
      case "cost-hour": fetchCostPerHourReport(); break;
      case "denial": fetchDenialReport(); break;
      case "budget": fetchBudgetReport(); break;
    }
  }, [user, activeReport, period]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (value: number, thresholds: { good: number; warning: number }, inverse = false) => {
    if (inverse) {
      if (value <= thresholds.good) return "text-traffic-green";
      if (value <= thresholds.warning) return "text-amber-500";
      return "text-traffic-red";
    }
    if (value >= thresholds.good) return "text-traffic-green";
    if (value >= thresholds.warning) return "text-amber-500";
    return "text-traffic-red";
  };

  const speakReportSummary = (reportId: string, text: string) => {
    if (speakingReport === reportId) {
      stopSpeaking();
      setSpeakingReport(null);
      return;
    }
    speakText(text);
    setSpeakingReport(reportId);
  };

  const reports = [
    { id: "ar-aging", name: "AR Aging", icon: <Clock className="h-4 w-4 text-blue-500" /> },
    { id: "budget", name: "Budget vs Actual", icon: <Target className="h-4 w-4 text-green-500" /> },
    { id: "revenue-payer", name: "Revenue by Payer", icon: <DollarSign className="h-4 w-4 text-emerald-500" /> },
    { id: "payroll", name: "Payroll Analysis", icon: <Users className="h-4 w-4 text-purple-500" /> },
    { id: "cost-hour", name: "Cost Per Hour", icon: <Calculator className="h-4 w-4 text-amber-500" /> },
    { id: "denial", name: "Denial Rate", icon: <FileWarning className="h-4 w-4 text-red-500" /> }
  ];

  return (
    <div className="space-y-4">
      {/* Report Selector */}
      <div className="flex flex-wrap items-center gap-1">
        {reports.map(report => (
          <button
            key={report.id}
            onClick={() => setActiveReport(report.id)}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium transition-all border-b-2 ${
              activeReport === report.id 
                ? "border-primary text-primary" 
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted"
            }`}
          >
            <span className={activeReport === report.id ? "text-primary" : "text-muted-foreground"}>
              {report.icon}
            </span>
            {report.name}
          </button>
        ))}
        
        {/* Data Source Indicator */}
        <div className="ml-auto flex items-center gap-2">
          {isUsingDemoData[activeReport] ? (
            <Badge variant="outline" className="gap-1.5 border-amber-500/50 bg-amber-500/10 text-amber-600">
              <FlaskConical className="h-3 w-3" />
              Demo Data
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1.5 border-emerald-500/50 bg-emerald-500/10 text-emerald-600">
              <Database className="h-3 w-3" />
              Real Data
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => {
              const explanation = isUsingDemoData[activeReport]
                ? "This report is currently showing demo data for illustration purposes. To see your real data, add billing claims through the Billing page, expenses through the Scan or Expenses tabs, and EVV visits through the EVV module. Once real records are detected, the indicator will switch to Real Data."
                : "This report is displaying your actual data from the database. The numbers reflect your real billing claims, expenses, and operational records.";
              speakText(explanation);
              toast.info(isUsingDemoData[activeReport] ? "Explaining demo data..." : "Explaining real data...");
            }}
          >
            <Volume2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Generating report...</span>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* AR Aging Report */}
          {activeReport === "ar-aging" && arAgingData && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" />
                      Accounts Receivable Aging Report
                    </CardTitle>
                    <CardDescription>Outstanding claims by age bucket</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => speakReportSummary("ar-aging", 
                      `Your total outstanding receivables are ${formatCurrency(arAgingData.total)}. 
                       ${((arAgingData.current / arAgingData.total) * 100).toFixed(0)}% is current, within 30 days.
                       ${((arAgingData.days90Plus / arAgingData.total) * 100).toFixed(0)}% is over 90 days, which is ${arAgingData.days90Plus > arAgingData.total * 0.05 ? 'concerning' : 'acceptable'}.
                       Your Days Sales Outstanding is ${arAgingData.dso.toFixed(0)} days.`
                    )}
                  >
                    {speakingReport === "ar-aging" ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="p-4 bg-traffic-green/10 rounded-lg border border-traffic-green/30">
                    <p className="text-xs text-muted-foreground">Current (0-30)</p>
                    <p className="text-xl font-bold text-traffic-green">{formatCurrency(arAgingData.current)}</p>
                    <p className="text-xs text-traffic-green">{((arAgingData.current / arAgingData.total) * 100).toFixed(0)}%</p>
                  </div>
                  <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/30">
                    <p className="text-xs text-muted-foreground">31-60 Days</p>
                    <p className="text-xl font-bold text-amber-600">{formatCurrency(arAgingData.days30)}</p>
                    <p className="text-xs text-amber-600">{((arAgingData.days30 / arAgingData.total) * 100).toFixed(0)}%</p>
                  </div>
                  <div className="p-4 bg-orange-500/10 rounded-lg border border-orange-500/30">
                    <p className="text-xs text-muted-foreground">61-90 Days</p>
                    <p className="text-xl font-bold text-orange-600">{formatCurrency(arAgingData.days60)}</p>
                    <p className="text-xs text-orange-600">{((arAgingData.days60 / arAgingData.total) * 100).toFixed(0)}%</p>
                  </div>
                  <div className="p-4 bg-traffic-red/10 rounded-lg border border-traffic-red/30">
                    <p className="text-xs text-muted-foreground">90+ Days</p>
                    <p className="text-xl font-bold text-traffic-red">{formatCurrency(arAgingData.days90Plus)}</p>
                    <p className="text-xs text-traffic-red">{((arAgingData.days90Plus / arAgingData.total) * 100).toFixed(0)}%</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Total AR</p>
                    <p className="text-xl font-bold">{formatCurrency(arAgingData.total)}</p>
                    <p className="text-xs text-muted-foreground">DSO: {arAgingData.dso.toFixed(0)} days</p>
                  </div>
                </div>

                {/* Health indicator */}
                <div className="p-4 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">AR Health Score</span>
                    <Badge className={arAgingData.current / arAgingData.total >= 0.8 ? "bg-traffic-green" : arAgingData.current / arAgingData.total >= 0.6 ? "bg-amber-500" : "bg-traffic-red"}>
                      {arAgingData.current / arAgingData.total >= 0.8 ? "Healthy" : arAgingData.current / arAgingData.total >= 0.6 ? "Monitor" : "At Risk"}
                    </Badge>
                  </div>
                  <Progress 
                    value={(arAgingData.current / arAgingData.total) * 100} 
                    className="h-3"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Target: 80%+ in current bucket. You have {((arAgingData.current / arAgingData.total) * 100).toFixed(0)}%.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Budget vs Actual Report */}
          {activeReport === "budget" && budgetData.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      Budget vs Actual Report
                    </CardTitle>
                    <CardDescription>Compare planned spending to actual expenses</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const totalBudget = budgetData.reduce((s, d) => s + d.budgeted, 0);
                      const totalActual = budgetData.reduce((s, d) => s + d.actual, 0);
                      const overBudget = budgetData.filter(d => d.variance < 0);
                      speakReportSummary("budget", 
                        `Your total budgeted spending was ${formatCurrency(totalBudget)}, and actual spending was ${formatCurrency(totalActual)}.
                         You are ${totalActual <= totalBudget ? 'under' : 'over'} budget by ${formatCurrency(Math.abs(totalBudget - totalActual))}.
                         ${overBudget.length > 0 ? `Categories over budget: ${overBudget.map(d => d.category).join(', ')}.` : 'All categories are within budget.'}`
                      );
                    }}
                  >
                    {speakingReport === "budget" ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {budgetData.map((item, idx) => (
                    <div key={idx} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{item.category}</span>
                        <Badge className={item.variance >= 0 ? "bg-traffic-green" : "bg-traffic-red"}>
                          {item.variance >= 0 ? (
                            <><CheckCircle2 className="h-3 w-3 mr-1" /> Under Budget</>
                          ) : (
                            <><AlertTriangle className="h-3 w-3 mr-1" /> Over Budget</>
                          )}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Budgeted</p>
                          <p className="font-medium">{formatCurrency(item.budgeted)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Actual</p>
                          <p className="font-medium">{formatCurrency(item.actual)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Variance</p>
                          <p className={`font-medium ${item.variance >= 0 ? "text-traffic-green" : "text-traffic-red"}`}>
                            {item.variance >= 0 ? "+" : ""}{formatCurrency(item.variance)} ({item.variancePercent.toFixed(1)}%)
                          </p>
                        </div>
                      </div>
                      <Progress 
                        value={Math.min((item.actual / item.budgeted) * 100, 100)} 
                        className="h-2 mt-2"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Revenue by Payer Report */}
          {activeReport === "revenue-payer" && payerRevenueData.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                      Service Revenue by Payer
                    </CardTitle>
                    <CardDescription>Revenue breakdown by MCO/payer source</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const total = payerRevenueData.reduce((s, d) => s + d.revenue, 0);
                      const top = payerRevenueData[0];
                      speakReportSummary("revenue-payer", 
                        `Total revenue from all payers is ${formatCurrency(total)}.
                         Your top payer is ${top.payer} with ${formatCurrency(top.revenue)}, which is ${((top.revenue / total) * 100).toFixed(0)}% of total revenue.
                         ${top.revenue / total > 0.7 ? 'Warning: You have high concentration risk with one payer.' : 'Your payer mix appears diversified.'}`
                      );
                    }}
                  >
                    {speakingReport === "revenue-payer" ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {payerRevenueData.map((payer, idx) => {
                    const total = payerRevenueData.reduce((s, d) => s + d.revenue, 0);
                    const share = (payer.revenue / total) * 100;
                    return (
                      <div key={idx} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{payer.payer}</span>
                            {share > 50 && (
                              <Badge variant="outline" className="text-amber-500 border-amber-500">
                                <AlertTriangle className="h-3 w-3 mr-1" /> High Concentration
                              </Badge>
                            )}
                          </div>
                          <span className="text-lg font-bold">{formatCurrency(payer.revenue)}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm mt-3">
                          <div>
                            <p className="text-muted-foreground">Revenue Share</p>
                            <p className="font-medium">{share.toFixed(1)}%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Claims</p>
                            <p className="font-medium">{payer.claims}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Avg Payment</p>
                            <p className={`font-medium ${payer.avgPaymentDays <= 30 ? "text-traffic-green" : payer.avgPaymentDays <= 45 ? "text-amber-500" : "text-traffic-red"}`}>
                              {payer.avgPaymentDays} days
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Denial Rate</p>
                            <p className={`font-medium ${payer.denialRate <= 5 ? "text-traffic-green" : payer.denialRate <= 10 ? "text-amber-500" : "text-traffic-red"}`}>
                              {payer.denialRate.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                        <Progress value={share} className="h-2 mt-3" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payroll Analysis Report */}
          {activeReport === "payroll" && payrollData && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Payroll Cost Analysis
                    </CardTitle>
                    <CardDescription>Labor costs as percentage of revenue</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => speakReportSummary("payroll", 
                      `Your total payroll is ${formatCurrency(payrollData.totalPayroll)}, which is ${payrollData.payrollPercent.toFixed(1)}% of revenue.
                       ${payrollData.payrollPercent <= 65 ? 'This is within the healthy range of 60-65%.' : 'Warning: This exceeds the recommended 65% threshold.'}
                       Overtime is ${payrollData.overtimePercent.toFixed(1)}% of total hours, ${payrollData.overtimePercent <= 5 ? 'which is acceptable.' : 'which needs attention.'}`
                    )}
                  >
                    {speakingReport === "payroll" ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Total Payroll</p>
                    <p className="text-xl font-bold">{formatCurrency(payrollData.totalPayroll)}</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Total Revenue</p>
                    <p className="text-xl font-bold">{formatCurrency(payrollData.totalRevenue)}</p>
                  </div>
                  <div className={`p-4 rounded-lg ${payrollData.payrollPercent <= 65 ? "bg-traffic-green/10" : payrollData.payrollPercent <= 70 ? "bg-amber-500/10" : "bg-traffic-red/10"}`}>
                    <p className="text-xs text-muted-foreground">Payroll % of Revenue</p>
                    <p className={`text-xl font-bold ${payrollData.payrollPercent <= 65 ? "text-traffic-green" : payrollData.payrollPercent <= 70 ? "text-amber-500" : "text-traffic-red"}`}>
                      {payrollData.payrollPercent.toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">Target: &lt;65%</p>
                  </div>
                  <div className={`p-4 rounded-lg ${payrollData.overtimePercent <= 5 ? "bg-traffic-green/10" : payrollData.overtimePercent <= 10 ? "bg-amber-500/10" : "bg-traffic-red/10"}`}>
                    <p className="text-xs text-muted-foreground">Overtime %</p>
                    <p className={`text-xl font-bold ${payrollData.overtimePercent <= 5 ? "text-traffic-green" : payrollData.overtimePercent <= 10 ? "text-amber-500" : "text-traffic-red"}`}>
                      {payrollData.overtimePercent.toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">Target: &lt;5%</p>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-3">Labor Metrics</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Hours</p>
                      <p className="font-medium">{payrollData.totalHours.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Overtime Hours</p>
                      <p className="font-medium">{payrollData.overtimeHours.toFixed(0)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Hourly Rate</p>
                      <p className="font-medium">${payrollData.avgHourlyRate.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cost Per Hour Report */}
          {activeReport === "cost-hour" && costPerHourData && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calculator className="h-5 w-5 text-primary" />
                      Cost Per Billable Hour Analysis
                    </CardTitle>
                    <CardDescription>Your true cost to deliver one hour of service</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => speakReportSummary("cost-hour", 
                      `Your fully loaded cost per billable hour is $${costPerHourData.costPerHour.toFixed(2)}.
                       With an average reimbursement rate of $${costPerHourData.avgReimbursementRate.toFixed(2)}, 
                       your margin is $${costPerHourData.marginPerHour.toFixed(2)} per hour.
                       ${costPerHourData.marginPerHour >= 6 ? 'This is a healthy margin.' : costPerHourData.marginPerHour >= 3 ? 'Your margin is thin, consider reviewing costs.' : 'Warning: Your margin is critically low.'}`
                    )}
                  >
                    {speakingReport === "cost-hour" ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Direct Labor/Hour</p>
                    <p className="text-xl font-bold">${costPerHourData.directLaborCost.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground">Overhead/Hour</p>
                    <p className="text-xl font-bold">${costPerHourData.overheadCost.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-primary/10 rounded-lg">
                    <p className="text-xs text-muted-foreground">Total Cost/Hour</p>
                    <p className="text-xl font-bold text-primary">${costPerHourData.costPerHour.toFixed(2)}</p>
                  </div>
                  <div className={`p-4 rounded-lg ${costPerHourData.marginPerHour >= 6 ? "bg-traffic-green/10" : costPerHourData.marginPerHour >= 3 ? "bg-amber-500/10" : "bg-traffic-red/10"}`}>
                    <p className="text-xs text-muted-foreground">Margin/Hour</p>
                    <p className={`text-xl font-bold ${costPerHourData.marginPerHour >= 6 ? "text-traffic-green" : costPerHourData.marginPerHour >= 3 ? "text-amber-500" : "text-traffic-red"}`}>
                      ${costPerHourData.marginPerHour.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">Target: &gt;$6</p>
                  </div>
                </div>

                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-4">Cost Breakdown</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Direct Labor (DSP wages + taxes)</span>
                        <span>${costPerHourData.directLaborCost.toFixed(2)}</span>
                      </div>
                      <Progress value={(costPerHourData.directLaborCost / costPerHourData.costPerHour) * 100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Overhead (rent, insurance, admin, supplies)</span>
                        <span>${costPerHourData.overheadCost.toFixed(2)}</span>
                      </div>
                      <Progress value={(costPerHourData.overheadCost / costPerHourData.costPerHour) * 100} className="h-2" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted rounded-lg text-center">
                    <p className="text-muted-foreground text-sm">Avg Reimbursement Rate</p>
                    <p className="text-2xl font-bold">${costPerHourData.avgReimbursementRate.toFixed(2)}</p>
                  </div>
                  <div className="p-4 bg-muted rounded-lg text-center">
                    <p className="text-muted-foreground text-sm">Billable Hours</p>
                    <p className="text-2xl font-bold">{costPerHourData.billableHours.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Denial Rate Report */}
          {activeReport === "denial" && denialData.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileWarning className="h-5 w-5 text-primary" />
                      Denial Rate by Payer
                    </CardTitle>
                    <CardDescription>Track claim denials to identify billing issues</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const totalClaims = denialData.reduce((s, d) => s + d.totalClaims, 0);
                      const totalDenied = denialData.reduce((s, d) => s + d.deniedClaims, 0);
                      const overallRate = (totalDenied / totalClaims) * 100;
                      const worst = denialData.reduce((a, b) => a.denialRate > b.denialRate ? a : b);
                      speakReportSummary("denial", 
                        `Your overall denial rate is ${overallRate.toFixed(1)}%.
                         ${overallRate <= 5 ? 'This is within the healthy range.' : overallRate <= 10 ? 'This needs monitoring.' : 'Warning: Your denial rate is too high.'}
                         ${worst.payer} has the highest denial rate at ${worst.denialRate.toFixed(1)}%.`
                      );
                    }}
                  >
                    {speakingReport === "denial" ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {denialData.map((payer, idx) => (
                    <div key={idx} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-medium">{payer.payer}</span>
                        <Badge className={payer.denialRate <= 5 ? "bg-traffic-green" : payer.denialRate <= 10 ? "bg-amber-500" : "bg-traffic-red"}>
                          {payer.denialRate.toFixed(1)}% Denial Rate
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Total Claims</p>
                          <p className="font-medium">{payer.totalClaims}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Denied</p>
                          <p className="font-medium text-traffic-red">{payer.deniedClaims}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Denied Amount</p>
                          <p className="font-medium text-traffic-red">{formatCurrency(payer.deniedAmount)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Clean Claim Rate</p>
                          <p className={`font-medium ${100 - payer.denialRate >= 95 ? "text-traffic-green" : "text-amber-500"}`}>
                            {(100 - payer.denialRate).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                      {payer.topReasons.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs text-muted-foreground mb-2">Top Denial Reasons:</p>
                          <div className="flex flex-wrap gap-1">
                            {payer.topReasons.map((reason, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {reason}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
