import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { FileText, TrendingUp, AlertTriangle, DollarSign, BarChart3 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function BankStatementAnalyzer() {
  const [months, setMonths] = useState(6);
  const [avgDailyBalance, setAvgDailyBalance] = useState(28000);
  const [monthlyDeposits, setMonthlyDeposits] = useState(52000);
  const [depositVolatility, setDepositVolatility] = useState(18);
  const [nsfCount, setNsfCount] = useState(1);
  const [negativeBalanceDays, setNegativeBalanceDays] = useState(0);

  // Calculate Bank Health Score (0-100)
  const balanceScore = Math.min(30, (avgDailyBalance / 50000) * 30);
  const depositScore = Math.min(25, (monthlyDeposits / 80000) * 25);
  const volatilityScore = Math.max(0, 20 - depositVolatility * 0.8);
  const nsfScore = Math.max(0, 15 - nsfCount * 5);
  const negDayScore = Math.max(0, 10 - negativeBalanceDays * 2);
  const healthScore = Math.round(balanceScore + depositScore + volatilityScore + nsfScore + negDayScore);

  const getColor = (s: number) => s >= 75 ? "text-emerald-400" : s >= 50 ? "text-amber-400" : "text-red-400";
  const getGradient = (s: number) => s >= 75 ? "from-emerald-500/10 to-green-500/10" : s >= 50 ? "from-amber-500/10 to-yellow-500/10" : "from-red-500/10 to-rose-500/10";
  const getBorder = (s: number) => s >= 75 ? "border-emerald-500/20" : s >= 50 ? "border-amber-500/20" : "border-red-500/20";
  const getLabel = (s: number) => s >= 75 ? "Strong" : s >= 50 ? "Fair" : "Needs Improvement";

  // Simulated monthly trend
  const trendData = Array.from({ length: months }, (_, i) => {
    const variance = (Math.random() - 0.5) * depositVolatility * 500;
    return {
      month: `Mo ${i + 1}`,
      balance: Math.max(0, avgDailyBalance + variance),
      deposits: Math.max(0, monthlyDeposits + variance * 1.5),
    };
  });

  const alerts = [];
  if (nsfCount > 0) alerts.push(`${nsfCount} NSF/overdraft occurrence(s) detected — lenders view this negatively`);
  if (depositVolatility > 25) alerts.push("High deposit volatility may indicate unstable revenue streams");
  if (avgDailyBalance < 10000) alerts.push("Average daily balance below $10K — build cash reserves");
  if (negativeBalanceDays > 0) alerts.push(`${negativeBalanceDays} negative balance day(s) — critical red flag for lenders`);

  return (
    <div className="space-y-6">
      {/* Health Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`${getBorder(healthScore)} bg-gradient-to-br ${getGradient(healthScore)}`}>
          <CardContent className="pt-8 text-center space-y-3">
            <div className={`flex h-14 w-14 mx-auto items-center justify-center rounded-2xl ${healthScore >= 75 ? "bg-emerald-500/20" : healthScore >= 50 ? "bg-amber-500/20" : "bg-red-500/20"}`}>
              <BarChart3 className={`h-7 w-7 ${getColor(healthScore)}`} />
            </div>
            <div className={`text-5xl font-bold ${getColor(healthScore)}`}>{healthScore}</div>
            <p className="text-xs text-muted-foreground">Bank Health Score</p>
            <Badge variant="outline" className={getColor(healthScore)}>{getLabel(healthScore)}</Badge>
            <Progress value={healthScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-sm">Score Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Average Daily Balance", score: balanceScore, max: 30 },
              { label: "Monthly Deposits", score: depositScore, max: 25 },
              { label: "Revenue Stability", score: volatilityScore, max: 20 },
              { label: "NSF/Overdraft History", score: nsfScore, max: 15 },
              { label: "Negative Balance Days", score: negDayScore, max: 10 },
            ].map((factor) => (
              <div key={factor.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{factor.label}</span>
                  <span className="text-muted-foreground">{Math.round(factor.score)}/{factor.max}</span>
                </div>
                <Progress value={(factor.score / factor.max) * 100} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {alerts.map((alert, i) => (
        <Card key={i} className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="py-3 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
            <p className="text-sm">{alert}</p>
          </CardContent>
        </Card>
      ))}

      {/* Trend Chart */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Balance & Deposit Trends ({months}-Month View)</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="balGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
              <Area type="monotone" dataKey="balance" name="Avg Balance" stroke="hsl(var(--primary))" fill="url(#balGradient)" strokeWidth={2} />
              <Area type="monotone" dataKey="deposits" name="Deposits" stroke="hsl(142, 71%, 45%)" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Inputs */}
      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="h-4 w-4 text-emerald-400" /> Statement Data</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Avg Daily Balance ($)</Label>
              <Input type="number" value={avgDailyBalance} onChange={(e) => setAvgDailyBalance(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">Monthly Deposits ($)</Label>
              <Input type="number" value={monthlyDeposits} onChange={(e) => setMonthlyDeposits(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">NSF/Overdraft Count</Label>
              <Input type="number" value={nsfCount} onChange={(e) => setNsfCount(Number(e.target.value) || 0)} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <Label>Deposit Volatility (%)</Label>
              <span className="text-muted-foreground">{depositVolatility}%</span>
            </div>
            <Slider value={[depositVolatility]} max={50} step={1} onValueChange={([v]) => setDepositVolatility(v)} />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <Label>Statement Months</Label>
              <span className="text-muted-foreground">{months} months</span>
            </div>
            <Slider value={[months]} min={3} max={12} step={1} onValueChange={([v]) => setMonths(v)} />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <Label>Negative Balance Days</Label>
              <span className="text-muted-foreground">{negativeBalanceDays}</span>
            </div>
            <Slider value={[negativeBalanceDays]} max={30} step={1} onValueChange={([v]) => setNegativeBalanceDays(v)} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
