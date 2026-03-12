import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Clock, AlertTriangle, DollarSign } from "lucide-react";

export function PayrollRunwayPanel() {
  const [cashReserves, setCashReserves] = useState(85000);
  const [biweeklyPayroll, setBiweeklyPayroll] = useState(12000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(8000);

  const dailyBurn = (biweeklyPayroll / 14) + (monthlyExpenses / 30);
  const runwayDays = dailyBurn > 0 ? Math.floor(cashReserves / dailyBurn) : 0;

  const statusColor = runwayDays >= 60 ? "text-green-400" : runwayDays >= 30 ? "text-amber-400" : "text-red-400";
  const statusBg = runwayDays >= 60 ? "bg-green-500/10 border-green-500/30" : runwayDays >= 30 ? "bg-amber-500/10 border-amber-500/30" : "bg-red-500/10 border-red-500/30";
  const statusLabel = runwayDays >= 60 ? "Healthy" : runwayDays >= 30 ? "Caution" : "Critical";
  const progressValue = Math.min(100, (runwayDays / 90) * 100);

  const alerts = [];
  if (runwayDays < 30) alerts.push("Payroll runway is critically low — secure bridge funding immediately");
  if (runwayDays < 60 && runwayDays >= 30) alerts.push("Payroll runway entering caution zone — review receivables timeline");

  return (
    <div className="space-y-6">
      {/* Runway Display */}
      <Card className={`border ${statusBg}`}>
        <CardContent className="pt-8 text-center">
          <Clock className={`h-12 w-12 mx-auto mb-3 ${statusColor}`} />
          <div className={`text-6xl font-bold ${statusColor}`}>{runwayDays}</div>
          <div className="text-sm text-muted-foreground mt-1">Days of Payroll Coverage</div>
          <Badge variant="outline" className={`mt-3 ${statusColor}`}>{statusLabel}</Badge>
          <Progress value={progressValue} className="mt-6 max-w-md mx-auto" />
          <div className="flex justify-between text-xs text-muted-foreground mt-2 max-w-md mx-auto">
            <span>0 days</span>
            <span className="text-red-400">30d</span>
            <span className="text-amber-400">60d</span>
            <span className="text-green-400">90d+</span>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      {alerts.map((alert, i) => (
        <Alert key={i} className="border-red-500/30 bg-red-500/5">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <AlertDescription className="text-sm">{alert}</AlertDescription>
        </Alert>
      ))}

      {/* Input Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-emerald-400" />
            Financial Inputs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Current Cash Reserves ($)</Label>
              <Input type="number" value={cashReserves} onChange={(e) => setCashReserves(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">Biweekly Payroll ($)</Label>
              <Input type="number" value={biweeklyPayroll} onChange={(e) => setBiweeklyPayroll(Number(e.target.value) || 0)} />
            </div>
            <div>
              <Label className="text-xs">Monthly Operating Expenses ($)</Label>
              <Input type="number" value={monthlyExpenses} onChange={(e) => setMonthlyExpenses(Number(e.target.value) || 0)} />
            </div>
          </div>
          <div className="mt-4 text-xs text-muted-foreground">
            Daily burn rate: ${dailyBurn.toFixed(2)}/day
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
