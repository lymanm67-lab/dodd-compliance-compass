import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  Calculator,
  PiggyBank,
  CheckCircle2,
  Info,
  ChevronDown,
  Volume2,
  VolumeX,
  BarChart3,
  Wallet,
  CreditCard,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Play,
  Trash2,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";
import { getDemoMetricsForProvider } from "@/data/providerSpecificDemoData";

const TTS_SCRIPT = `Financial Stewardship for established agencies focuses on maintaining healthy cash flow and maximizing your margin.

Key metrics to track monthly: Days of cash on hand, accounts receivable aging, denial rate percentage, and net margin per service.

A healthy agency maintains at least 45 days of cash reserve. If you drop below 30 days, it's time to take action: accelerate collections, review billing processes, and reduce discretionary spending.

Monitor your claim denial rate closely. Industry average is 5 to 10 percent, but high-performing agencies stay under 3 percent. Every denied claim delays revenue and costs time to rework.

Understanding your unit economics is crucial. Know your fully-loaded cost per service hour including wages, overhead, and administrative time, then compare to your reimbursement rate. Target a net margin of 15 to 25 percent per billable hour.`;

const CALCULATOR_TTS_SCRIPT = `Welcome to the Cash Flow Calculator. This tool helps you model different financial scenarios and understand when to take action.

How to use this calculator: Start by entering your current cash balance. This is the money available in your operating accounts right now. Next, enter your monthly expenses including payroll, rent, utilities, insurance, and all recurring costs. Then enter your accounts receivable, which is the total amount owed to you by MCOs and county boards. Finally, input your monthly revenue and use the slider to set your current denial rate.

Understanding the metrics: Days of Cash shows how long you can operate without new revenue. Green means you're healthy at 45 plus days. Yellow means caution at 30 to 45 days. Red means critical below 30 days, and you need immediate action.

AR Days shows your average collection time. Compare this to MCO payment terms. If AR Days exceeds 60, you may have billing issues to address.

Net Margin shows your profitability per dollar of revenue. Target 15 to 25 percent. Below 15 percent means you should review your cost structure.

The Action Triggers tab shows specific steps to take when metrics fall into warning zones. Use this as your playbook for financial emergencies.

Pro tip: Run scenarios monthly. What if revenue drops 20 percent? What if you add two new staff? Model these changes before they happen to stay prepared.`;

interface CashFlowMetrics {
  currentCash: number;
  monthlyExpenses: number;
  accountsReceivable: number;
  monthlyRevenue: number;
  denialRate: number;
}

// Default empty state
const DEFAULT_METRICS: CashFlowMetrics = {
  currentCash: 0,
  monthlyExpenses: 0,
  accountsReceivable: 0,
  monthlyRevenue: 0,
  denialRate: 0,
};

const STORAGE_KEY = "financial-stewardship-sustaining-metrics";

