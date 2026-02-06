import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Calculator, DollarSign, TrendingUp, Users, Clock, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface CalcState {
  activeClients: number;
  avgMonthlyRetainer: number;
  auditPrepPackages: number;
  auditPrepFee: number;
  paidAssessments: number;
  assessmentFee: number;
  trainingBundles: number;
  trainingFee: number;
  hoursPerClient: number;
  operatingCostPct: number;
}

const defaultState: CalcState = {
  activeClients: 5,
  avgMonthlyRetainer: 3500,
  auditPrepPackages: 2,
  auditPrepFee: 5000,
  paidAssessments: 3,
  assessmentFee: 1500,
  trainingBundles: 1,
  trainingFee: 2500,
  hoursPerClient: 15,
  operatingCostPct: 20,
};

export function ConsultantCalculator() {
  const [calc, setCalc] = useState<CalcState>(defaultState);

  const update = (key: keyof CalcState, val: number) =>
    setCalc((prev) => ({ ...prev, [key]: val }));

  // Revenue calculations
  const monthlyRetainerRevenue = calc.activeClients * calc.avgMonthlyRetainer;
  const monthlyAuditRevenue = (calc.auditPrepPackages * calc.auditPrepFee) / 12;
  const monthlyAssessmentRevenue = (calc.paidAssessments * calc.assessmentFee) / 12;
  const monthlyTrainingRevenue = (calc.trainingBundles * calc.trainingFee) / 12;
  const totalMonthlyRevenue =
    monthlyRetainerRevenue + monthlyAuditRevenue + monthlyAssessmentRevenue + monthlyTrainingRevenue;
  const annualRevenue = totalMonthlyRevenue * 12;
  const operatingCosts = annualRevenue * (calc.operatingCostPct / 100);
  const netProfit = annualRevenue - operatingCosts;

  // Capacity
  const totalHoursPerMonth = calc.activeClients * calc.hoursPerClient;
  const utilizationRate = Math.min(100, Math.round((totalHoursPerMonth / 160) * 100));
  const effectiveHourlyRate =
    totalHoursPerMonth > 0 ? Math.round(totalMonthlyRevenue / totalHoursPerMonth) : 0;

  const summaryCards = [
    { label: "Monthly Revenue", value: `$${totalMonthlyRevenue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Annual Revenue", value: `$${annualRevenue.toLocaleString()}`, icon: TrendingUp, color: "text-cyan-400", bg: "bg-cyan-500/10" },
    { label: "Net Profit", value: `$${netProfit.toLocaleString()}`, icon: Target, color: "text-purple-400", bg: "bg-purple-500/10" },
    { label: "Effective $/hr", value: `$${effectiveHourlyRate}`, icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <CardContent className="pt-4 pb-3 px-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{card.label}</p>
                      <p className={cn("text-xl font-bold mt-0.5", card.color)}>{card.value}</p>
                    </div>
                    <div className={cn("p-2 rounded-lg", card.bg)}>
                      <Icon className={cn("h-5 w-5", card.color)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Revenue Inputs */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calculator className="h-5 w-5 text-cyan-400" />
              Revenue Streams
            </CardTitle>
            <CardDescription>Configure your consulting revenue model</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Retainer */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Monthly Retainer Clients</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[calc.activeClients]}
                  onValueChange={([v]) => update("activeClients", v)}
                  min={0} max={20} step={1}
                  className="flex-1"
                />
                <Badge variant="outline" className="w-10 justify-center">{calc.activeClients}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground whitespace-nowrap">Avg Retainer $</Label>
                <Input
                  type="number"
                  value={calc.avgMonthlyRetainer}
                  onChange={(e) => update("avgMonthlyRetainer", Number(e.target.value))}
                  className="h-8 text-sm"
                />
              </div>
              <p className="text-xs text-muted-foreground">= ${monthlyRetainerRevenue.toLocaleString()}/mo</p>
            </div>

            <Separator />

            {/* Audit Prep */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Audit Prep Packages / Year</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[calc.auditPrepPackages]}
                  onValueChange={([v]) => update("auditPrepPackages", v)}
                  min={0} max={12} step={1}
                  className="flex-1"
                />
                <Badge variant="outline" className="w-10 justify-center">{calc.auditPrepPackages}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground whitespace-nowrap">Fee per pkg $</Label>
                <Input
                  type="number"
                  value={calc.auditPrepFee}
                  onChange={(e) => update("auditPrepFee", Number(e.target.value))}
                  className="h-8 text-sm"
                />
              </div>
            </div>

            <Separator />

            {/* Assessments */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Paid Assessments / Year</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[calc.paidAssessments]}
                  onValueChange={([v]) => update("paidAssessments", v)}
                  min={0} max={24} step={1}
                  className="flex-1"
                />
                <Badge variant="outline" className="w-10 justify-center">{calc.paidAssessments}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground whitespace-nowrap">Fee each $</Label>
                <Input
                  type="number"
                  value={calc.assessmentFee}
                  onChange={(e) => update("assessmentFee", Number(e.target.value))}
                  className="h-8 text-sm"
                />
              </div>
            </div>

            <Separator />

            {/* Training */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Training Bundles / Year</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[calc.trainingBundles]}
                  onValueChange={([v]) => update("trainingBundles", v)}
                  min={0} max={12} step={1}
                  className="flex-1"
                />
                <Badge variant="outline" className="w-10 justify-center">{calc.trainingBundles}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground whitespace-nowrap">Fee each $</Label>
                <Input
                  type="number"
                  value={calc.trainingFee}
                  onChange={(e) => update("trainingFee", Number(e.target.value))}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Capacity & Profitability */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-400" />
              Capacity & Profitability
            </CardTitle>
            <CardDescription>Understand your time investment vs returns</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Hours per Client / Month</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[calc.hoursPerClient]}
                  onValueChange={([v]) => update("hoursPerClient", v)}
                  min={1} max={40} step={1}
                  className="flex-1"
                />
                <Badge variant="outline" className="w-10 justify-center">{calc.hoursPerClient}</Badge>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium">Operating Cost %</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[calc.operatingCostPct]}
                  onValueChange={([v]) => update("operatingCostPct", v)}
                  min={5} max={50} step={1}
                  className="flex-1"
                />
                <Badge variant="outline" className="w-12 justify-center">{calc.operatingCostPct}%</Badge>
              </div>
            </div>

            <Separator />

            {/* Metrics */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Hours / Month</span>
                <span className="font-semibold">{totalHoursPerMonth}h</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Utilization (of 160h)</span>
                <span className={cn("font-semibold", utilizationRate > 85 ? "text-red-500" : utilizationRate > 70 ? "text-amber-500" : "text-emerald-500")}>
                  {utilizationRate}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Effective Hourly Rate</span>
                <span className="font-semibold text-cyan-400">${effectiveHourlyRate}/hr</span>
              </div>

              <Separator />

              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Annual Operating Costs</span>
                <span className="font-semibold text-red-400">-${operatingCosts.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Annual Net Profit</span>
                <span className="text-lg font-bold text-emerald-400">${netProfit.toLocaleString()}</span>
              </div>
            </div>

            <Separator />

            {/* Revenue Breakdown */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Revenue Breakdown (Monthly)</p>
              {[
                { label: "Retainers", value: monthlyRetainerRevenue, color: "bg-cyan-500" },
                { label: "Audit Prep", value: monthlyAuditRevenue, color: "bg-purple-500" },
                { label: "Assessments", value: monthlyAssessmentRevenue, color: "bg-amber-500" },
                { label: "Training", value: monthlyTrainingRevenue, color: "bg-emerald-500" },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{item.label}</span>
                    <span className="font-medium">${Math.round(item.value).toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", item.color)}
                      style={{ width: `${totalMonthlyRevenue > 0 ? (item.value / totalMonthlyRevenue) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
