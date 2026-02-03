import { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Target,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  Volume2,
  VolumeX,
  PiggyBank,
  CreditCard,
  Building2,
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
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";
import { cn } from "@/lib/utils";

const TTS_SCRIPT = `The 6 to 12 Month Savings Plan helps you build the financial foundation needed before launching your agency.

Most new agency owners underestimate the capital required. You'll need funds for application fees, licensing costs, insurance deposits, and most critically, 3 to 4 months of operating capital to float payroll until Medicaid payments arrive.

Building good credit is essential. Lenders look at your credit score, time in business, and cash reserves when approving lines of credit. A score above 700 opens doors to lower interest rates and higher credit limits.

Use the calculator below to create a personalized savings roadmap. Enter your target launch date, and we'll calculate how much you need to save monthly. The tool also tracks application fees, licensing costs, and reserve requirements specific to Ohio DD providers.

Start saving early. Even small consistent deposits build toward your goal and demonstrate financial discipline to future lenders.`;

interface SavingsGoal {
  applicationFees: number;
  licensingCosts: number;
  insuranceDeposit: number;
  operatingReserve: number;
  equipmentCosts: number;
  marketingBudget: number;
}

const DEFAULT_COSTS: SavingsGoal = {
  applicationFees: 2500,
  licensingCosts: 3500,
  insuranceDeposit: 5000,
  operatingReserve: 60000,
  equipmentCosts: 8000,
  marketingBudget: 3000,
};

export function FinancialSavingsPlanCalculator() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [targetMonths, setTargetMonths] = useState(9);
  const [currentSavings, setCurrentSavings] = useState(5000);
  const [monthlySavingsCapacity, setMonthlySavingsCapacity] = useState(3000);
  const [goals, setGoals] = useState<SavingsGoal>(DEFAULT_COSTS);
  const { getProviderInfo, selectedProvider } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;

  const totalNeeded = Object.values(goals).reduce((sum, val) => sum + val, 0);
  const remaining = Math.max(0, totalNeeded - currentSavings);
  const monthlyRequired = remaining / targetMonths;
  const canMeetGoal = monthlySavingsCapacity >= monthlyRequired;
  const monthsNeeded = Math.ceil(remaining / monthlySavingsCapacity);
  const progressPercent = Math.min(100, (currentSavings / totalNeeded) * 100);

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

  const milestones = [
    { month: 1, label: "Start Emergency Fund", amount: goals.applicationFees, icon: PiggyBank },
    { month: 3, label: "Application Fees Ready", amount: goals.applicationFees + goals.licensingCosts, icon: Target },
    { month: 6, label: "Insurance & Licensing", amount: goals.applicationFees + goals.licensingCosts + goals.insuranceDeposit, icon: Building2 },
    { month: 9, label: "Operating Reserve", amount: totalNeeded - goals.marketingBudget, icon: DollarSign },
    { month: 12, label: "Fully Funded", amount: totalNeeded, icon: CheckCircle2 },
  ];

  const creditTips = [
    { score: "750+", rate: "Prime rates (6-8%)", approval: "High approval odds", color: "text-emerald-500" },
    { score: "700-749", rate: "Good rates (8-12%)", approval: "Good approval odds", color: "text-green-500" },
    { score: "650-699", rate: "Fair rates (12-18%)", approval: "Moderate approval", color: "text-amber-500" },
    { score: "Below 650", rate: "High rates (18%+)", approval: "May need collateral", color: "text-red-500" },
  ];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-primary/20">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-base">6-12 Month Savings Plan</CardTitle>
                    {providerInfo && (
                      <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                        {providerInfo.shortLabel}
                      </Badge>
                    )}
                  </div>
                  <CardDescription>Build your launch fund with a personalized roadmap</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={(e) => { e.stopPropagation(); handleSpeak(); }}
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Audio overview</TooltipContent>
                </Tooltip>
                <ChevronDown className={cn("w-5 h-5 transition-transform", isOpen && "rotate-180")} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6">
            <Tabs defaultValue="calculator" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="calculator">Calculator</TabsTrigger>
                <TabsTrigger value="milestones">Milestones</TabsTrigger>
                <TabsTrigger value="credit">Credit Building</TabsTrigger>
              </TabsList>

              <TabsContent value="calculator" className="space-y-6 mt-4">
                {/* Current Progress */}
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Savings Progress</span>
                    <span className="text-sm text-muted-foreground">
                      ${currentSavings.toLocaleString()} / ${totalNeeded.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-2">
                    {progressPercent.toFixed(1)}% of goal reached
                  </p>
                </div>

                {/* Input Controls */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Current Savings</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="number"
                        value={currentSavings}
                        onChange={(e) => setCurrentSavings(Number(e.target.value))}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Monthly Savings Capacity</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="number"
                        value={monthlySavingsCapacity}
                        onChange={(e) => setMonthlySavingsCapacity(Number(e.target.value))}
                        className="pl-9"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Target Launch Timeline</label>
                    <Badge variant="secondary">{targetMonths} months</Badge>
                  </div>
                  <Slider
                    value={[targetMonths]}
                    onValueChange={([value]) => setTargetMonths(value)}
                    min={6}
                    max={18}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>6 months</span>
                    <span>18 months</span>
                  </div>
                </div>

                {/* Cost Breakdown */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Startup Cost Breakdown</h4>
                  {Object.entries(goals).map(([key, value]) => (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        <span className="font-mono">${value.toLocaleString()}</span>
                      </div>
                      <Slider
                        value={[value]}
                        onValueChange={([newValue]) => setGoals(prev => ({ ...prev, [key]: newValue }))}
                        min={0}
                        max={key === 'operatingReserve' ? 150000 : 20000}
                        step={500}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>

                {/* Result */}
                <div className={cn(
                  "p-4 rounded-lg border",
                  canMeetGoal ? "bg-emerald-500/10 border-emerald-500/30" : "bg-amber-500/10 border-amber-500/30"
                )}>
                  <div className="flex items-start gap-3">
                    {canMeetGoal ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">
                        {canMeetGoal 
                          ? "You're on track!" 
                          : "Timeline adjustment needed"}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Monthly savings needed: <strong>${monthlyRequired.toLocaleString()}</strong>
                      </p>
                      {!canMeetGoal && (
                        <p className="text-sm text-muted-foreground">
                          At your current rate, you'll reach your goal in <strong>{monthsNeeded} months</strong>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="milestones" className="space-y-4 mt-4">
                <p className="text-sm text-muted-foreground">
                  <Info className="w-4 h-4 inline mr-1" />
                  Track your progress through key financial milestones
                </p>
                <div className="relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
                  {milestones.map((milestone, index) => {
                    const reached = currentSavings >= milestone.amount;
                    const Icon = milestone.icon;
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative flex items-start gap-4 pb-6"
                      >
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center border-2 bg-background z-10",
                          reached ? "border-emerald-500 text-emerald-500" : "border-muted-foreground/30 text-muted-foreground"
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 pt-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{milestone.label}</span>
                            <Badge variant={reached ? "default" : "secondary"} className="text-xs">
                              Month {milestone.month}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Target: ${milestone.amount.toLocaleString()}
                          </p>
                          {reached && (
                            <Badge variant="outline" className="mt-1 text-emerald-500 border-emerald-500">
                              ✓ Reached
                            </Badge>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </TabsContent>

              <TabsContent value="credit" className="space-y-4 mt-4">
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h4 className="font-medium flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    Why Credit Matters
                  </h4>
                  <p className="text-sm text-muted-foreground mt-2">
                    Good credit opens doors to business lines of credit and lower-interest loans. 
                    Many lenders require 2+ years in business, but strong personal credit can help 
                    secure initial funding.
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Credit Score Impact on Lending</h4>
                  {creditTips.map((tip, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                      <div className={cn("font-bold text-lg w-20", tip.color)}>{tip.score}</div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{tip.rate}</p>
                        <p className="text-xs text-muted-foreground">{tip.approval}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Card className="bg-muted/30">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Credit Building Checklist</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Pay all bills on time (35% of score)
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Keep credit utilization below 30%
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Don't close old credit accounts
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Avoid new credit applications before launch
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Monitor your credit report for errors
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Consider a secured business credit card
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