export function FinancialStewardshipSustaining() {
  const { isDemoMode: globalDemoMode } = useDemo();
  const { selectedProvider, getProviderInfo } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const [localDemoMode, setLocalDemoMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCalculatorTTSSpeaking, setIsCalculatorTTSSpeaking] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [metrics, setMetrics] = useState<CashFlowMetrics>(DEFAULT_METRICS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Effective demo mode - either global or local
  const isDemo = globalDemoMode || localDemoMode;

  // Get provider-specific demo metrics
  const providerDemoData = getDemoMetricsForProvider(selectedProvider);

  // Load saved metrics from localStorage on mount
  useEffect(() => {
    if (globalDemoMode) {
      setMetrics(providerDemoData);
      setLocalDemoMode(true);
    } else {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setMetrics(parsed.metrics || DEFAULT_METRICS);
          setLocalDemoMode(parsed.isDemo || false);
        } catch {
          setMetrics(DEFAULT_METRICS);
        }
      }
    }
    setIsLoaded(true);
  }, [globalDemoMode, providerDemoData]);

  // Update demo metrics when provider changes
  useEffect(() => {
    if (localDemoMode) {
      setMetrics(providerDemoData);
    }
  }, [selectedProvider, localDemoMode, providerDemoData]);

  // Save metrics to localStorage when changed
  useEffect(() => {
    if (isLoaded && !globalDemoMode) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ metrics, isDemo: localDemoMode }));
    }
  }, [metrics, localDemoMode, isLoaded, globalDemoMode]);

  const loadDemoData = () => {
    setMetrics(providerDemoData);
    setLocalDemoMode(true);
    toast.success("Demo data loaded", {
      description: providerInfo 
        ? `Showing ${providerInfo.shortLabel} financial scenario` 
        : "Showing sample Ohio agency financial data",
    });
  };

  const clearData = () => {
    setMetrics(DEFAULT_METRICS);
    setLocalDemoMode(false);
    localStorage.removeItem(STORAGE_KEY);
    toast.success("Data cleared", {
      description: "All financial metrics have been reset",
    });
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_SCRIPT);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 50000);
    }
  };

  const handleCalculatorTTS = () => {
    if (isCalculatorTTSSpeaking) {
      stopSpeaking();
      setIsCalculatorTTSSpeaking(false);
    } else {
      // Stop any other TTS first
      stopSpeaking();
      setIsSpeaking(false);
      speakText(CALCULATOR_TTS_SCRIPT);
      setIsCalculatorTTSSpeaking(true);
      setTimeout(() => setIsCalculatorTTSSpeaking(false), 90000);
    }
  };

  // Calculate health indicators
  const daysOfCash = useMemo(() => {
    const dailyExpenses = metrics.monthlyExpenses / 30;
    return Math.round(metrics.currentCash / dailyExpenses);
  }, [metrics.currentCash, metrics.monthlyExpenses]);

  const arDays = useMemo(() => {
    const dailyRevenue = metrics.monthlyRevenue / 30;
    return Math.round(metrics.accountsReceivable / dailyRevenue);
  }, [metrics.accountsReceivable, metrics.monthlyRevenue]);

  const netMargin = useMemo(() => {
    return ((metrics.monthlyRevenue - metrics.monthlyExpenses) / metrics.monthlyRevenue * 100).toFixed(1);
  }, [metrics.monthlyRevenue, metrics.monthlyExpenses]);

  const getCashHealthStatus = () => {
    if (daysOfCash >= 60) return { status: "excellent", color: "text-emerald-500", bg: "bg-emerald-500/10" };
    if (daysOfCash >= 45) return { status: "good", color: "text-green-500", bg: "bg-green-500/10" };
    if (daysOfCash >= 30) return { status: "caution", color: "text-amber-500", bg: "bg-amber-500/10" };
    return { status: "critical", color: "text-red-500", bg: "bg-red-500/10" };
  };

  const getDenialStatus = () => {
    if (metrics.denialRate <= 3) return { status: "excellent", color: "text-emerald-500" };
    if (metrics.denialRate <= 5) return { status: "good", color: "text-green-500" };
    if (metrics.denialRate <= 10) return { status: "needs attention", color: "text-amber-500" };
    return { status: "critical", color: "text-red-500" };
  };

  const cashHealth = getCashHealthStatus();
  const denialHealth = getDenialStatus();

  const financialActions = [
    {
      trigger: "Cash < 30 days",
      actions: ["Accelerate AR collections", "Pause non-essential purchases", "Review billing backlog"],
      severity: "critical",
    },
    {
      trigger: "Denial rate > 5%",
      actions: ["Audit recent denials for patterns", "Retrain billing staff", "Verify EVV compliance"],
      severity: "high",
    },
    {
      trigger: "AR aging > 60 days",
      actions: ["Contact MCO directly", "Resubmit stale claims", "Review documentation requirements"],
      severity: "medium",
    },
    {
      trigger: "Margin < 15%",
      actions: ["Review staffing efficiency", "Analyze overhead costs", "Consider rate negotiations"],
      severity: "medium",
    },
  ];

  const monthlyChecklist = [
    { label: "Review AR aging report", critical: true },
    { label: "Calculate days of cash on hand", critical: true },
    { label: "Analyze claim denial reasons", critical: false },
    { label: "Reconcile payments to claims", critical: false },
    { label: "Update cash flow forecast", critical: false },
    { label: "Review payroll accuracy", critical: false },
    { label: "Verify EVV compliance rate", critical: true },
    { label: "Compare actual vs. budgeted expenses", critical: false },
  ];

  return (
    <div className="space-y-6">
      {/* Demo Banner */}
      {localDemoMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-3 rounded-lg border border-primary/30 bg-primary/5"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Demo Mode Active</span>
            {providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              – {providerDemoData.description}
            </span>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearData}
            className="gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Data
          </Button>
        </motion.div>
      )}

      {/* Header with Audio */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-500" />
              Financial Health Dashboard
            </h3>
            {providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Monitor and maintain your agency's financial stability
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!localDemoMode && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" onClick={loadDemoData} className="gap-1.5">
                  <Play className="w-3.5 h-3.5" />
                  Load Demo
                </Button>
              </TooltipTrigger>
              <TooltipContent>Load sample financial data to explore features</TooltipContent>
            </Tooltip>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={handleSpeak}>
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4 mr-2" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 mr-2" />
                    Listen
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Audio guidance on financial management</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Days of Cash */}
        <Card className={cn("border", cashHealth.bg)}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wide">Days of Cash</span>
              <Badge variant="secondary" className={cashHealth.color}>
                {cashHealth.status}
              </Badge>
            </div>
            <div className={cn("text-2xl font-bold", cashHealth.color)}>
              {daysOfCash}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Target: 45+ days</p>
          </CardContent>
        </Card>

        {/* AR Days */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wide">AR Days</span>
              <Receipt className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">
              {arDays}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Average collection time</p>
          </CardContent>
        </Card>

        {/* Denial Rate */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wide">Denial Rate</span>
              <Badge variant="secondary" className={denialHealth.color}>
                {denialHealth.status}
              </Badge>
            </div>
            <div className={cn("text-2xl font-bold", denialHealth.color)}>
              {metrics.denialRate}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Target: &lt;5%</p>
          </CardContent>
        </Card>

        {/* Net Margin */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground uppercase tracking-wide">Net Margin</span>
              {Number(netMargin) >= 15 ? (
                <ArrowUpRight className="w-4 h-4 text-emerald-500" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-amber-500" />
              )}
            </div>
            <div className={cn(
              "text-2xl font-bold",
              Number(netMargin) >= 15 ? "text-emerald-500" : "text-amber-500"
            )}>
              {netMargin}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Target: 15-25%</p>
          </CardContent>
        </Card>
      </div>

      {/* Calculator Guide - Collapsible */}
      <Collapsible open={isGuideOpen} onOpenChange={setIsGuideOpen}>
        <Card className="border-primary/20">
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-primary" />
                  How to Use the Cash Flow Calculator
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCalculatorTTS();
                    }}
                    className="gap-1.5"
                  >
                    {isCalculatorTTSSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        Listen
                      </>
                    )}
                  </Button>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isGuideOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Getting Started */}
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">1</span>
                    Enter Your Numbers
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-7">
                    <li>• <strong>Cash Balance:</strong> Money in operating accounts now</li>
                    <li>• <strong>Monthly Expenses:</strong> All recurring costs (payroll, rent, etc.)</li>
                    <li>• <strong>Accounts Receivable:</strong> Amounts owed by MCOs/County Boards</li>
                    <li>• <strong>Monthly Revenue:</strong> Expected monthly income</li>
                  </ul>
                </div>

                {/* Understanding Metrics */}
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">2</span>
                    Understanding the Metrics
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-7">
                    <li>• <strong>Days of Cash:</strong> How long you can operate without revenue</li>
                    <li>• <strong>AR Days:</strong> Average time to collect payments</li>
                    <li>• <strong>Denial Rate:</strong> % of claims rejected (target &lt;5%)</li>
                    <li>• <strong>Net Margin:</strong> Profit per dollar of revenue</li>
                  </ul>
                </div>
              </div>

              {/* Color Coding Explanation */}
              <div className="p-3 rounded-lg bg-muted/50 border">
                <h4 className="font-medium text-sm mb-2">Status Colors</h4>
                <div className="flex flex-wrap gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span><strong>Green:</strong> Healthy (45+ days cash)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                    <span><strong>Yellow:</strong> Caution (30-45 days)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-red-500"></span>
                    <span><strong>Red:</strong> Critical (&lt;30 days)</span>
                  </div>
                </div>
              </div>

              {/* Pro Tips */}
              <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
                <h4 className="font-medium text-sm flex items-center gap-2 mb-2">
                  <Info className="w-4 h-4 text-primary" />
                  Pro Tips
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Run scenarios monthly: "What if revenue drops 20%?"</li>
                  <li>• Check the <strong>Action Triggers</strong> tab for specific steps when metrics fall into warning zones</li>
                  <li>• Model changes before they happen (adding staff, new services) to stay prepared</li>
                </ul>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Interactive Calculator */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calculator className="w-4 h-4 text-primary" />
            Cash Flow Calculator
          </CardTitle>
          <CardDescription>
            Adjust values to model different scenarios
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs defaultValue="inputs" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="inputs">Adjust Metrics</TabsTrigger>
              <TabsTrigger value="actions">Action Triggers</TabsTrigger>
            </TabsList>
            
            <TabsContent value="inputs" className="space-y-4 mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Current Cash Balance</label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">$</span>
                    <Input
                      type="number"
                      value={metrics.currentCash}
                      onChange={(e) => setMetrics(prev => ({ ...prev, currentCash: Number(e.target.value) }))}
                      className="font-mono"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Monthly Expenses</label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">$</span>
                    <Input
                      type="number"
                      value={metrics.monthlyExpenses}
                      onChange={(e) => setMetrics(prev => ({ ...prev, monthlyExpenses: Number(e.target.value) }))}
                      className="font-mono"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Accounts Receivable</label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">$</span>
                    <Input
                      type="number"
                      value={metrics.accountsReceivable}
                      onChange={(e) => setMetrics(prev => ({ ...prev, accountsReceivable: Number(e.target.value) }))}
                      className="font-mono"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Monthly Revenue</label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">$</span>
                    <Input
                      type="number"
                      value={metrics.monthlyRevenue}
                      onChange={(e) => setMetrics(prev => ({ ...prev, monthlyRevenue: Number(e.target.value) }))}
                      className="font-mono"
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Denial Rate</label>
                  <span className="text-sm font-mono">{metrics.denialRate}%</span>
                </div>
                <Slider
                  value={[metrics.denialRate]}
                  onValueChange={([value]) => setMetrics(prev => ({ ...prev, denialRate: value }))}
                  min={0}
                  max={20}
                  step={0.5}
                  className="w-full"
                />
              </div>
            </TabsContent>
            
            <TabsContent value="actions" className="space-y-3 mt-4">
              {financialActions.map((action, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    "p-3 rounded-lg border",
                    action.severity === "critical" && "border-red-500/30 bg-red-500/5",
                    action.severity === "high" && "border-amber-500/30 bg-amber-500/5",
                    action.severity === "medium" && "border-yellow-500/30 bg-yellow-500/5"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Badge 
                      variant={action.severity === "critical" ? "destructive" : "secondary"}
                      className="text-xs shrink-0 mt-0.5"
                    >
                      {action.trigger}
                    </Badge>
                    <ul className="text-sm space-y-1">
                      {action.actions.map((item, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-primary">→</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Monthly Financial Checklist */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Monthly Financial Review Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-2">
            {monthlyChecklist.map((item, index) => (
              <div 
                key={index} 
                className="flex items-center gap-2 text-sm p-2 rounded hover:bg-muted/50"
              >
                <span className="text-primary">•</span>
                <span>{item.label}</span>
                {item.critical && (
                  <Badge variant="secondary" className="text-xs">Critical</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Warning Banner */}
      {daysOfCash < 45 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-amber-500/50 bg-amber-500/10">
            <CardContent className="py-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-600">Cash Reserve Below Target</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your days of cash ({daysOfCash}) is below the recommended 45-day threshold. 
                    Consider accelerating collections or reviewing expenses.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
