import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  Clock,
  AlertTriangle,
  Calculator,
  PiggyBank,
  CheckCircle2,
  Info,
  ChevronDown,
  Volume2,
  VolumeX,
  Square,
  CheckSquare,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";

const TTS_SCRIPT = `Financial Stewardship is critical for new agency owners. Many agencies fail not from lack of clients, but from cash flow problems.

The biggest challenge? Ohio Medicaid and MCOs pay on 60 to 90 day cycles. This means you'll provide services for weeks before seeing your first payment.

Before launching, you need reserves to cover: staff payroll for 3 months, insurance premiums, rent and utilities, training costs, and administrative expenses.

Use the Reserve Calculator below to estimate your specific needs. A general rule: plan for 4 to 6 months of operating expenses before receiving consistent revenue.

Understanding unit rates is also crucial. Know exactly what Medicaid pays for each service you'll provide, and calculate your profit margin after staff wages and overhead.`;

interface ReserveEstimate {
  monthlyPayroll: number;
  monthlyOverhead: number;
  startupCosts: number;
}

const CHECKLIST_STORAGE_KEY = "financial-stewardship-starting-checklist";

const PLANNING_CHECKLIST = [
  "Calculate 4-6 months operating expenses as reserve",
  "Research unit rates for your planned services",
  "Understand MCO payment timelines in your county",
  "Factor employer payroll taxes into labor costs",
  "Plan for insurance premiums (often paid quarterly)",
  "Budget for initial training and certification costs",
  "Account for background check fees per employee",
  "Reserve funds for unexpected delays in credentialing",
];

