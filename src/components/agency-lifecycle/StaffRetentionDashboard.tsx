import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, TrendingDown, TrendingUp, DollarSign, Clock, 
  Award, Heart, Lightbulb, Calculator, AlertTriangle, Brain,
  Briefcase, BarChart3, Scale
} from "lucide-react";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { KnowledgeLossCalculator } from "./KnowledgeLossCalculator";
import { PositionTemplateLibrary } from "./PositionTemplateLibrary";
import { SalaryBenchmarkCalculator } from "./SalaryBenchmarkCalculator";
import { CompetitorOfferComparison } from "./CompetitorOfferComparison";

interface RetentionMetric {
  label: string;
  value: number;
  benchmark: number;
  unit: string;
  isPercentage?: boolean;
  higherIsBetter?: boolean;
}

const RETENTION_STRATEGIES = [
  {
    category: "Compensation",
    icon: DollarSign,
    color: "text-green-600",
    strategies: [
      { name: "Competitive base pay", impact: "High", cost: "High" },
      { name: "Performance bonuses", impact: "High", cost: "Medium" },
      { name: "Retention bonuses (1-year)", impact: "Medium", cost: "Medium" },
      { name: "Shift differentials", impact: "Medium", cost: "Low" },
    ],
  },
  {
    category: "Work-Life Balance",
    icon: Heart,
    color: "text-pink-600",
    strategies: [
      { name: "Flexible scheduling", impact: "High", cost: "Low" },
      { name: "PTO increases at tenure milestones", impact: "Medium", cost: "Low" },
      { name: "Self-scheduling options", impact: "High", cost: "Low" },
      { name: "Remote work for admin tasks", impact: "Medium", cost: "Low" },
    ],
  },
  {
    category: "Career Development",
    icon: Award,
    color: "text-purple-600",
    strategies: [
      { name: "Certification reimbursement", impact: "High", cost: "Medium" },
      { name: "Leadership training programs", impact: "High", cost: "Medium" },
      { name: "Clear advancement pathways", impact: "High", cost: "Low" },
      { name: "Mentorship programs", impact: "Medium", cost: "Low" },
    ],
  },
  {
    category: "Recognition",
    icon: Lightbulb,
    color: "text-amber-600",
    strategies: [
      { name: "Employee of the month", impact: "Medium", cost: "Low" },
      { name: "Peer recognition programs", impact: "Medium", cost: "Low" },
      { name: "Years of service awards", impact: "Low", cost: "Low" },
      { name: "Client feedback sharing", impact: "Medium", cost: "Low" },
    ],
  },
];

