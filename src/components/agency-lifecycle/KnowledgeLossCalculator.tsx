import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, AlertTriangle, BookOpen, ClipboardCheck, 
  DollarSign, TrendingUp 
} from "lucide-react";

const KNOWLEDGE_LOSS_SOURCES = [
  {
    icon: BookOpen,
    title: "Rework & Inefficiency",
    description: "When experienced staff leave and no one replaces their knowledge, new staff repeat work, errors go undetected longer, and documentation trails are incomplete.",
    details: "2–6 hours of rework per week at $18–$25/hr",
    rangePerPosition: { low: 1800, high: 7800 },
  },
  {
    icon: TrendingUp,
    title: "Slow Onboarding",
    description: "New hires take longer to reach proficiency because systems aren't documented, training folders are inconsistent, and tacit knowledge was never written down.",
    details: "40–80 lost productive hours per new hire",
    rangePerPosition: { low: 720, high: 2000 },
  },
  {
    icon: ClipboardCheck,
    title: "Audit Gaps & Penalties",
    description: "Documentation gaps from knowledge loss lead to citations, repeat findings, financial penalties, and corrective action costs.",
    details: "Single deficiency: $500–$2,000 in admin work; $5,000–$15,000 in total impact",
    rangePerPosition: { low: 500, high: 2000 },
  },
];

const TRIBAL_KNOWLEDGE_ITEMS = [
  "Unfinished tasks",
  "Unshared practices",
  "Unsaved documentation",
  "Untracked compliance steps",
  "Tribal operational knowledge",
];

export function KnowledgeLossCalculator() {
  const [staffCount, setStaffCount] = useState(20);
  const [turnoverRate, setTurnoverRate] = useState(40);
  const [medianWage, setMedianWage] = useState(20);
  const [reworkHoursPerWeek, setReworkHoursPerWeek] = useState(4);
  const [onboardingHoursLost, setOnboardingHoursLost] = useState(60);
  const [auditPenaltyCost, setAuditPenaltyCost] = useState(8000);

  const newHiresPerYear = Math.round((turnoverRate / 100) * staffCount);
  const rolesWithInefficiency = Math.round(newHiresPerYear * 0.6);

  const reworkCostPerRole = reworkHoursPerWeek * 52 * medianWage;
  const totalReworkCost = rolesWithInefficiency * reworkCostPerRole;

  const onboardingCostPerHire = onboardingHoursLost * medianWage;
  const totalOnboardingCost = newHiresPerYear * onboardingCostPerHire;

  const totalKnowledgeLoss = totalReworkCost + totalOnboardingCost + auditPenaltyCost;

  return (
    <div className="space-y-4">
      {/* What is Knowledge Loss */}
      <div className="border rounded-lg p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="h-5 w-5 text-purple-600" />
          <span className="font-semibold">What is Knowledge Loss?</span>
        </div>
        <p className="text-sm text-muted-foreground mb-3">
          Knowledge loss happens when staff leave with critical information that was never captured or shared:
        </p>
        <div className="flex flex-wrap gap-2">
          {TRIBAL_KNOWLEDGE_ITEMS.map((item) => (
            <Badge key={item} variant="outline" className="text-xs">
              {item}
            </Badge>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium">Total Staff</label>
          <Input type="number" value={staffCount} onChange={(e) => setStaffCount(parseInt(e.target.value) || 0)} className="h-9" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Turnover Rate (%)</label>
          <Input type="number" value={turnoverRate} onChange={(e) => setTurnoverRate(parseInt(e.target.value) || 0)} className="h-9" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Median Wage ($/hr)</label>
          <Input type="number" value={medianWage} onChange={(e) => setMedianWage(parseFloat(e.target.value) || 0)} className="h-9" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Rework Hrs/Week</label>
          <Input type="number" value={reworkHoursPerWeek} onChange={(e) => setReworkHoursPerWeek(parseFloat(e.target.value) || 0)} className="h-9" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Onboarding Hrs Lost</label>
          <Input type="number" value={onboardingHoursLost} onChange={(e) => setOnboardingHoursLost(parseFloat(e.target.value) || 0)} className="h-9" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Audit/Penalty Cost ($)</label>
          <Input type="number" value={auditPenaltyCost} onChange={(e) => setAuditPenaltyCost(parseFloat(e.target.value) || 0)} className="h-9" />
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="space-y-2">
        {KNOWLEDGE_LOSS_SOURCES.map((source, idx) => (
          <div key={idx} className="border rounded-lg p-3 bg-card">
            <div className="flex items-start gap-2">
              <source.icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{source.title}</span>
                  <span className="text-sm font-bold text-red-600 shrink-0">
                    ${(idx === 0 ? totalReworkCost : idx === 1 ? totalOnboardingCost : auditPenaltyCost).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{source.description}</p>
                <p className="text-xs text-muted-foreground/70 mt-0.5 italic">{source.details}</p>
                {idx === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {rolesWithInefficiency} roles × ${reworkCostPerRole.toLocaleString()}/role
                  </p>
                )}
                {idx === 1 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {newHiresPerYear} new hires × ${onboardingCostPerHire.toLocaleString()}/hire
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-r from-red-500/10 to-orange-500/10">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="h-5 w-5 text-red-600" />
          <span className="font-semibold">Total Estimated Knowledge Loss Cost</span>
        </div>
        <p className="text-3xl font-bold text-red-600">
          ${totalKnowledgeLoss.toLocaleString(undefined, { maximumFractionDigits: 0 })}/year
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          For {staffCount} staff at {turnoverRate}% turnover ({newHiresPerYear} new hires/year)
        </p>
      </div>

      {/* Context callout */}
      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
          <div className="text-xs">
            <p className="font-medium text-amber-800 dark:text-amber-400 mb-1">Why This Matters</p>
            <p className="text-amber-700 dark:text-amber-300">
              When staff leave, your agency doesn't just pay to replace them. You pay in lost knowledge, 
              duplicated work, slower onboarding, gaps in documentation, and sometimes even citations. 
              For many small to mid-sized DODD providers, this cost commonly ranges from <strong>$40,000 to over $120,000</strong> each year.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
