import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";
import { TabTTSGuidance } from "./TabTTSGuidance";
import { fundingReadinessTTS } from "@/data/capitalTabTTSScripts";

interface ScoreInputs {
  paymentHistory: number;
  creditUtilization: number;
  negativeAccounts: number;
  creditAge: number;
  businessCreditReady: number;
  debtToIncome: number;
}

const recommendations = [
  { condition: (s: ScoreInputs) => s.creditUtilization > 30, text: "Reduce credit utilization below 30% for optimal scoring", priority: "high" },
  { condition: (s: ScoreInputs) => s.negativeAccounts > 2, text: "Address negative accounts — review Metro2 Scanner for reporting errors", priority: "high" },
  { condition: (s: ScoreInputs) => s.businessCreditReady < 50, text: "Start building business credit — add vendor tradelines", priority: "medium" },
  { condition: (s: ScoreInputs) => s.paymentHistory < 90, text: "Focus on maintaining on-time payments for 6+ consecutive months", priority: "medium" },
  { condition: (s: ScoreInputs) => s.debtToIncome > 43, text: "Reduce debt-to-income ratio below 43% for loan qualification", priority: "high" },
  { condition: (s: ScoreInputs) => s.creditAge < 30, text: "Keep oldest accounts open to increase average credit age", priority: "low" },
];

export function FundingReadinessPanel() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [inputs, setInputs] = useState<ScoreInputs>({
    paymentHistory: 85,
    creditUtilization: 35,
    negativeAccounts: 2,
    creditAge: 40,
    businessCreditReady: 30,
    debtToIncome: 38,
  });

  const score = Math.round(
    inputs.paymentHistory * 0.25 +
    Math.max(0, 100 - inputs.creditUtilization * 2) * 0.20 +
    Math.max(0, 100 - inputs.negativeAccounts * 15) * 0.15 +
    inputs.creditAge * 0.15 +
    inputs.businessCreditReady * 0.15 +
    Math.max(0, 100 - inputs.debtToIncome * 1.5) * 0.10
  );

  const scoreColor = score >= 75 ? "text-green-400" : score >= 50 ? "text-amber-400" : "text-red-400";
  const scoreLabel = score >= 75 ? "Strong" : score >= 50 ? "Moderate" : "Needs Work";

  const activeRecs = recommendations.filter((r) => r.condition(inputs));

  const radarData = [
    { subject: "Payment History", value: inputs.paymentHistory },
    { subject: "Utilization", value: Math.max(0, 100 - inputs.creditUtilization * 2) },
    { subject: "Negative Accts", value: Math.max(0, 100 - inputs.negativeAccounts * 15) },
    { subject: "Credit Age", value: inputs.creditAge },
    { subject: "Biz Credit", value: inputs.businessCreditReady },
    { subject: "DTI", value: Math.max(0, 100 - inputs.debtToIncome * 1.5) },
  ];

  const saveScore = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      const { error } = await supabase.from("agency_financials").upsert({
        user_id: user.id,
        snapshot_date: new Date().toISOString().split("T")[0],
        funding_readiness_score: score,
      }, { onConflict: "user_id,snapshot_date" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Funding Readiness Score saved");
      queryClient.invalidateQueries({ queryKey: ["agency-financials"] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const sliders: { key: keyof ScoreInputs; label: string; max: number; suffix: string }[] = [
    { key: "paymentHistory", label: "Payment History Score", max: 100, suffix: "%" },
    { key: "creditUtilization", label: "Credit Utilization", max: 100, suffix: "%" },
    { key: "negativeAccounts", label: "Negative Accounts", max: 10, suffix: "" },
    { key: "creditAge", label: "Credit Age Score", max: 100, suffix: "%" },
    { key: "businessCreditReady", label: "Business Credit Readiness", max: 100, suffix: "%" },
    { key: "debtToIncome", label: "Debt-to-Income Ratio", max: 100, suffix: "%" },
  ];

  return (
    <div className="space-y-6">
      <TabTTSGuidance config={fundingReadinessTTS} accentColor="cyan" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Display */}
        <Card className={`md:col-span-1 border-${score >= 75 ? "green" : score >= 50 ? "amber" : "red"}-500/20 bg-gradient-to-br ${score >= 75 ? "from-green-500/10 to-emerald-500/10" : score >= 50 ? "from-amber-500/10 to-yellow-500/10" : "from-red-500/10 to-rose-500/10"}`}>
          <CardContent className="pt-8 text-center">
            <div className={`flex h-14 w-14 mx-auto items-center justify-center rounded-2xl ${score >= 75 ? "bg-green-500/20" : score >= 50 ? "bg-amber-500/20" : "bg-red-500/20"} mb-3`}>
              <TrendingUp className={`h-7 w-7 ${scoreColor}`} />
            </div>
            <div className={`text-5xl font-bold ${scoreColor}`}>{score}</div>
            <div className="text-xs text-muted-foreground mt-1">out of 100</div>
            <Badge variant="outline" className="mt-3">{scoreLabel}</Badge>
            <Progress value={score} className="mt-4" />
            <p className="text-xs text-muted-foreground mt-4">Agency Funding Readiness Score</p>
            <button onClick={() => saveScore.mutate()} disabled={saveScore.isPending} className="mt-3 text-xs text-primary hover:underline">
              Save Score
            </button>
          </CardContent>
        </Card>

        {/* Radar Chart */}
        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-sm">Score Factor Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Score" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Input Sliders */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Score Factors</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          {sliders.map((s) => (
            <div key={s.key}>
              <div className="flex justify-between text-xs mb-1">
                <Label>{s.label}</Label>
                <span className="text-muted-foreground">{inputs[s.key]}{s.suffix}</span>
              </div>
              <Slider value={[inputs[s.key]]} max={s.max} step={1} onValueChange={([v]) => setInputs({ ...inputs, [s.key]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      {activeRecs.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Improvement Recommendations</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {activeRecs.map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className={`h-4 w-4 mt-0.5 ${rec.priority === "high" ? "text-red-400" : rec.priority === "medium" ? "text-amber-400" : "text-green-400"}`} />
                <span>{rec.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
