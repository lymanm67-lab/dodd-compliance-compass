import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Shield, RotateCcw, Info, CheckCircle2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ScoringArea {
  id: string;
  label: string;
  weight: number;
  description: string;
  example: string;
}

const scoringAreas: ScoringArea[] = [
  {
    id: "policies",
    label: "Policy & Procedures",
    weight: 20,
    description: "Written policies aligned with OAC rules, updated annually",
    example: "100 = All policies current & board-approved. 75 = Minor gaps. 50 = Missing key policies. 25 = Major gaps.",
  },
  {
    id: "training",
    label: "Staff Training Records",
    weight: 20,
    description: "Required certifications, orientation, annual in-service hours",
    example: "100 = All staff current on CPR/FA, DODD modules, RBT. 75 = 1–2 staff behind. 50 = Multiple gaps. 25 = No tracking system.",
  },
  {
    id: "incidents",
    label: "Incident Reporting (MUI)",
    weight: 20,
    description: "MUI/UI reporting timeliness, investigation quality, follow-up",
    example: "100 = All MUIs filed within 4 hrs, investigations complete. 75 = Occasional late filings. 50 = Pattern of late reporting. 25 = Unreported incidents.",
  },
  {
    id: "evv",
    label: "EVV Accuracy",
    weight: 20,
    description: "Electronic Visit Verification compliance rate for HCBS services",
    example: "100 = 98%+ clock-in/out match. 75 = 90–97% match. 50 = 80–89%. 25 = Below 80% or no EVV.",
  },
  {
    id: "billing",
    label: "Billing & Audit Readiness",
    weight: 20,
    description: "Clean claims rate, documentation supporting billed services, audit prep",
    example: "100 = 95%+ clean claims, full documentation. 75 = Occasional denials. 50 = Frequent denials. 25 = No reconciliation process.",
  },
];

function getGrade(score: number): { grade: string; color: string; bg: string } {
  if (score >= 90) return { grade: "A", color: "text-emerald-500", bg: "bg-emerald-500/15 border-emerald-500/30" };
  if (score >= 80) return { grade: "B", color: "text-cyan-500", bg: "bg-cyan-500/15 border-cyan-500/30" };
  if (score >= 70) return { grade: "C", color: "text-amber-500", bg: "bg-amber-500/15 border-amber-500/30" };
  if (score >= 60) return { grade: "D", color: "text-orange-500", bg: "bg-orange-500/15 border-orange-500/30" };
  return { grade: "F", color: "text-red-500", bg: "bg-red-500/15 border-red-500/30" };
}

function getScoreColor(score: number) {
  if (score >= 90) return "text-emerald-500";
  if (score >= 75) return "text-amber-500";
  return "text-red-500";
}

export function ComplianceScoreCalculator() {
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(scoringAreas.map(a => [a.id, 0]))
  );

  const updateScore = (id: string, value: number) => {
    setScores(prev => ({ ...prev, [id]: value }));
  };

  const reset = () => {
    setScores(Object.fromEntries(scoringAreas.map(a => [a.id, 0])));
  };

  const overallScore = useMemo(() => {
    const totalWeight = scoringAreas.reduce((sum, a) => sum + a.weight, 0);
    const weightedSum = scoringAreas.reduce((sum, a) => sum + scores[a.id] * a.weight, 0);
    return Math.round(weightedSum / totalWeight);
  }, [scores]);

  const { grade, color, bg } = getGrade(overallScore);

  return (
    <Card className="border-cyan-500/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-cyan-400" />
              Compliance Score Calculator
            </CardTitle>
            <CardDescription>
              Rate each area 0–100. All areas are weighted equally (20% each).
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1 text-xs text-muted-foreground">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Overall Score Display */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-cyan-500/5 to-purple-500/5 border border-cyan-500/15">
          <div className={cn("flex items-center justify-center w-16 h-16 rounded-xl border-2 font-bold text-2xl", bg, color)}>
            {grade}
          </div>
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className={cn("text-3xl font-bold tabular-nums", getScoreColor(overallScore))}>
                {overallScore}%
              </span>
              <span className="text-sm text-muted-foreground">Overall Score</span>
            </div>
            <Progress value={overallScore} className="mt-2 h-2" />
          </div>
        </div>

        <Separator />

        {/* Scoring Areas */}
        <div className="space-y-5">
          {scoringAreas.map(area => (
            <div key={area.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Label className="text-sm font-medium">{area.label}</Label>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                    {area.weight}%
                  </Badge>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[300px] text-xs leading-relaxed">
                        <p className="font-semibold mb-1">{area.description}</p>
                        <p className="text-muted-foreground">{area.example}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <span className={cn("text-sm font-semibold tabular-nums w-10 text-right", getScoreColor(scores[area.id]))}>
                  {scores[area.id]}
                </span>
              </div>
              <Slider
                value={[scores[area.id]]}
                min={0}
                max={100}
                step={5}
                onValueChange={([v]) => updateScore(area.id, v)}
                className="cursor-pointer"
              />
              <p className="text-[11px] text-muted-foreground leading-snug">{area.example}</p>
            </div>
          ))}
        </div>

        <Separator />

        {/* Scoring Guide */}
        <div className="rounded-lg border p-3 bg-muted/30 space-y-2">
          <p className="text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
            Scoring Guide
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            {[
              { range: "90–100", grade: "A", label: "Excellent", color: "text-emerald-500" },
              { range: "80–89", grade: "B", label: "Good", color: "text-cyan-500" },
              { range: "70–79", grade: "C", label: "Fair", color: "text-amber-500" },
              { range: "60–69", grade: "D", label: "Needs Work", color: "text-orange-500" },
              { range: "0–59", grade: "F", label: "Critical", color: "text-red-500" },
            ].map(g => (
              <div key={g.grade} className="flex items-center gap-1.5">
                <span className={cn("font-bold", g.color)}>{g.grade}</span>
                <span className="text-muted-foreground">{g.range} – {g.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