export function StaffRetentionDashboard() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("staff_retention_dashboard");

  const [metrics, setMetrics] = useState<RetentionMetric[]>([
    { label: "Annual Turnover Rate", value: 35, benchmark: 25, unit: "%", isPercentage: true, higherIsBetter: false },
    { label: "Avg. Tenure (months)", value: 18, benchmark: 24, unit: "mo", higherIsBetter: true },
    { label: "90-Day Retention", value: 70, benchmark: 85, unit: "%", isPercentage: true, higherIsBetter: true },
    { label: "Employee Satisfaction", value: 3.5, benchmark: 4.2, unit: "/5", higherIsBetter: true },
  ]);

  const [staffCount, setStaffCount] = useState(10);
  const [avgHourlyWage, setAvgHourlyWage] = useState(16);

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="professional"
        featureName="Staff Retention Analytics Dashboard"
        featureDescription="Track turnover metrics, calculate replacement costs, and access evidence-based retention strategies for DSPs."
        variant="card"
      />
    );
  }

  // Calculate turnover cost (industry standard: 50-75% of annual salary for DSPs)
  const annualSalary = avgHourlyWage * 2080; // 40 hrs * 52 weeks
  const turnoverCostPerEmployee = annualSalary * 0.6; // 60% of annual salary
  const annualTurnoverCost = (metrics[0].value / 100) * staffCount * turnoverCostPerEmployee;

  const updateMetric = (index: number, value: number) => {
    setMetrics(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], value };
      return updated;
    });
  };

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="h-5 w-5 text-purple-600" />
          Staff Retention Analytics
          <Badge variant="secondary" className="ml-2">Professional</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track retention metrics and access evidence-based strategies for DSP workforce
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="metrics" className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full">
            <TabsTrigger value="metrics" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Metrics</TabsTrigger>
            <TabsTrigger value="cost" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Cost Calc</TabsTrigger>
            <TabsTrigger value="knowledge" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Knowledge</TabsTrigger>
            <TabsTrigger value="positions" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Positions</TabsTrigger>
            <TabsTrigger value="benchmark" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Benchmark</TabsTrigger>
            <TabsTrigger value="competitor" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Compete</TabsTrigger>
            <TabsTrigger value="strategies" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px]">Strategies</TabsTrigger>
          </TabsList>

          <TabsContent value="metrics" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {metrics.map((metric, idx) => {
                const isGood = metric.higherIsBetter 
                  ? metric.value >= metric.benchmark
                  : metric.value <= metric.benchmark;
                const percentOfBenchmark = metric.higherIsBetter
                  ? (metric.value / metric.benchmark) * 100
                  : (metric.benchmark / metric.value) * 100;

                return (
                  <div key={idx} className="border rounded-lg p-3 bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">{metric.label}</span>
                      {isGood ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                    <div className="flex items-baseline gap-1">
                      <Input
                        type="number"
                        value={metric.value}
                        onChange={(e) => updateMetric(idx, parseFloat(e.target.value) || 0)}
                        className="w-20 h-8 text-lg font-bold"
                      />
                      <span className="text-sm text-muted-foreground">{metric.unit}</span>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>vs. Benchmark: {metric.benchmark}{metric.unit}</span>
                        <span className={isGood ? "text-green-600" : "text-red-600"}>
                          {Math.round(percentOfBenchmark)}%
                        </span>
                      </div>
                      <Progress 
                        value={Math.min(percentOfBenchmark, 100)} 
                        className="h-1.5"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800 dark:text-amber-400">Industry Context</p>
                  <p className="text-amber-700 dark:text-amber-300 text-xs">
                    I/DD industry averages 40-60% annual turnover. Agencies under 25% are considered "high retention."
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="cost" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Number of Staff</label>
                <Input
                  type="number"
                  value={staffCount}
                  onChange={(e) => setStaffCount(parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Avg. Hourly Wage ($)</label>
                <Input
                  type="number"
                  value={avgHourlyWage}
                  onChange={(e) => setAvgHourlyWage(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-gradient-to-r from-red-500/10 to-orange-500/10">
              <div className="flex items-center gap-2 mb-3">
                <Calculator className="h-5 w-5 text-red-600" />
                <span className="font-medium">Annual Turnover Cost</span>
              </div>
              <p className="text-3xl font-bold text-red-600">
                ${annualTurnoverCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Based on {metrics[0].value}% turnover × {staffCount} staff × ${turnoverCostPerEmployee.toLocaleString()} per replacement
              </p>
            </div>

            <div className="border rounded-lg p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span className="font-medium">Potential Savings</span>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                If you reduce turnover from {metrics[0].value}% to benchmark ({metrics[0].benchmark}%):
              </p>
              <p className="text-2xl font-bold text-green-600">
                ${((metrics[0].value - metrics[0].benchmark) / 100 * staffCount * turnoverCostPerEmployee).toLocaleString(undefined, { maximumFractionDigits: 0 })}/year
              </p>
            </div>
          </TabsContent>

          <TabsContent value="knowledge">
            <KnowledgeLossCalculator />
          </TabsContent>

          <TabsContent value="positions">
            <PositionTemplateLibrary />
          </TabsContent>

          <TabsContent value="benchmark">
            <SalaryBenchmarkCalculator />
          </TabsContent>

          <TabsContent value="competitor">
            <CompetitorOfferComparison />
          </TabsContent>

          <TabsContent value="strategies" className="space-y-4">
            {RETENTION_STRATEGIES.map((category, idx) => (
              <div key={idx} className="border rounded-lg p-3 bg-card">
                <div className="flex items-center gap-2 mb-3">
                  <category.icon className={`h-5 w-5 ${category.color}`} />
                  <span className="font-medium">{category.category}</span>
                </div>
                <div className="space-y-2">
                  {category.strategies.map((strategy, sIdx) => (
                    <div 
                      key={sIdx}
                      className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded"
                    >
                      <span>{strategy.name}</span>
                      <div className="flex gap-2">
                        <Badge variant="outline" className={
                          strategy.impact === "High" ? "border-green-500 text-green-600" :
                          strategy.impact === "Medium" ? "border-amber-500 text-amber-600" :
                          "border-slate-500 text-slate-600"
                        }>
                          {strategy.impact} Impact
                        </Badge>
                        <Badge variant="outline" className={
                          strategy.cost === "Low" ? "border-green-500 text-green-600" :
                          strategy.cost === "Medium" ? "border-amber-500 text-amber-600" :
                          "border-red-500 text-red-600"
                        }>
                          {strategy.cost} Cost
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
