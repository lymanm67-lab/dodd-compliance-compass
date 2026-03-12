import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Layers, CreditCard, Truck, Wrench, DollarSign, Building, Landmark, ChevronRight, CheckCircle2 } from "lucide-react";

const CAPITAL_STAGES = [
  {
    id: "vendor",
    label: "Vendor Credit (Net-30/60/90)",
    icon: Truck,
    color: "text-emerald-400",
    gradient: "from-emerald-500/10 to-green-500/10",
    border: "border-emerald-500/20",
    typical: "$500 – $10,000",
    timeline: "Months 1–3",
    requirements: [
      "EIN obtained",
      "Business bank account open",
      "D-U-N-S number registered",
      "3+ vendor accounts established",
    ],
    description: "Start with Net-30 vendor accounts (Uline, Quill, Grainger) that report to business credit bureaus.",
  },
  {
    id: "cards",
    label: "Business Credit Cards",
    icon: CreditCard,
    color: "text-blue-400",
    gradient: "from-blue-500/10 to-indigo-500/10",
    border: "border-blue-500/20",
    typical: "$5,000 – $50,000",
    timeline: "Months 3–6",
    requirements: [
      "PAYDEX score 70+",
      "3+ positive tradelines",
      "6+ months in business",
      "Personal credit 650+",
    ],
    description: "Apply for business credit cards that report to bureaus. Start with secured cards if needed.",
  },
  {
    id: "equipment",
    label: "Equipment Financing",
    icon: Wrench,
    color: "text-violet-400",
    gradient: "from-violet-500/10 to-purple-500/10",
    border: "border-violet-500/20",
    typical: "$10,000 – $500,000",
    timeline: "Months 6–12",
    requirements: [
      "12+ months in business",
      "PAYDEX 75+",
      "Revenue $100K+/year",
      "Equipment quotes ready",
    ],
    description: "Finance vehicles, medical equipment, and office technology. Equipment serves as collateral.",
  },
  {
    id: "loc",
    label: "Working Capital Lines",
    icon: DollarSign,
    color: "text-cyan-400",
    gradient: "from-cyan-500/10 to-teal-500/10",
    border: "border-cyan-500/20",
    typical: "$25,000 – $250,000",
    timeline: "Months 12–18",
    requirements: [
      "18+ months in business",
      "Revenue $250K+/year",
      "Strong bank relationship",
      "Business credit scores 70+",
    ],
    description: "Revolving credit lines to manage cash flow gaps during Medicaid reimbursement cycles.",
  },
  {
    id: "receivable",
    label: "Receivable Financing",
    icon: Building,
    color: "text-amber-400",
    gradient: "from-amber-500/10 to-yellow-500/10",
    border: "border-amber-500/20",
    typical: "$50,000 – $1,000,000",
    timeline: "Months 12–24",
    requirements: [
      "Medicaid receivables $50K+",
      "Claim approval rate 80%+",
      "12+ months claims history",
      "Clean compliance record",
    ],
    description: "Advance funds against pending Medicaid receivables. Ideal for agencies with long reimbursement cycles.",
  },
  {
    id: "sba",
    label: "SBA Loans",
    icon: Landmark,
    color: "text-rose-400",
    gradient: "from-rose-500/10 to-pink-500/10",
    border: "border-rose-500/20",
    typical: "$150,000 – $5,000,000",
    timeline: "Months 24+",
    requirements: [
      "2+ years in business",
      "Revenue $500K+/year",
      "DSCR 1.25+",
      "Strong personal & business credit",
      "Complete financial documentation",
    ],
    description: "Government-backed loans with favorable terms for expansion, acquisition, or facility financing.",
  },
];

export function CapitalStackPlanner() {
  const [checked, setChecked] = useState<Record<string, Set<string>>>({});

  const toggleReq = (stageId: string, req: string) => {
    setChecked((prev) => {
      const set = new Set(prev[stageId] || []);
      if (set.has(req)) set.delete(req); else set.add(req);
      return { ...prev, [stageId]: set };
    });
  };

  const getStageProgress = (stageId: string, total: number) => {
    const completed = checked[stageId]?.size || 0;
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-purple-500/10">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20">
              <Layers className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <h3 className="font-semibold">Capital Stack Planner</h3>
              <p className="text-xs text-muted-foreground">Follow the optimal funding sequence from vendor credit to SBA loans</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stages */}
      <div className="space-y-4">
        {CAPITAL_STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const progress = getStageProgress(stage.id, stage.requirements.length);
          const isReady = progress === 100;
          return (
            <Card key={stage.id} className={`${stage.border} bg-gradient-to-br ${stage.gradient}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stage.gradient.replace("/10", "/20")}`}>
                      <Icon className={`h-4 w-4 ${stage.color}`} />
                    </div>
                    <div>
                      <span className="flex items-center gap-2">
                        Stage {idx + 1}: {stage.label}
                        {isReady && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-normal block">{stage.timeline}</span>
                    </div>
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">{stage.typical}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">{stage.description}</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">Readiness:</span>
                  <Progress value={progress} className="flex-1 max-w-[200px]" />
                  <span className={progress === 100 ? "text-emerald-400" : "text-muted-foreground"}>{progress}%</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {stage.requirements.map((req) => (
                    <label key={req} className="flex items-center gap-2 cursor-pointer text-xs">
                      <Checkbox
                        checked={checked[stage.id]?.has(req) || false}
                        onCheckedChange={() => toggleReq(stage.id, req)}
                      />
                      <span className={checked[stage.id]?.has(req) ? "line-through text-muted-foreground" : ""}>{req}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