export function FinancialStewardshipStarting() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(true);
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [estimates, setEstimates] = useState<ReserveEstimate>({
    monthlyPayroll: 15000,
    monthlyOverhead: 5000,
    startupCosts: 10000,
  });

  // Load checklist state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (saved) {
      try {
        setCompletedItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse checklist state", e);
      }
    }
  }, []);

  // Save checklist state to localStorage
  useEffect(() => {
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(completedItems));
  }, [completedItems]);

  const toggleChecklistItem = (item: string) => {
    setCompletedItems(prev => 
      prev.includes(item) 
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const monthsToReserve = 4;
  const totalReserve = 
    (estimates.monthlyPayroll + estimates.monthlyOverhead) * monthsToReserve + 
    estimates.startupCosts;
  
  const checklistProgress = Math.round((completedItems.length / PLANNING_CHECKLIST.length) * 100);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_SCRIPT);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 40000);
    }
  };

  const financialPitfalls = [
    {
      title: "Underestimating Cash Flow Gap",
      description: "60-90 day payment cycles mean 2-3 months without revenue",
      severity: "critical",
    },
    {
      title: "Not Understanding Unit Rates",
      description: "Billing at rates that don't cover your actual costs",
      severity: "high",
    },
    {
      title: "Insufficient Reserves",
      description: "Running out of capital before steady revenue begins",
      severity: "critical",
    },
    {
      title: "Payroll Tax Surprises",
      description: "Forgetting employer taxes add 15-20% to labor costs",
      severity: "medium",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Audio */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-emerald-500" />
            Financial Planning for Launch
          </h3>
          <p className="text-sm text-muted-foreground">
            Plan your capital needs before starting your agency
          </p>
        </div>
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
          <TooltipContent>Audio guidance on financial planning</TooltipContent>
        </Tooltip>
      </div>

      {/* Key Concept: Payment Cycle */}
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-amber-600">
            <Clock className="w-4 h-4" />
            Understanding the Payment Cycle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm">
              Ohio Medicaid and MCOs typically pay on <strong>60-90 day cycles</strong>. 
              This means you'll provide services for 2-3 months before receiving your first payment.
            </p>
            
            {/* Visual Timeline */}
            <div className="relative">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                <span>Launch Day</span>
                <span>30 Days</span>
                <span>60 Days</span>
                <span>90 Days</span>
              </div>
              <div className="h-8 bg-muted rounded-lg overflow-hidden flex">
                <div className="w-1/3 bg-red-500/60 flex items-center justify-center text-xs text-white font-medium">
                  No Revenue
                </div>
                <div className="w-1/3 bg-amber-500/60 flex items-center justify-center text-xs text-white font-medium">
                  Still Waiting
                </div>
                <div className="w-1/3 bg-emerald-500/60 flex items-center justify-center text-xs text-white font-medium">
                  First Payment
                </div>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground">
              <Info className="w-3 h-3 inline mr-1" />
              During this period, you must cover payroll, rent, insurance, and all other expenses from reserves.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Reserve Calculator */}
      <Collapsible open={isCalculatorOpen} onOpenChange={setIsCalculatorOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-primary" />
                  Reserve Calculator
                </span>
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform",
                  isCalculatorOpen && "rotate-180"
                )} />
              </CardTitle>
              <CardDescription>
                Estimate how much capital you need before launching
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-6">
              {/* Monthly Payroll */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Monthly Payroll</label>
                  <span className="text-sm font-mono">${estimates.monthlyPayroll.toLocaleString()}</span>
                </div>
                <Slider
                  value={[estimates.monthlyPayroll]}
                  onValueChange={([value]) => setEstimates(prev => ({ ...prev, monthlyPayroll: value }))}
                  min={5000}
                  max={100000}
                  step={1000}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Include employer taxes (~15% of wages)
                </p>
              </div>

              {/* Monthly Overhead */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Monthly Overhead</label>
                  <span className="text-sm font-mono">${estimates.monthlyOverhead.toLocaleString()}</span>
                </div>
                <Slider
                  value={[estimates.monthlyOverhead]}
                  onValueChange={([value]) => setEstimates(prev => ({ ...prev, monthlyOverhead: value }))}
                  min={1000}
                  max={30000}
                  step={500}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Rent, utilities, insurance, software, supplies
                </p>
              </div>

              {/* One-time Startup Costs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">One-Time Startup Costs</label>
                  <span className="text-sm font-mono">${estimates.startupCosts.toLocaleString()}</span>
                </div>
                <Slider
                  value={[estimates.startupCosts]}
                  onValueChange={([value]) => setEstimates(prev => ({ ...prev, startupCosts: value }))}
                  min={2000}
                  max={50000}
                  step={1000}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  Licensing, equipment, training, legal fees
                </p>
              </div>

              {/* Result */}
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Recommended Reserve</span>
                  <Badge variant="secondary">{monthsToReserve} months</Badge>
                </div>
                <div className="text-3xl font-bold text-primary">
                  ${totalReserve.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  This covers {monthsToReserve} months of operating expenses plus startup costs
                </p>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Financial Pitfalls */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            Common Financial Pitfalls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {financialPitfalls.map((pitfall, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  "p-3 rounded-lg border",
                  pitfall.severity === "critical" && "border-red-500/30 bg-red-500/5",
                  pitfall.severity === "high" && "border-amber-500/30 bg-amber-500/5",
                  pitfall.severity === "medium" && "border-yellow-500/30 bg-yellow-500/5"
                )}
              >
                <div className="flex items-start gap-3">
                  <Badge 
                    variant={pitfall.severity === "critical" ? "destructive" : "secondary"}
                    className="text-xs shrink-0"
                  >
                    {pitfall.severity}
                  </Badge>
                  <div>
                    <p className="font-medium text-sm">{pitfall.title}</p>
                    <p className="text-xs text-muted-foreground">{pitfall.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Planning Checklist - Interactive & Collapsible */}
      <Collapsible open={isChecklistOpen} onOpenChange={setIsChecklistOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Pre-Launch Financial Checklist
                  {checklistProgress === 100 && (
                    <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                      Complete!
                    </Badge>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-normal text-muted-foreground">
                    {completedItems.length}/{PLANNING_CHECKLIST.length}
                  </span>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isChecklistOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
              <CardDescription>
                Track your financial preparation progress
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Progress</span>
                  <span>{checklistProgress}%</span>
                </div>
                <Progress value={checklistProgress} className="h-2" />
              </div>

              {/* Checklist Items */}
              <ul className="space-y-2">
                {PLANNING_CHECKLIST.map((item, index) => {
                  const isCompleted = completedItems.includes(item);
                  return (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => toggleChecklistItem(item)}
                      className={cn(
                        "flex items-start gap-3 text-sm p-3 rounded-lg border cursor-pointer transition-all",
                        isCompleted 
                          ? "bg-emerald-500/5 border-emerald-500/30" 
                          : "hover:bg-muted/50 border-border"
                      )}
                    >
                      <div className="mt-0.5">
                        {isCompleted ? (
                          <CheckSquare className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Square className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <span className={cn(
                        "flex-1",
                        isCompleted && "line-through text-muted-foreground"
                      )}>
                        {item}
                      </span>
                    </motion.li>
                  );
                })}
              </ul>

              {/* Clear Progress Button */}
              {completedItems.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setCompletedItems([])}
                  className="text-muted-foreground"
                >
                  Reset Checklist
                </Button>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
}
