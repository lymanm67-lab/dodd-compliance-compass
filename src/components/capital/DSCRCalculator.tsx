import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calculator, AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const DSCR_BENCHMARKS = [
  { label: "Below 1.0", interpretation: "Cannot cover debt — high risk of default", color: "text-red-400", bg: "bg-red-500/10" },
  { label: "1.0 – 1.19", interpretation: "Barely covering debt — very tight margin", color: "text-orange-400", bg: "bg-orange-500/10" },
  { label: "1.2 – 1.5", interpretation: "Healthy coverage — meets most lender requirements", color: "text-amber-400", bg: "bg-amber-500/10" },
  { label: "Above 1.5", interpretation: "Strong coverage — attractive to lenders", color: "text-emerald-400", bg: "bg-emerald-500/10" },
];

export function DSCRCalculator() {
  const [monthlyRevenue, setMonthlyRevenue] = useState(45000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(32000);
  const [monthlyDebtPayments, setMonthlyDebtPayments] = useState(8000);

  const noi = monthlyRevenue - monthlyExpenses;
  const annualNOI = noi * 12;
  const annualDebt = monthlyDebtPayments * 12;
  const dscr = annualDebt > 0 ? annualNOI / annualDebt : 0;

  const getColor = (d: number) =>
    d >= 1.5 ? "text-emerald-400" : d >= 1.2 ? "text-amber-400" : d >= 1.0 ? "text-orange-400" : "text-red-400";
  const getGradient = (d: number) =>
    d >= 1.5 ? "from-emerald-500/10 to-green-500/10" : d >= 1.2 ? "from-amber-500/10 to-yellow-500/10" : "from-red-500/10 to-rose-500/10";
  const getBorder = (d: number) =>
    d >= 1.5 ? "border-emerald-500/20" : d >= 1.2 ? "border-amber-500/20" : "border-red-500/20";
  const getLabel = (d: number) =>
    d >= 1.5 ? "Strong" : d >= 1.2 ? "Healthy" : d >= 1.0 ? "Tight" : "High Risk";

  // Scenario data
  const scenarios = [
    { name: "Current", noi: noi, debt: monthlyDebtPayments, dscr },
    { name: "+10% Revenue", noi: monthlyRevenue * 1.1 - monthlyExpenses, debt: monthlyDebtPayments, dscr: (monthlyRevenue * 1.1 - monthlyExpenses) * 12 / annualDebt },
    { name: "-10% Expenses", noi: monthlyRevenue - monthlyExpenses * 0.9, debt: monthlyDebtPayments, dscr: (monthlyRevenue - monthlyExpenses * 0.9) * 12 / annualDebt },
    { name: "Pay Off 25% Debt", noi: noi, debt: monthlyDebtPayments * 0.75, dscr: annualNOI / (annualDebt * 0.75) },
  ].filter((s) => isFinite(s.dscr));

  return (
    <div className="space-y-6">
      {/* DSCR Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`${getBorder(dscr)} bg-gradient-to-br ${getGradient(dscr)}`}>
          <CardContent className="pt-8 text-center space-y-3">
            <div className={`flex h-14 w-14 mx-auto items-center justify-center rounded-2xl ${dscr >= 1.2 ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
              <Calculator className={`h-7 w-7 ${getColor(dscr)}`} />
            </div>
            <div className={`text-5xl font-bold ${getColor(dscr)}`}>{dscr.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Debt Service Coverage Ratio</p>
            <Badge variant="outline" className={getColor(dscr)}>{getLabel(dscr)}</Badge>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-sm">Financial Inputs</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs">Monthly Revenue ($)</Label>
                <Input type="number" value={monthlyRevenue} onChange={(e) => setMonthlyRevenue(Number(e.target.value) || 0)} />
              </div>
              <div>
                <Label className="text-xs">Monthly Operating Expenses ($)</Label>
                <Input type="number" value={monthlyExpenses} onChange={(e) => setMonthlyExpenses(Number(e.target.value) || 0)} />
              </div>
              <div>
                <Label className="text-xs">Monthly Debt Payments ($)</Label>
                <Input type="number" value={monthlyDebtPayments} onChange={(e) => setMonthlyDebtPayments(Number(e.target.value) || 0)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center text-xs border-t pt-4">
              <div>
                <p className="text-muted-foreground">Net Operating Income</p>
                <p className={`font-semibold text-lg ${noi >= 0 ? "text-emerald-400" : "text-red-400"}`}>${noi.toLocaleString()}/mo</p>
              </div>
              <div>
                <p className="text-muted-foreground">Annual NOI</p>
                <p className="font-semibold text-lg">${annualNOI.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Annual Debt Service</p>
                <p className="font-semibold text-lg">${annualDebt.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DSCR Benchmarks */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {DSCR_BENCHMARKS.map((b) => (
          <Card key={b.label} className={`${b.bg} border-border/50`}>
            <CardContent className="pt-4 text-center">
              <div className={`text-sm font-bold ${b.color}`}>{b.label}</div>
              <p className="text-[10px] text-muted-foreground mt-1">{b.interpretation}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Scenario Analysis */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Scenario Analysis</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={scenarios}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} domain={[0, 'auto']} />
              <Tooltip formatter={(v: number) => v.toFixed(2)} />
              <ReferenceLine y={1.25} stroke="hsl(var(--primary))" strokeDasharray="3 3" label={{ value: "Target 1.25", position: "right", fontSize: 10 }} />
              <Bar dataKey="dscr" name="DSCR" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card>
        <CardHeader><CardTitle className="text-sm">How to Improve DSCR</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[
            "Increase revenue through higher billing utilization or expanded services",
            "Reduce operating expenses — audit vendor contracts and eliminate waste",
            "Refinance debt at lower interest rates to reduce monthly payments",
            "Pay off short-term high-interest debt to lower total debt service",
            "Build cash reserves to demonstrate financial stability to lenders",
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span>{tip}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
