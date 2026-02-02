import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  Lightbulb,
  Users,
  FileText,
  Target,
  XCircle,
  CheckCircle,
  Banknote,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";

const TTS_SCRIPT = `Financial Stewardship is critical for new agency owners. Many agencies fail not from lack of clients, but from cash flow problems.

The biggest challenge? Ohio Medicaid and MCOs pay on 60 to 90 day cycles. This means you'll provide services for weeks before seeing your first payment.

Before launching, you need reserves to cover: staff payroll for 3 months, insurance premiums, rent and utilities, training costs, and administrative expenses.

Use the Reserve Calculator below to estimate your specific needs. A general rule: plan for 4 to 6 months of operating expenses before receiving consistent revenue.

Understanding unit rates is also crucial. Know exactly what Medicaid pays for each service you'll provide, and calculate your profit margin after staff wages and overhead.`;

const SCENARIOS_TTS = `Let me walk you through three real-world financial scenarios that new Ohio agency owners commonly face.

Scenario one: The Careful Planner. Maria saved 80 thousand dollars over 2 years before launching. She started with 3 clients and 2 part-time DSPs. Her reserve covered the 90-day payment gap comfortably, and she's now profitable after 8 months.

Scenario two: The Under-Funded Launch. James started with only 20 thousand dollars in savings, hoping to grow quickly. He ran out of money at month 3, had to borrow from family, and almost closed. He survived, but says he should have saved at least 50 thousand more.

Scenario three: The Over-Extended Borrower. Sarah took a 100 thousand dollar loan to launch big with 10 clients. Her overhead was too high for her revenue, and loan payments stressed cash flow. She had to downsize to 5 clients before stabilizing.

The lesson? Start lean, save more than you think you need, and understand that the 60 to 90 day payment cycle is the biggest financial challenge you'll face.`;

const PITFALLS_TTS = `Here are the most dangerous financial pitfalls that sink new Ohio agencies.

Pitfall one: Underestimating the Cash Flow Gap. This is the number one killer. You provide services in January, but won't see payment until March or April. Many owners don't realize they need 3 to 4 months of expenses saved before launching.

Pitfall two: Not Understanding Unit Rates. If Medicaid pays 25 dollars per hour for a service, and you pay your DSP 15 dollars per hour, your margin seems like 10 dollars. But add employer taxes, insurance, overhead, and admin time, and your actual margin might be only 2 to 3 dollars per hour.

Pitfall three: Credit Card Dependency. Some owners use credit cards to bridge cash flow gaps. With 20 to 25 percent interest rates, this can quickly spiral into unmanageable debt.

Pitfall four: Payroll Tax Surprises. New business owners often forget that employer payroll taxes add 15 to 20 percent on top of wages. A 15 dollar per hour employee actually costs you 17 to 18 dollars per hour.

Pitfall five: Insurance Timing. Many insurance policies require quarterly or annual payments. A 12 thousand dollar annual premium isn't 1 thousand per month, it might be 12 thousand due immediately.

The solution? Use our Reserve Calculator, plan for the worst case, and always have more saved than you think you need.`;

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

const SCENARIOS = [
  {
    id: "careful-planner",
    title: "The Careful Planner",
    icon: Target,
    outcome: "success",
    savings: "$80,000",
    timeline: "2 years saving",
    summary: "Maria saved diligently before launching with 3 clients and 2 part-time DSPs.",
    details: [
      "Saved $80K over 2 years while working full-time",
      "Started small: 3 clients, 2 part-time DSPs",
      "Reserve covered 90-day payment gap comfortably",
      "Profitable after 8 months",
      "Now has 12 clients and 8 staff",
    ],
    lesson: "Patient preparation pays off. Starting small with adequate reserves reduces stress and risk.",
  },
  {
    id: "under-funded",
    title: "The Under-Funded Launch",
    icon: AlertTriangle,
    outcome: "warning",
    savings: "$20,000",
    timeline: "6 months saving",
    summary: "James launched quickly with minimal savings, hoping to grow fast.",
    details: [
      "Only $20K saved, eager to start",
      "Signed 5 clients immediately",
      "Ran out of money at month 3",
      "Had to borrow $30K from family",
      "Almost closed, but survived",
    ],
    lesson: "Insufficient reserves create crisis. James says he should have saved at least $50K more.",
  },
  {
    id: "over-extended",
    title: "The Over-Extended Borrower",
    icon: Banknote,
    outcome: "danger",
    savings: "$100,000 loan",
    timeline: "Immediate launch",
    summary: "Sarah took a large loan to launch big, but overhead overwhelmed revenue.",
    details: [
      "Took $100K loan to launch with 10 clients",
      "High overhead: office, vehicles, 12 staff",
      "Loan payments stressed cash flow",
      "Revenue couldn't cover expenses + debt",
      "Had to downsize to 5 clients",
    ],
    lesson: "Debt adds pressure. Start lean and grow organically rather than borrowing to scale quickly.",
  },
];

