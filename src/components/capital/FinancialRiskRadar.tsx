import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Shield, TrendingDown, Clock, FileWarning, Activity } from "lucide-react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";

interface RiskFactors {
  payrollRisk: number;
  receivableDelay: number;
  revenueVolatility: number;
  denialTrend: number;
  cashReserveRisk: number;
  complianceRisk: number;
}

const RISK_THRESHOLDS = [
  { factor: "payrollRisk", label: "Payroll Risk", threshold: 60, icon: Clock, description: "Payroll runway below 30 days" },
  { factor: "receivableDelay", label: "Receivable Delay", threshold: 50, icon: TrendingDown, description: "Average reimbursement cycle exceeding 45 days" },
  { factor: "revenueVolatility", label: "Revenue Volatility", threshold: 55, icon: Activity, description: "Monthly revenue varying more than 20%" },
  { factor: "denialTrend", label: "Denial Trend", threshold: 40, icon: FileWarning, description: "Claim denial rate above 15%" },
  { factor: "cashReserveRisk", label: "Cash Reserve Risk", threshold: 65, icon: AlertTriangle, description: "Operating reserves below 60-day target" },
  { factor: "complianceRisk", label: "Compliance Risk", threshold: 45, icon: Shield, description: "Compliance score below acceptable threshold" },
];

export function FinancialRiskRadar() {
  const [risks, setRisks] = useState<RiskFactors>({
    payrollRisk: 35,
    receivableDelay: 55,
    revenueVolatility: 42,
    denialTrend: 28,
    cashReserveRisk: 48,
    complianceRisk: 22,
  });

  const overallRisk = Math.round(
    Object.values(risks).reduce((a, b) => a + b, 0) / Object.values(risks).length
  );

  const getColor = (r: number) => r >= 60 ? "text-red-400" : r >= 40 ? "text-amber-400" : "text-emerald-400";
  const getLabel = (r: number) => r >= 60 ? "High Risk" : r >= 40 ? "Moderate Risk" : "Low Risk";
  const getGradient = (r: number) => r >= 60 ? "from-red-500/10 to-rose-500/10" : r >= 40 ? "from-amber-500/10 to-yellow-500/10" : "from-emerald-500/10 to-green-500/10";
  const getBorder = (r: number) => r >= 60 ? "border-red-500/20" : r >= 40 ? "border-amber-500/20" : "border-emerald-500/20";

  const radarData = RISK_THRESHOLDS.map((t) => ({
    subject: t.label.split(" ")[0],
    risk: risks[t.factor as keyof RiskFactors],
    threshold: t.threshold,
  }));

  const activeAlerts = RISK_THRESHOLDS.filter((t) => risks[t.factor as keyof RiskFactors] >= t.threshold);

  return (
    <div className="space-y-6">
      {/* Overall Risk */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`${getBorder(overallRisk)} bg-gradient-to-br ${getGradient(overallRisk)}`}>
          <CardContent className="pt-8 text-center space-y-3">
            <div className={`flex h-14 w-14 mx-auto items-center justify-center rounded-2xl ${overallRisk >= 60 ? "bg-red-500/20" : overallRisk >= 40 ? "bg-amber-500/20" : "bg-emerald-500/20"}`}>
              <Shield className={`h-7 w-7 ${getColor(overallRisk)}`} />
            </div>
            <div className={`text-5xl font-bold ${getColor(overallRisk)}`}>{overallRisk}</div>
            <p className="text-xs text-muted-foreground">Overall Risk Level</p>
            <Badge variant="outline" className={getColor(overallRisk)}>{getLabel(overallRisk)}</Badge>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-sm">Risk Factor Radar</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="Risk" dataKey="risk" stroke="hsl(0, 84%, 60%)" fill="hsl(0, 84%, 60%)" fillOpacity={0.15} strokeWidth={2} />
                <Radar name="Threshold" dataKey="threshold" stroke="hsl(var(--muted-foreground))" fill="transparent" strokeWidth={1} strokeDasharray="5 5" />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <Card className="border-red-500/20">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              Active Risk Alerts ({activeAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeAlerts.map((alert) => {
              const Icon = alert.icon;
              const riskValue = risks[alert.factor as keyof RiskFactors];
              return (
                <div key={alert.factor} className="flex items-start gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                  <Icon className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{alert.label}</span>
                      <Badge variant="destructive" className="text-[10px]">{riskValue}/100</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {activeAlerts.length === 0 && (
        <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-green-500/5">
          <CardContent className="py-6 text-center">
            <Shield className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-medium">All Risk Factors Within Acceptable Range</p>
            <p className="text-xs text-muted-foreground mt-1">No critical alerts at this time</p>
          </CardContent>
        </Card>
      )}

      {/* Risk Factor Controls */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Adjust Risk Factors</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          {RISK_THRESHOLDS.map((t) => {
            const value = risks[t.factor as keyof RiskFactors];
            return (
              <div key={t.factor}>
                <div className="flex justify-between text-xs mb-1">
                  <Label className="flex items-center gap-1">
                    {t.label}
                    {value >= t.threshold && <AlertTriangle className="h-3 w-3 text-red-400" />}
                  </Label>
                  <span className={getColor(value)}>{value}/100</span>
                </div>
                <Slider
                  value={[value]}
                  max={100}
                  step={1}
                  onValueChange={([v]) => setRisks({ ...risks, [t.factor]: v })}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
