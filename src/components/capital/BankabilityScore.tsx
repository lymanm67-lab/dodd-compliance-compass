import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Award, TrendingUp, CheckCircle2 } from "lucide-react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";

interface BankabilityInputs {
  personalCredit: number;
  paydex: number;
  bizCreditBureau: number;
  revenueStability: number;
  cashFlowConsistency: number;
  dscr: number;
  bankRelationship: number;
  medicaidStability: number;
}

const FACTOR_WEIGHTS = {
  personalCredit: 0.20,
  paydex: 0.15,
  bizCreditBureau: 0.10,
  revenueStability: 0.15,
  cashFlowConsistency: 0.15,
  dscr: 0.10,
  bankRelationship: 0.05,
  medicaidStability: 0.10,
};

const SLIDERS: { key: keyof BankabilityInputs; label: string; max: number }[] = [
  { key: "personalCredit", label: "Personal Credit Strength", max: 100 },
  { key: "paydex", label: "PAYDEX Score", max: 100 },
  { key: "bizCreditBureau", label: "Business Credit Bureau Scores", max: 100 },
  { key: "revenueStability", label: "Revenue Stability", max: 100 },
  { key: "cashFlowConsistency", label: "Cash Flow Consistency", max: 100 },
  { key: "dscr", label: "Debt Service Coverage", max: 100 },
  { key: "bankRelationship", label: "Bank Relationship Strength", max: 100 },
  { key: "medicaidStability", label: "Medicaid Receivable Stability", max: 100 },
];

const getInterpretation = (score: number) => {
  if (score >= 90) return { label: "Highly Bankable", color: "text-emerald-400", gradient: "from-emerald-500/10 to-green-500/10", border: "border-emerald-500/20" };
  if (score >= 75) return { label: "Moderately Bankable", color: "text-cyan-400", gradient: "from-cyan-500/10 to-teal-500/10", border: "border-cyan-500/20" };
  if (score >= 60) return { label: "Needs Improvement", color: "text-amber-400", gradient: "from-amber-500/10 to-yellow-500/10", border: "border-amber-500/20" };
  return { label: "High Risk", color: "text-red-400", gradient: "from-red-500/10 to-rose-500/10", border: "border-red-500/20" };
};

export function BankabilityScore() {
  const [inputs, setInputs] = useState<BankabilityInputs>({
    personalCredit: 70,
    paydex: 65,
    bizCreditBureau: 55,
    revenueStability: 72,
    cashFlowConsistency: 60,
    dscr: 68,
    bankRelationship: 50,
    medicaidStability: 75,
  });

  const score = Math.round(
    Object.entries(FACTOR_WEIGHTS).reduce((acc, [key, weight]) => {
      return acc + inputs[key as keyof BankabilityInputs] * weight;
    }, 0)
  );

  const interp = getInterpretation(score);

  const radarData = SLIDERS.map((s) => ({
    subject: s.label.split(" ").slice(0, 2).join(" "),
    value: inputs[s.key],
    fullMark: 100,
  }));

  const recommendations = [];
  if (inputs.personalCredit < 70) recommendations.push("Improve personal credit score — target 700+ for best lending terms");
  if (inputs.paydex < 75) recommendations.push("Build PAYDEX to 75+ by paying vendor invoices early");
  if (inputs.dscr < 70) recommendations.push("Increase DSCR above 1.25 — reduce debt or increase revenue");
  if (inputs.cashFlowConsistency < 65) recommendations.push("Stabilize cash flow — build 60-day operating reserves");
  if (inputs.bankRelationship < 60) recommendations.push("Strengthen bank relationship — move primary deposits to business account");

  return (
    <div className="space-y-6">
      {/* Score Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className={`md:col-span-1 ${interp.border} bg-gradient-to-br ${interp.gradient}`}>
          <CardContent className="pt-8 text-center space-y-3">
            <div className={`flex h-14 w-14 mx-auto items-center justify-center rounded-2xl ${interp.gradient.replace("/10", "/20")}`}>
              <Award className={`h-7 w-7 ${interp.color}`} />
            </div>
            <div className={`text-5xl font-bold ${interp.color}`}>{score}</div>
            <p className="text-xs text-muted-foreground">out of 100</p>
            <Badge variant="outline" className={interp.color}>{interp.label}</Badge>
            <Progress value={score} className="mt-2" />
            <p className="text-xs text-muted-foreground">Business Bankability Score</p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-sm">Factor Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="Score" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Score Interpretation */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { range: "90–100", label: "Highly Bankable", color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { range: "75–89", label: "Moderately Bankable", color: "text-cyan-400", bg: "bg-cyan-500/10" },
          { range: "60–74", label: "Needs Improvement", color: "text-amber-400", bg: "bg-amber-500/10" },
          { range: "Below 60", label: "High Risk", color: "text-red-400", bg: "bg-red-500/10" },
        ].map((tier) => (
          <Card key={tier.range} className={`${tier.bg} border-border/50`}>
            <CardContent className="pt-4 text-center">
              <div className={`text-lg font-bold ${tier.color}`}>{tier.range}</div>
              <p className="text-[10px] text-muted-foreground">{tier.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Input Sliders */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Score Factors</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          {SLIDERS.map((s) => (
            <div key={s.key}>
              <div className="flex justify-between text-xs mb-1">
                <Label>{s.label}</Label>
                <span className="text-muted-foreground">{inputs[s.key]}</span>
              </div>
              <Slider value={[inputs[s.key]]} max={s.max} step={1} onValueChange={([v]) => setInputs({ ...inputs, [s.key]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Improvement Recommendations</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{rec}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