const ENHANCED_PITFALLS = [
  {
    id: "cash-flow-gap",
    title: "Underestimating Cash Flow Gap",
    severity: "critical",
    description: "60-90 day payment cycles mean 2-3 months without revenue",
    impact: "Most common cause of agency failure in Year 1",
    example: "You provide $15,000 in services in January. You submit claims in February. Payment arrives in April. Meanwhile, you've paid $45,000 in wages and overhead.",
    solution: "Save 4-6 months of operating expenses before launching. Use our Reserve Calculator.",
  },
  {
    id: "unit-rate-math",
    title: "Not Understanding Unit Rate Math",
    severity: "critical",
    description: "Billing at rates that don't cover your actual costs",
    impact: "Agencies that don't know their true costs can't price services correctly",
    example: "$25/hr Medicaid rate - $15/hr DSP wage = $10 margin? Wrong. After taxes ($2.25), insurance ($1.50), admin ($3), overhead ($2), your margin is only $1.25/hr.",
    solution: "Calculate your true cost per billable hour including ALL expenses. Use our Margin Calculator.",
  },
  {
    id: "credit-dependency",
    title: "Credit Card Dependency",
    severity: "high",
    description: "Using high-interest credit to bridge cash flow gaps",
    impact: "20-25% interest rates can spiral into unmanageable debt",
    example: "Putting $10,000 on credit cards each month for 3 months = $30,000 debt. At 24% APR, you'll pay $7,200/year in interest alone.",
    solution: "If you need credit, explore SBA loans (7-10%) or lines of credit (10-15%) instead.",
  },
  {
    id: "payroll-taxes",
    title: "Payroll Tax Surprises",
    severity: "high",
    description: "Forgetting employer taxes add 15-20% to labor costs",
    impact: "Unexpected tax bills can deplete reserves quickly",
    example: "A $15/hr employee costs $17.30/hr after Social Security (6.2%), Medicare (1.45%), SUTA (2.7%), and FUTA (0.6%).",
    solution: "Always multiply wages by 1.15-1.20 when calculating labor costs.",
  },
  {
    id: "insurance-timing",
    title: "Insurance Payment Timing",
    severity: "medium",
    description: "Many policies require quarterly or annual payments upfront",
    impact: "Large lump-sum payments can strain cash flow",
    example: "Your $12,000 annual liability policy might be due as $12,000 upfront or $3,500 quarterly—not $1,000/month.",
    solution: "Ask insurers about payment plans. Budget for worst-case (annual payment) scenarios.",
  },
];

const FINANCIAL_TOOLS = [
  {
    id: "reserve-calculator",
    title: "Reserve Calculator",
    description: "Calculate how much capital you need before launching",
    icon: Calculator,
  },
  {
    id: "margin-calculator",
    title: "Service Margin Calculator",
    description: "Calculate your true profit margin per billable hour",
    icon: TrendingUp,
  },
  {
    id: "break-even",
    title: "Break-Even Analysis",
    description: "Find how many clients you need to cover expenses",
    icon: Target,
  },
];

