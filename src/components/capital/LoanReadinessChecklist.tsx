import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ClipboardCheck, FileText, DollarSign, Building2, Users, CheckCircle2 } from "lucide-react";

const CHECKLIST_CATEGORIES = [
  {
    category: "Financial Statements",
    icon: DollarSign,
    color: "text-emerald-400",
    gradient: "from-emerald-500/10 to-green-500/10",
    border: "border-emerald-500/20",
    items: [
      { id: "bank_statements_3mo", label: "Business bank statements (last 3 months)" },
      { id: "bank_statements_12mo", label: "Business bank statements (last 12 months)" },
      { id: "pnl_ytd", label: "Profit & loss statement (year-to-date)" },
      { id: "pnl_prior", label: "Profit & loss statement (prior year)" },
      { id: "balance_sheet", label: "Current balance sheet" },
      { id: "cash_flow", label: "Cash flow statement" },
    ],
  },
  {
    category: "Tax Documents",
    icon: FileText,
    color: "text-blue-400",
    gradient: "from-blue-500/10 to-indigo-500/10",
    border: "border-blue-500/20",
    items: [
      { id: "biz_tax_2yr", label: "Business tax returns (last 2 years)" },
      { id: "personal_tax_2yr", label: "Personal tax returns (last 2 years)" },
      { id: "tax_id_letter", label: "IRS EIN confirmation letter" },
    ],
  },
  {
    category: "Business Documents",
    icon: Building2,
    color: "text-violet-400",
    gradient: "from-violet-500/10 to-purple-500/10",
    border: "border-violet-500/20",
    items: [
      { id: "articles", label: "Articles of incorporation / organization" },
      { id: "operating_agreement", label: "Operating agreement / bylaws" },
      { id: "biz_license", label: "Business licenses and permits" },
      { id: "biz_plan", label: "Business plan (for SBA loans)" },
      { id: "lease_agreement", label: "Commercial lease agreement" },
    ],
  },
  {
    category: "Receivables & Revenue",
    icon: ClipboardCheck,
    color: "text-cyan-400",
    gradient: "from-cyan-500/10 to-teal-500/10",
    border: "border-cyan-500/20",
    items: [
      { id: "ar_aging", label: "Accounts receivable aging report" },
      { id: "revenue_contracts", label: "Revenue contracts or Medicaid agreements" },
      { id: "claims_history", label: "Claims submission and payment history" },
    ],
  },
  {
    category: "Credit & Owner Info",
    icon: Users,
    color: "text-amber-400",
    gradient: "from-amber-500/10 to-yellow-500/10",
    border: "border-amber-500/20",
    items: [
      { id: "owner_credit", label: "Owner personal credit summary" },
      { id: "personal_financial", label: "Personal financial statement (SBA Form 413)" },
      { id: "owner_resume", label: "Owner resume / management bios" },
      { id: "collateral_list", label: "Collateral schedule (if applicable)" },
      { id: "debt_schedule", label: "Existing debt schedule" },
    ],
  },
];

export function LoanReadinessChecklist() {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const totalItems = CHECKLIST_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0);
  const completedItems = checked.size;
  const readinessScore = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const getColor = (s: number) => s >= 80 ? "text-emerald-400" : s >= 50 ? "text-amber-400" : "text-red-400";
  const getLabel = (s: number) => s >= 80 ? "Ready to Apply" : s >= 50 ? "Getting Close" : "More Prep Needed";

  return (
    <div className="space-y-6">
      {/* Score */}
      <Card className={`${readinessScore >= 80 ? "border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-green-500/10" : readinessScore >= 50 ? "border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-yellow-500/10" : "border-red-500/20 bg-gradient-to-br from-red-500/10 to-rose-500/10"}`}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${readinessScore >= 80 ? "bg-emerald-500/20" : readinessScore >= 50 ? "bg-amber-500/20" : "bg-red-500/20"}`}>
              <ClipboardCheck className={`h-7 w-7 ${getColor(readinessScore)}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold">Loan Readiness Score</span>
                <Badge variant="outline" className={getColor(readinessScore)}>{getLabel(readinessScore)}</Badge>
              </div>
              <div className="flex items-center gap-3">
                <Progress value={readinessScore} className="flex-1" />
                <span className={`text-xl font-bold ${getColor(readinessScore)}`}>{readinessScore}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{completedItems} of {totalItems} documents ready</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories */}
      {CHECKLIST_CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const catCompleted = cat.items.filter((item) => checked.has(item.id)).length;
        const catTotal = cat.items.length;
        return (
          <Card key={cat.category} className={`${cat.border} bg-gradient-to-br ${cat.gradient}`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${cat.gradient.replace("/10", "/20")}`}>
                    <Icon className={`h-4 w-4 ${cat.color}`} />
                  </div>
                  {cat.category}
                </span>
                <Badge variant="secondary" className="text-[10px]">{catCompleted}/{catTotal}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cat.items.map((item) => (
                <label key={item.id} className="flex items-center gap-3 cursor-pointer group">
                  <Checkbox checked={checked.has(item.id)} onCheckedChange={() => toggle(item.id)} />
                  <span className={`text-sm ${checked.has(item.id) ? "line-through text-muted-foreground" : ""}`}>{item.label}</span>
                  {checked.has(item.id) && <CheckCircle2 className="h-4 w-4 text-emerald-400 ml-auto" />}
                </label>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
