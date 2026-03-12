import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Activity, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";

export function SurvivalIndexPanel() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [factors, setFactors] = useState({
    cashFlowStability: 65,
    payrollCoverage: 70,
    clientCensus: 60,
    claimApprovalRate: 82,
    complianceReadiness: 75,
  });

  const score = Math.round(
    factors.cashFlowStability * 0.25 +
    factors.payrollCoverage * 0.25 +
    factors.clientCensus * 0.20 +
    factors.claimApprovalRate * 0.15 +
    factors.complianceReadiness * 0.15
  );

  const riskLevel = score >= 70 ? "Low Risk" : score >= 45 ? "Moderate Risk" : "High Risk";
  const riskColor = score >= 70 ? "text-green-400" : score >= 45 ? "text-amber-400" : "text-red-400";

  const radarData = [
    { subject: "Cash Flow", value: factors.cashFlowStability },
    { subject: "Payroll", value: factors.payrollCoverage },
    { subject: "Census", value: factors.clientCensus },
    { subject: "Claims", value: factors.claimApprovalRate },
    { subject: "Compliance", value: factors.complianceReadiness },
  ];

  const recommendations = [
    { condition: factors.cashFlowStability < 60, text: "Improve cash flow stability by diversifying revenue sources" },
    { condition: factors.payrollCoverage < 60, text: "Build payroll reserves to at least 60 days of coverage" },
    { condition: factors.clientCensus < 50, text: "Increase client census through referral partnerships" },
    { condition: factors.claimApprovalRate < 80, text: "Review claim submission quality to boost approval rates" },
    { condition: factors.complianceReadiness < 70, text: "Address compliance gaps before next audit cycle" },
  ].filter((r) => r.condition);

  const saveSnapshot = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      const { error } = await supabase.from("agency_financials").upsert({
        user_id: user.id,
        snapshot_date: new Date().toISOString().split("T")[0],
        survival_index: score,
        compliance_score: factors.complianceReadiness,
        client_census: factors.clientCensus,
      }, { onConflict: "user_id,snapshot_date" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Survival Index saved");
      queryClient.invalidateQueries({ queryKey: ["agency-financials"] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const sliders = [
    { key: "cashFlowStability" as const, label: "Cash Flow Stability" },
    { key: "payrollCoverage" as const, label: "Payroll Coverage" },
    { key: "clientCensus" as const, label: "Client Census Health" },
    { key: "claimApprovalRate" as const, label: "Claim Approval Rate" },
    { key: "complianceReadiness" as const, label: "Compliance Readiness" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardContent className="pt-8 text-center">
            <Activity className={`h-10 w-10 mx-auto mb-3 ${riskColor}`} />
            <div className={`text-5xl font-bold ${riskColor}`}>{score}</div>
            <div className="text-xs text-muted-foreground mt-1">DODD Agency Survival Index</div>
            <Badge variant="outline" className={`mt-3 ${riskColor}`}>{riskLevel}</Badge>
            <Progress value={score} className="mt-4" />
            <button onClick={() => saveSnapshot.mutate()} disabled={saveSnapshot.isPending} className="mt-4 text-xs text-primary hover:underline">
              Save Snapshot
            </button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-sm">Risk Factor Radar</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Score" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Risk Factors</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          {sliders.map((s) => (
            <div key={s.key}>
              <div className="flex justify-between text-xs mb-1">
                <Label>{s.label}</Label>
                <span className={`${factors[s.key] >= 70 ? "text-green-400" : factors[s.key] >= 45 ? "text-amber-400" : "text-red-400"}`}>
                  {factors[s.key]}%
                </span>
              </div>
              <Slider value={[factors[s.key]]} max={100} step={1} onValueChange={([v]) => setFactors({ ...factors, [s.key]: v })} />
            </div>
          ))}
        </CardContent>
      </Card>

      {recommendations.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Improvement Recommendations</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary" />
                <span>{rec.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