export function FinancialStewardshipStarting() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isScenariosTTSSpeaking, setIsScenariosTTSSpeaking] = useState(false);
  const [isPitfallsTTSSpeaking, setIsPitfallsTTSSpeaking] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isScenariosOpen, setIsScenariosOpen] = useState(false);
  const [isPitfallsOpen, setIsPitfallsOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(true);
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [selectedPitfall, setSelectedPitfall] = useState<string | null>(null);
  const [marginCalculator, setMarginCalculator] = useState({
    unitRate: 25,
    dspWage: 15,
    employerTaxRate: 15,
    insuranceCost: 1.5,
    adminCost: 3,
    overheadCost: 2,
  });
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

  // Margin calculator logic
  const employerTaxAmount = marginCalculator.dspWage * (marginCalculator.employerTaxRate / 100);
  const totalCostPerHour = marginCalculator.dspWage + employerTaxAmount + marginCalculator.insuranceCost + marginCalculator.adminCost + marginCalculator.overheadCost;
  const profitMargin = marginCalculator.unitRate - totalCostPerHour;
  const marginPercentage = ((profitMargin / marginCalculator.unitRate) * 100).toFixed(1);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      stopSpeaking();
      setIsScenariosTTSSpeaking(false);
      setIsPitfallsTTSSpeaking(false);
      speakText(TTS_SCRIPT);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 40000);
    }
  };

  const handleScenariosTTS = () => {
    if (isScenariosTTSSpeaking) {
      stopSpeaking();
      setIsScenariosTTSSpeaking(false);
    } else {
      stopSpeaking();
      setIsSpeaking(false);
      setIsPitfallsTTSSpeaking(false);
      speakText(SCENARIOS_TTS);
      setIsScenariosTTSSpeaking(true);
      setTimeout(() => setIsScenariosTTSSpeaking(false), 90000);
    }
  };

  const handlePitfallsTTS = () => {
    if (isPitfallsTTSSpeaking) {
      stopSpeaking();
      setIsPitfallsTTSSpeaking(false);
    } else {
      stopSpeaking();
      setIsSpeaking(false);
      setIsScenariosTTSSpeaking(false);
      speakText(PITFALLS_TTS);
      setIsPitfallsTTSSpeaking(true);
      setTimeout(() => setIsPitfallsTTSSpeaking(false), 120000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Audio */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-primary" />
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
                <div className="w-1/3 bg-destructive/60 flex items-center justify-center text-xs text-destructive-foreground font-medium">
                  No Revenue
                </div>
                <div className="w-1/3 bg-amber-500/60 flex items-center justify-center text-xs font-medium">
                  Still Waiting
                </div>
                <div className="w-1/3 bg-primary/60 flex items-center justify-center text-xs text-primary-foreground font-medium">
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

      {/* Real-World Scenarios Section */}
      <Collapsible open={isScenariosOpen} onOpenChange={setIsScenariosOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Real-World Financial Scenarios
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleScenariosTTS();
                    }}
                    className="h-7 px-2"
                  >
                    {isScenariosTTSSpeaking ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isScenariosOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
              <CardDescription>
                Learn from others' financial journeys starting Ohio agencies
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                {SCENARIOS.map((scenario) => {
                  const IconComponent = scenario.icon;
                  const isSelected = selectedScenario === scenario.id;
                  return (
                    <motion.div
                      key={scenario.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div
                        onClick={() => setSelectedScenario(isSelected ? null : scenario.id)}
                        className={cn(
                          "p-4 rounded-lg border cursor-pointer transition-all",
                          scenario.outcome === "success" && "border-primary/30 hover:border-primary/50",
                          scenario.outcome === "warning" && "border-amber-500/30 hover:border-amber-500/50",
                          scenario.outcome === "danger" && "border-destructive/30 hover:border-destructive/50",
                          isSelected && "ring-2 ring-primary/20"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                            scenario.outcome === "success" && "bg-primary/10",
                            scenario.outcome === "warning" && "bg-amber-500/10",
                            scenario.outcome === "danger" && "bg-destructive/10"
                          )}>
                            <IconComponent className={cn(
                              "w-5 h-5",
                              scenario.outcome === "success" && "text-primary",
                              scenario.outcome === "warning" && "text-amber-500",
                              scenario.outcome === "danger" && "text-destructive"
                            )} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-sm">{scenario.title}</h4>
                              <Badge variant={
                                scenario.outcome === "success" ? "default" :
                                scenario.outcome === "warning" ? "secondary" : "destructive"
                              } className="text-xs">
                                {scenario.savings}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{scenario.summary}</p>
                          </div>
                          <ChevronDown className={cn(
                            "w-4 h-4 text-muted-foreground transition-transform shrink-0",
                            isSelected && "rotate-180"
                          )} />
                        </div>
                        
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t space-y-3">
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-2">Timeline</p>
                                  <Badge variant="outline">{scenario.timeline}</Badge>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-2">What Happened</p>
                                  <ul className="space-y-1">
                                    {scenario.details.map((detail, idx) => (
                                      <li key={idx} className="text-xs flex items-start gap-2">
                                        {scenario.outcome === "success" ? (
                                          <CheckCircle className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                                        ) : scenario.outcome === "warning" ? (
                                          <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                                        ) : (
                                          <XCircle className="w-3 h-3 text-destructive shrink-0 mt-0.5" />
                                        )}
                                        <span>{detail}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className={cn(
                                  "p-3 rounded-lg text-xs",
                                  scenario.outcome === "success" && "bg-primary/5 border border-primary/20",
                                  scenario.outcome === "warning" && "bg-amber-500/5 border border-amber-500/20",
                                  scenario.outcome === "danger" && "bg-destructive/5 border border-destructive/20"
                                )}>
                                  <p className="font-medium flex items-center gap-1">
                                    <Lightbulb className="w-3 h-3" />
                                    Key Lesson
                                  </p>
                                  <p className="mt-1 text-muted-foreground">{scenario.lesson}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Enhanced Financial Pitfalls */}
      <Collapsible open={isPitfallsOpen} onOpenChange={setIsPitfallsOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Common Financial Pitfalls
                  <Badge variant="destructive" className="text-xs">
                    {ENHANCED_PITFALLS.filter(p => p.severity === "critical").length} Critical
                  </Badge>
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePitfallsTTS();
                    }}
                    className="h-7 px-2"
                  >
                    {isPitfallsTTSSpeaking ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    isPitfallsOpen && "rotate-180"
                  )} />
                </div>
              </CardTitle>
              <CardDescription>
                Avoid these mistakes that sink new agencies
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-3">
              {ENHANCED_PITFALLS.map((pitfall) => {
                const isSelected = selectedPitfall === pitfall.id;
                return (
                  <motion.div
                    key={pitfall.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div
                      onClick={() => setSelectedPitfall(isSelected ? null : pitfall.id)}
                      className={cn(
                        "p-4 rounded-lg border cursor-pointer transition-all",
                        pitfall.severity === "critical" && "border-destructive/30 bg-destructive/5 hover:border-destructive/50",
                        pitfall.severity === "high" && "border-amber-500/30 bg-amber-500/5 hover:border-amber-500/50",
                        pitfall.severity === "medium" && "border-yellow-500/30 bg-yellow-500/5 hover:border-yellow-500/50",
                        isSelected && "ring-2 ring-primary/20"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <Badge 
                          variant={pitfall.severity === "critical" ? "destructive" : "secondary"}
                          className="text-xs shrink-0"
                        >
                          {pitfall.severity}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{pitfall.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{pitfall.description}</p>
                        </div>
                        <ChevronDown className={cn(
                          "w-4 h-4 text-muted-foreground transition-transform shrink-0",
                          isSelected && "rotate-180"
                        )} />
                      </div>
                      
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t space-y-3">
                              <div>
                                <p className="text-xs font-medium text-destructive mb-1">Impact</p>
                                <p className="text-xs text-muted-foreground">{pitfall.impact}</p>
                              </div>
                              <div className="p-3 bg-muted/50 rounded-lg">
                                <p className="text-xs font-medium mb-1 flex items-center gap-1">
                                  <FileText className="w-3 h-3" />
                                  Real Example
                                </p>
                                <p className="text-xs text-muted-foreground">{pitfall.example}</p>
                              </div>
                              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                                <p className="text-xs font-medium text-primary mb-1 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Solution
                                </p>
                                <p className="text-xs text-muted-foreground">{pitfall.solution}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Financial Tools Section */}
      <Collapsible open={isToolsOpen} onOpenChange={setIsToolsOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-primary" />
                  Financial Planning Tools
                </span>
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform",
                  isToolsOpen && "rotate-180"
                )} />
              </CardTitle>
              <CardDescription>
                Interactive calculators to plan your finances
              </CardDescription>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent>
              <Tabs defaultValue="reserve" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="reserve">Reserve Calculator</TabsTrigger>
                  <TabsTrigger value="margin">Margin Calculator</TabsTrigger>
                </TabsList>
                
                <TabsContent value="reserve" className="space-y-6">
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
                </TabsContent>

                <TabsContent value="margin" className="space-y-6">
                  {/* Unit Rate */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Medicaid Unit Rate ($/hr)</label>
                      <span className="text-sm font-mono">${marginCalculator.unitRate}</span>
                    </div>
                    <Slider
                      value={[marginCalculator.unitRate]}
                      onValueChange={([value]) => setMarginCalculator(prev => ({ ...prev, unitRate: value }))}
                      min={15}
                      max={50}
                      step={0.5}
                      className="w-full"
                    />
                  </div>

                  {/* DSP Wage */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">DSP Hourly Wage</label>
                      <span className="text-sm font-mono">${marginCalculator.dspWage}</span>
                    </div>
                    <Slider
                      value={[marginCalculator.dspWage]}
                      onValueChange={([value]) => setMarginCalculator(prev => ({ ...prev, dspWage: value }))}
                      min={10}
                      max={25}
                      step={0.5}
                      className="w-full"
                    />
                  </div>

                  {/* Cost Breakdown */}
                  <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs font-medium mb-2">Cost Breakdown Per Billable Hour</p>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>DSP Wage</span>
                        <span className="font-mono">${marginCalculator.dspWage.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Employer Taxes ({marginCalculator.employerTaxRate}%)</span>
                        <span className="font-mono">${employerTaxAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Insurance</span>
                        <span className="font-mono">${marginCalculator.insuranceCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Admin/Scheduling</span>
                        <span className="font-mono">${marginCalculator.adminCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>+ Overhead</span>
                        <span className="font-mono">${marginCalculator.overheadCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium pt-2 border-t">
                        <span>Total Cost</span>
                        <span className="font-mono">${totalCostPerHour.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Margin Result */}
                  <div className={cn(
                    "p-4 rounded-lg border",
                    profitMargin > 3 ? "bg-primary/10 border-primary/30" :
                    profitMargin > 0 ? "bg-amber-500/10 border-amber-500/30" :
                    "bg-destructive/10 border-destructive/30"
                  )}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Your Profit Margin</span>
                      <Badge variant={profitMargin > 3 ? "default" : profitMargin > 0 ? "secondary" : "destructive"}>
                        {marginPercentage}%
                      </Badge>
                    </div>
                    <div className={cn(
                      "text-3xl font-bold",
                      profitMargin > 3 ? "text-primary" :
                      profitMargin > 0 ? "text-amber-500" :
                      "text-destructive"
                    )}>
                      ${profitMargin.toFixed(2)}/hr
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {profitMargin > 3 ? "Healthy margin - sustainable for growth" :
                       profitMargin > 0 ? "Thin margin - limited room for unexpected costs" :
                       "Negative margin - you'll lose money on every hour billed"}
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Planning Checklist - Interactive & Collapsible */}
      <Collapsible open={isChecklistOpen} onOpenChange={setIsChecklistOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Pre-Launch Financial Checklist
                  {checklistProgress === 100 && (
                    <Badge className="bg-primary/10 text-primary border-primary/30">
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
                          ? "bg-primary/5 border-primary/30" 
                          : "hover:bg-muted/50 border-border"
                      )}
                    >
                      <div className="mt-0.5">
                        {isCompleted ? (
                          <CheckSquare className="w-4 h-4 text-primary" />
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
