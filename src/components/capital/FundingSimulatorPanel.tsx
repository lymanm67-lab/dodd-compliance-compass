import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from "recharts";

const fundingOptions = [
  { id: "factoring", label: "Receivable Factoring", rateRange: "2-5%", timeframe: "1-3 days", description: "Sell your Medicaid receivables at a discount for immediate cash", rateAvg: 0.035 },
  { id: "bridge", label: "Payroll Bridge Loan", rateRange: "8-15% APR", timeframe: "1-2 weeks", description: "Short-term loan to cover payroll gaps between reimbursements", rateAvg: 0.12 },
  { id: "working-capital", label: "Working Capital Loan", rateRange: "7-25% APR", timeframe: "1-4 weeks", description: "General purpose funding for operating expenses", rateAvg: 0.15 },
  { id: "equipment", label: "Equipment Financing", rateRange: "5-12% APR", timeframe: "2-6 weeks", description: "Lease or finance vehicles, technology, and facility equipment", rateAvg: 0.08 },
];

const OPTION_COLORS = ["hsl(267, 84%, 60%)", "hsl(210, 70%, 55%)", "hsl(38, 92%, 50%)", "hsl(142, 71%, 45%)"];

export function FundingSimulatorPanel() {
  const [selectedOption, setSelectedOption] = useState("factoring");
  const [amount, setAmount] = useState(50000);
  const [currentCash, setCurrentCash] = useState(85000);
  const [biweeklyPayroll, setBiweeklyPayroll] = useState(12000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(8000);

  const option = fundingOptions.find((o) => o.id === selectedOption)!;

  const dailyBurn = (biweeklyPayroll / 14) + (monthlyExpenses / 30);
  const currentRunway = dailyBurn > 0 ? Math.floor(currentCash / dailyBurn) : 0;
  const newRunway = dailyBurn > 0 ? Math.floor((currentCash + amount) / dailyBurn) : 0;
  const runwayGain = newRunway - currentRunway;

  const getCost = (opt: typeof fundingOptions[0]) =>
    opt.id === "factoring" ? amount * opt.rateAvg : amount * opt.rateAvg / 12;

  const estimatedCost = getCost(option);

  // Comparison chart data
  const comparisonData = fundingOptions.map((opt) => {
    const cost = getCost(opt);
    const runway = dailyBurn > 0 ? Math.floor((currentCash + amount) / dailyBurn) : 0;
    return { name: opt.label.split(" ")[0], cost: Math.round(cost), runway, netReserve: Math.round(currentCash + amount - cost) };
  });

  // Cash flow projection over 6 months
  const projectionData = Array.from({ length: 7 }, (_, month) => {
    const noFunding = Math.max(0, currentCash - dailyBurn * 30 * month);
    const withFunding = Math.max(0, currentCash + amount - estimatedCost * month - dailyBurn * 30 * month);
    return { month: `M${month}`, noFunding: Math.round(noFunding), withFunding: Math.round(withFunding) };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Funding Options */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Calculator className="h-4 w-4 text-violet-400" />
              Funding Scenario
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs">Funding Type</Label>
              <Select value={selectedOption} onValueChange={setSelectedOption}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {fundingOptions.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded">{option.description}</div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-muted-foreground">Rate Range:</span> <Badge variant="outline">{option.rateRange}</Badge></div>
              <div><span className="text-muted-foreground">Timeframe:</span> <Badge variant="outline">{option.timeframe}</Badge></div>
            </div>
            <div>
              <Label className="text-xs">Funding Amount ($)</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">Current Cash Reserves ($)</Label>
              <Input type="number" value={currentCash} onChange={(e) => setCurrentCash(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">Biweekly Payroll ($)</Label>
              <Input type="number" value={biweeklyPayroll} onChange={(e) => setBiweeklyPayroll(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">Monthly Expenses ($)</Label>
              <Input type="number" value={monthlyExpenses} onChange={(e) => setMonthlyExpenses(Number(e.target.value) || 0)} />
            </div>
          </CardContent>
        </Card>

        {/* Impact Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              Impact Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-4">
                <div>
                  <div className="text-3xl font-bold text-muted-foreground">{currentRunway}</div>
                  <div className="text-xs text-muted-foreground">Current Days</div>
                </div>
                <ArrowRight className="h-6 w-6 text-primary" />
                <div>
                  <div className={`text-3xl font-bold ${newRunway >= 60 ? "text-green-400" : newRunway >= 30 ? "text-amber-400" : "text-red-400"}`}>{newRunway}</div>
                  <div className="text-xs text-muted-foreground">With Funding</div>
                </div>
              </div>
              <Badge variant="outline" className="mt-3 text-green-400">+{runwayGain} days runway</Badge>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cash Position After Funding</span>
                <span className="font-semibold">${(currentCash + amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Monthly Cost</span>
                <span className="font-semibold text-amber-400">${estimatedCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Net Operating Reserve</span>
                <span className="font-semibold">${(currentCash + amount - estimatedCost).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow Projection */}
      <Card>
        <CardHeader><CardTitle className="text-sm">6-Month Cash Flow Projection</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={projectionData}>
              <defs>
                <linearGradient id="fundedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="unfundedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
              <Area type="monotone" dataKey="withFunding" name="With Funding" stroke="hsl(142, 71%, 45%)" fill="url(#fundedGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="noFunding" name="No Funding" stroke="hsl(0, 84%, 60%)" fill="url(#unfundedGrad)" strokeWidth={2} strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cost Comparison Chart */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Monthly Cost Comparison</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
              <Bar dataKey="cost" name="Monthly Cost" radius={[4, 4, 0, 0]}>
                {comparisonData.map((_, i) => <Cell key={i} fill={OPTION_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* All Options Comparison */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Compare All Options</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {fundingOptions.map((opt) => (
              <div
                key={opt.id}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${opt.id === selectedOption ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
                onClick={() => setSelectedOption(opt.id)}
              >
                <div className="font-medium text-sm">{opt.label}</div>
                <div className="text-xs text-muted-foreground mt-1">{opt.rateRange}</div>
                <div className="text-xs text-muted-foreground">{opt.timeframe}</div>
                <div className="text-xs font-semibold mt-2 text-primary">
                  ~${getCost(opt).toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
