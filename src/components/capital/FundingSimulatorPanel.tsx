import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp, ArrowRight } from "lucide-react";

const fundingOptions = [
  { id: "factoring", label: "Receivable Factoring", rateRange: "2-5%", timeframe: "1-3 days", description: "Sell your Medicaid receivables at a discount for immediate cash" },
  { id: "bridge", label: "Payroll Bridge Loan", rateRange: "8-15% APR", timeframe: "1-2 weeks", description: "Short-term loan to cover payroll gaps between reimbursements" },
  { id: "working-capital", label: "Working Capital Loan", rateRange: "7-25% APR", timeframe: "1-4 weeks", description: "General purpose funding for operating expenses" },
  { id: "equipment", label: "Equipment Financing", rateRange: "5-12% APR", timeframe: "2-6 weeks", description: "Lease or finance vehicles, technology, and facility equipment" },
];

export function FundingSimulatorPanel() {
  const [selectedOption, setSelectedOption] = useState("factoring");
  const [amount, setAmount] = useState(50000);
  const [currentCash, setCurrentCash] = useState(85000);
  const [biweeklyPayroll, setBiweeklyPayroll] = useState(12000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(8000);

  const option = fundingOptions.find((o) => o.id === selectedOption)!;

  // Simulate impact
  const dailyBurn = (biweeklyPayroll / 14) + (monthlyExpenses / 30);
  const currentRunway = dailyBurn > 0 ? Math.floor(currentCash / dailyBurn) : 0;
  const newRunway = dailyBurn > 0 ? Math.floor((currentCash + amount) / dailyBurn) : 0;
  const runwayGain = newRunway - currentRunway;

  const estimatedCost = selectedOption === "factoring"
    ? amount * 0.035
    : selectedOption === "bridge"
    ? amount * 0.12 / 12
    : selectedOption === "working-capital"
    ? amount * 0.15 / 12
    : amount * 0.08 / 12;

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

      {/* All Options Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Compare All Options</CardTitle>
        </CardHeader>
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
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
