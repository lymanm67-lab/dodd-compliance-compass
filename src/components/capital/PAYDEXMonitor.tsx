import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Gauge, TrendingUp, Clock, ArrowUpRight, ExternalLink } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const PAYDEX_SCALE = [
  { range: "100", label: "30 days early", color: "text-emerald-400", bg: "bg-emerald-500/20" },
  { range: "90", label: "20 days early", color: "text-green-400", bg: "bg-green-500/20" },
  { range: "80", label: "On time", color: "text-cyan-400", bg: "bg-cyan-500/20" },
  { range: "70", label: "~15 days late", color: "text-amber-400", bg: "bg-amber-500/20" },
  { range: "60", label: "~22 days late", color: "text-orange-400", bg: "bg-orange-500/20" },
  { range: "50", label: "~30 days late", color: "text-red-400", bg: "bg-red-500/20" },
];

const BUREAU_SCORES = [
  { name: "PAYDEX (D&B)", key: "paydex", max: 100, url: "https://www.dnb.com/duns-number/get-a-duns.html" },
  { name: "Intelliscore (Experian)", key: "intelliscore", max: 100, url: "https://www.experian.com/small-business/" },
  { name: "Business Risk (Equifax)", key: "equifax", max: 100, url: "https://www.equifax.com/business/" },
];

export function PAYDEXMonitor() {
  const [scores, setScores] = useState({ paydex: 72, intelliscore: 45, equifax: 58 });

  const getScoreColor = (score: number) =>
    score >= 80 ? "text-emerald-400" : score >= 60 ? "text-amber-400" : "text-red-400";
  const getScoreGradient = (score: number) =>
    score >= 80 ? "from-emerald-500/10 to-green-500/10" : score >= 60 ? "from-amber-500/10 to-yellow-500/10" : "from-red-500/10 to-rose-500/10";
  const getScoreBorder = (score: number) =>
    score >= 80 ? "border-emerald-500/20" : score >= 60 ? "border-amber-500/20" : "border-red-500/20";

  const barData = PAYDEX_SCALE.map((s) => ({
    score: s.range,
    label: s.label,
    value: parseInt(s.range),
    isCurrent: Math.abs(parseInt(s.range) - scores.paydex) < 10,
  }));

  const recommendations = [];
  if (scores.paydex < 80) recommendations.push("Pay all vendor invoices at least 1 day early to push PAYDEX toward 80+");
  if (scores.paydex < 70) recommendations.push("Set up auto-pay for Net-30 accounts to eliminate late payment risk");
  if (scores.intelliscore < 50) recommendations.push("Add 3+ vendor tradelines reporting to Experian Business");
  if (scores.equifax < 60) recommendations.push("Register with Equifax Small Business and verify your business profile");

  return (
    <div className="space-y-6">
      {/* Bureau Scores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BUREAU_SCORES.map((bureau) => {
          const score = scores[bureau.key as keyof typeof scores];
          return (
            <Card key={bureau.key} className={`${getScoreBorder(score)} bg-gradient-to-br ${getScoreGradient(score)}`}>
              <CardContent className="pt-6 text-center space-y-3">
                <div className={`flex h-12 w-12 mx-auto items-center justify-center rounded-xl ${score >= 80 ? "bg-emerald-500/20" : score >= 60 ? "bg-amber-500/20" : "bg-red-500/20"}`}>
                  <Gauge className={`h-6 w-6 ${getScoreColor(score)}`} />
                </div>
                <div className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}</div>
                <p className="text-xs text-muted-foreground">{bureau.name}</p>
                <Progress value={score} className="max-w-[120px] mx-auto" />
                <div>
                  <Label className="text-xs">Update Score</Label>
                  <Input
                    type="number"
                    min={0}
                    max={bureau.max}
                    value={score}
                    onChange={(e) => setScores({ ...scores, [bureau.key]: Math.min(bureau.max, Number(e.target.value) || 0) })}
                    className="mt-1 text-center"
                  />
                </div>
                <a href={bureau.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                  Check Score <ExternalLink className="h-3 w-3" />
                </a>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* PAYDEX Scale Reference */}
      <Card className="border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 to-teal-500/5">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            PAYDEX Score Interpretation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {PAYDEX_SCALE.map((item) => (
              <div key={item.range} className={`p-3 rounded-lg border border-border/50 text-center ${parseInt(item.range) === Math.round(scores.paydex / 10) * 10 ? "ring-2 ring-primary" : ""}`}>
                <div className={`text-xl font-bold ${item.color}`}>{item.range}</div>
                <p className="text-[10px] text-muted-foreground mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* PAYDEX Visual Bar */}
      <Card>
        <CardHeader><CardTitle className="text-sm">PAYDEX Score Distribution</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="score" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis hide />
              <Tooltip content={({ active, payload }) => active && payload?.[0] ? (
                <div className="bg-popover border rounded p-2 text-xs">
                  <p className="font-semibold">Score: {payload[0].payload.score}</p>
                  <p className="text-muted-foreground">{payload[0].payload.label}</p>
                </div>
              ) : null} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.isCurrent ? "hsl(var(--primary))" : "hsl(var(--muted))"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Improvement Recommendations</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <ArrowUpRight className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{rec}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
