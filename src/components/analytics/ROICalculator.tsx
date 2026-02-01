import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calculator, DollarSign, Clock, TrendingUp, Users, 
  FileCheck, AlertTriangle, Zap, Download, PiggyBank,
  CheckCircle2, FlaskConical
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useDemo } from "@/contexts/DemoContext";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";

interface ROIInputs {
  staffCount: number;
  avgHourlyWage: number;
  turnoverRate: number;
  monthlyBillingVolume: number;
  denialRate: number;
  hoursOnCompliance: number;
  hoursOnBilling: number;
  hoursOnScheduling: number;
}

interface SavingsBreakdown {
  category: string;
  icon: React.ElementType;
  beforeHours: number;
  afterHours: number;
  monthlySavings: number;
  annualSavings: number;
  color: string;
}

export function ROICalculator() {
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode } = useDemo();
  const hasAccess = isDemoMode || hasFeatureAccess("roi_calculator") || ["growth", "professional", "agency", "enterprise"].includes(tier);
  
  const [inputs, setInputs] = useState<ROIInputs>({
    staffCount: 15,
    avgHourlyWage: 16.50,
    turnoverRate: 35,
    monthlyBillingVolume: 45000,
    denialRate: 8,
    hoursOnCompliance: 20,
    hoursOnBilling: 15,
    hoursOnScheduling: 10,
  });

  // Platform efficiency multipliers (based on industry data)
  const EFFICIENCY = {
    compliance: 0.6, // 40% reduction
    billing: 0.5, // 50% reduction
    scheduling: 0.7, // 30% reduction
    turnover: 0.75, // 25% reduction
    denials: 0.5, // 50% reduction in denials
  };

  const calculations = useMemo(() => {
    const adminHourlyRate = inputs.avgHourlyWage * 1.3; // Admin typically paid more
    
    // Time savings
    const complianceHoursSaved = inputs.hoursOnCompliance * (1 - EFFICIENCY.compliance);
    const billingHoursSaved = inputs.hoursOnBilling * (1 - EFFICIENCY.billing);
    const schedulingHoursSaved = inputs.hoursOnScheduling * (1 - EFFICIENCY.scheduling);
    const totalHoursSaved = complianceHoursSaved + billingHoursSaved + schedulingHoursSaved;
    
    // Dollar savings from time
    const monthlyTimeSavings = totalHoursSaved * 4 * adminHourlyRate; // 4 weeks
    
    // Turnover cost savings
    const annualSalary = inputs.avgHourlyWage * 2080;
    const turnoverCostPerEmployee = annualSalary * 0.6;
    const currentAnnualTurnoverCost = (inputs.turnoverRate / 100) * inputs.staffCount * turnoverCostPerEmployee;
    const newTurnoverRate = inputs.turnoverRate * EFFICIENCY.turnover;
    const newAnnualTurnoverCost = (newTurnoverRate / 100) * inputs.staffCount * turnoverCostPerEmployee;
    const turnoverSavings = (currentAnnualTurnoverCost - newAnnualTurnoverCost) / 12;
    
    // Billing recovery from reduced denials
    const currentDenials = inputs.monthlyBillingVolume * (inputs.denialRate / 100);
    const newDenials = currentDenials * EFFICIENCY.denials;
    const recoveredRevenue = currentDenials - newDenials;
    
    // Total
    const totalMonthlySavings = monthlyTimeSavings + turnoverSavings + recoveredRevenue;
    const totalAnnualSavings = totalMonthlySavings * 12;
    
    return {
      hoursSavedWeekly: totalHoursSaved,
      hoursSavedMonthly: totalHoursSaved * 4,
      monthlyTimeSavings,
      turnoverSavings,
      recoveredRevenue,
      totalMonthlySavings,
      totalAnnualSavings,
      newTurnoverRate,
      newDenialRate: inputs.denialRate * EFFICIENCY.denials,
      breakdown: [
        {
          category: "Compliance Management",
          icon: FileCheck,
          beforeHours: inputs.hoursOnCompliance,
          afterHours: inputs.hoursOnCompliance * EFFICIENCY.compliance,
          monthlySavings: complianceHoursSaved * 4 * adminHourlyRate,
          annualSavings: complianceHoursSaved * 4 * adminHourlyRate * 12,
          color: "text-blue-600",
        },
        {
          category: "Billing & Claims",
          icon: DollarSign,
          beforeHours: inputs.hoursOnBilling,
          afterHours: inputs.hoursOnBilling * EFFICIENCY.billing,
          monthlySavings: billingHoursSaved * 4 * adminHourlyRate + recoveredRevenue,
          annualSavings: (billingHoursSaved * 4 * adminHourlyRate + recoveredRevenue) * 12,
          color: "text-green-600",
        },
        {
          category: "Scheduling & EVV",
          icon: Clock,
          beforeHours: inputs.hoursOnScheduling,
          afterHours: inputs.hoursOnScheduling * EFFICIENCY.scheduling,
          monthlySavings: schedulingHoursSaved * 4 * adminHourlyRate,
          annualSavings: schedulingHoursSaved * 4 * adminHourlyRate * 12,
          color: "text-purple-600",
        },
        {
          category: "Staff Retention",
          icon: Users,
          beforeHours: 0,
          afterHours: 0,
          monthlySavings: turnoverSavings,
          annualSavings: turnoverSavings * 12,
          color: "text-amber-600",
        },
      ] as SavingsBreakdown[],
    };
  }, [inputs]);

  const updateInput = (key: keyof ROIInputs, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="growth"
        featureName="ROI Calculator"
        featureDescription="Quantify your platform savings with our comprehensive ROI calculator. Track time saved, reduced turnover costs, and recovered revenue."
        variant="card"
      />
    );
  }

  return (
    <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-green-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calculator className="h-5 w-5 text-emerald-600" />
          Platform ROI Calculator
          <Badge variant="secondary" className="ml-2">Your Savings</Badge>
        </CardTitle>
        <CardDescription>
          See how much time and money you're saving with the compliance platform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="results" className="space-y-4">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="results">Your Savings</TabsTrigger>
            <TabsTrigger value="inputs">Customize Inputs</TabsTrigger>
          </TabsList>

          <TabsContent value="results" className="space-y-4">
            {/* Hero Savings */}
            <div className="text-center p-6 rounded-xl bg-gradient-to-r from-emerald-500/10 to-green-500/5 border">
              <PiggyBank className="h-12 w-12 text-emerald-600 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-1">Estimated Annual Savings</p>
              <p className="text-4xl font-bold text-emerald-600">
                ${calculations.totalAnnualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="text-lg text-muted-foreground">
                ${calculations.totalMonthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/month
              </p>
              <div className="mt-4 flex items-center justify-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{Math.round(calculations.hoursSavedMonthly)} hrs/month saved</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span>{Math.round((1 - EFFICIENCY.turnover) * 100)}% lower turnover</span>
                </div>
              </div>
            </div>

            {/* Breakdown Cards */}
            <div className="grid gap-3">
              {calculations.breakdown.map((item) => (
                <div key={item.category} className="border rounded-lg p-4 bg-card">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <item.icon className={`h-5 w-5 ${item.color}`} />
                      <span className="font-medium text-sm">{item.category}</span>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      ${item.monthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo
                    </span>
                  </div>
                  
                  {item.beforeHours > 0 && (
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="line-through">{item.beforeHours} hrs/week</span>
                      <Zap className="h-4 w-4 text-amber-500" />
                      <span className="text-primary font-medium">{Math.round(item.afterHours)} hrs/week</span>
                    </div>
                  )}
                  
                  <p className="text-xs text-muted-foreground mt-1">
                    ${item.annualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/year
                  </p>
                </div>
              ))}
            </div>

            {/* Key Improvements */}
            <div className="border rounded-lg p-4 bg-muted/50">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                Key Improvements
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Turnover Rate</span>
                  <div className="flex items-center gap-2">
                    <span className="line-through text-red-500">{inputs.turnoverRate}%</span>
                    <span className="text-green-600 font-medium">{Math.round(calculations.newTurnoverRate)}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Denial Rate</span>
                  <div className="flex items-center gap-2">
                    <span className="line-through text-red-500">{inputs.denialRate}%</span>
                    <span className="text-green-600 font-medium">{Math.round(calculations.newDenialRate)}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Weekly Admin Hours</span>
                  <div className="flex items-center gap-2">
                    <span className="line-through text-red-500">
                      {inputs.hoursOnCompliance + inputs.hoursOnBilling + inputs.hoursOnScheduling}
                    </span>
                    <span className="text-green-600 font-medium">
                      {Math.round(
                        inputs.hoursOnCompliance * EFFICIENCY.compliance +
                        inputs.hoursOnBilling * EFFICIENCY.billing +
                        inputs.hoursOnScheduling * EFFICIENCY.scheduling
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Monthly Recovery</span>
                  <span className="text-green-600 font-medium">
                    +${calculations.recoveredRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            </div>

            <Button variant="outline" className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Export ROI Report (PDF)
            </Button>
          </TabsContent>

          <TabsContent value="inputs" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">Number of DSPs</Label>
                <Input
                  type="number"
                  value={inputs.staffCount}
                  onChange={(e) => updateInput("staffCount", parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Avg Hourly Wage ($)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={inputs.avgHourlyWage}
                  onChange={(e) => updateInput("avgHourlyWage", parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Current Turnover Rate (%)</Label>
                <Input
                  type="number"
                  value={inputs.turnoverRate}
                  onChange={(e) => updateInput("turnoverRate", parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Monthly Billing Volume ($)</Label>
                <Input
                  type="number"
                  value={inputs.monthlyBillingVolume}
                  onChange={(e) => updateInput("monthlyBillingVolume", parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Current Denial Rate (%)</Label>
                <Input
                  type="number"
                  value={inputs.denialRate}
                  onChange={(e) => updateInput("denialRate", parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Weekly Compliance Hours</Label>
                <Input
                  type="number"
                  value={inputs.hoursOnCompliance}
                  onChange={(e) => updateInput("hoursOnCompliance", parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Weekly Billing Hours</Label>
                <Input
                  type="number"
                  value={inputs.hoursOnBilling}
                  onChange={(e) => updateInput("hoursOnBilling", parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Weekly Scheduling Hours</Label>
                <Input
                  type="number"
                  value={inputs.hoursOnScheduling}
                  onChange={(e) => updateInput("hoursOnScheduling", parseInt(e.target.value) || 0)}
                />
              </div>
            </div>
            
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800 dark:text-amber-400">Industry Benchmarks</p>
                  <p className="text-amber-700 dark:text-amber-300 text-xs">
                    Savings estimates based on industry averages: 40% compliance time reduction, 
                    50% billing automation, 25% turnover improvement through better tools.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
