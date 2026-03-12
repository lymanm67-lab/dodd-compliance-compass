import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard, Shield, FileWarning, TrendingUp, Hospital, Clock, Calculator,
  Activity, Building2, Lock, Bot, ShieldAlert, Gauge, Landmark, Layers,
  Award, BarChart3, ClipboardCheck
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const modules = [
  // Tier 1
  { id: "credit", label: "Credit Overview", icon: CreditCard, color: "text-emerald-400", gradient: "from-emerald-500/10 to-green-500/10", border: "border-emerald-500/20", desc: "Import & analyze credit reports from all three bureaus", tier: "Credit Intelligence" },
  { id: "metro2", label: "Metro2 Risk Scanner", icon: Shield, color: "text-red-400", gradient: "from-red-500/10 to-rose-500/10", border: "border-red-500/20", desc: "Detect Metro2 reporting inconsistencies", tier: "Credit Intelligence" },
  { id: "disputes", label: "Dispute Manager", icon: FileWarning, color: "text-amber-400", gradient: "from-amber-500/10 to-yellow-500/10", border: "border-amber-500/20", desc: "Prepare eOSCAR-compatible dispute packages", tier: "Credit Intelligence" },
  // Tier 2
  { id: "biz-credit", label: "Business Credit", icon: Building2, color: "text-teal-400", gradient: "from-teal-500/10 to-cyan-500/10", border: "border-teal-500/20", desc: "Step-by-step business credit roadmap", tier: "Business Credit" },
  { id: "paydex", label: "PAYDEX Monitor", icon: Gauge, color: "text-orange-400", gradient: "from-orange-500/10 to-amber-500/10", border: "border-orange-500/20", desc: "Track PAYDEX & business credit bureau scores", tier: "Business Credit" },
  { id: "ibanknet", label: "Banking Intelligence", icon: Landmark, color: "text-indigo-400", gradient: "from-indigo-500/10 to-blue-500/10", border: "border-indigo-500/20", desc: "Research banks by size, location & lending activity", tier: "Business Credit" },
  { id: "capital-stack", label: "Capital Stack Planner", icon: Layers, color: "text-violet-400", gradient: "from-violet-500/10 to-purple-500/10", border: "border-violet-500/20", desc: "Visual funding sequence from vendor credit to SBA", tier: "Business Credit" },
  // Tier 3
  { id: "payroll", label: "Payroll Runway", icon: Clock, color: "text-orange-400", gradient: "from-orange-500/10 to-amber-500/10", border: "border-orange-500/20", desc: "Days of payroll coverage remaining", tier: "Agency Financial" },
  { id: "medicaid", label: "Medicaid Pipeline", icon: Hospital, color: "text-blue-400", gradient: "from-blue-500/10 to-indigo-500/10", border: "border-blue-500/20", desc: "Track claims & receivable pipeline", tier: "Agency Financial" },
  { id: "funding", label: "Funding Readiness", icon: TrendingUp, color: "text-cyan-400", gradient: "from-cyan-500/10 to-teal-500/10", border: "border-cyan-500/20", desc: "Proprietary 0-100 funding readiness score", tier: "Agency Financial" },
  { id: "dscr", label: "DSCR Calculator", icon: Calculator, color: "text-lime-400", gradient: "from-lime-500/10 to-green-500/10", border: "border-lime-500/20", desc: "Debt Service Coverage Ratio analysis", tier: "Agency Financial" },
  { id: "bank-analyzer", label: "Bank Statement Analyzer", icon: BarChart3, color: "text-emerald-400", gradient: "from-emerald-500/10 to-teal-500/10", border: "border-emerald-500/20", desc: "Analyze statements for Bank Health Score", tier: "Agency Financial" },
  // Tier 4
  { id: "bankability", label: "Bankability Score", icon: Award, color: "text-yellow-400", gradient: "from-yellow-500/10 to-amber-500/10", border: "border-yellow-500/20", desc: "0-100 lender attractiveness evaluation", tier: "Agency Growth" },
  { id: "survival", label: "Survival Index", icon: Activity, color: "text-rose-400", gradient: "from-rose-500/10 to-pink-500/10", border: "border-rose-500/20", desc: "Predictive health score for your agency", tier: "Agency Growth" },
  { id: "risk-radar", label: "Financial Risk Radar", icon: ShieldAlert, color: "text-red-400", gradient: "from-red-500/10 to-orange-500/10", border: "border-red-500/20", desc: "Monitor emerging financial risks", tier: "Agency Growth" },
  { id: "simulator", label: "Funding Simulator", icon: Calculator, color: "text-violet-400", gradient: "from-violet-500/10 to-purple-500/10", border: "border-violet-500/20", desc: "Simulate factoring, bridge loans & more", tier: "Agency Growth" },
  { id: "loan-ready", label: "Loan Readiness", icon: ClipboardCheck, color: "text-cyan-400", gradient: "from-cyan-500/10 to-blue-500/10", border: "border-cyan-500/20", desc: "Track lender-required documents", tier: "Agency Growth" },
  // Shared tools
  { id: "compliance", label: "AI Compliance Officer", icon: ShieldAlert, color: "text-pink-500", gradient: "from-pink-500/10 to-fuchsia-500/10", border: "border-pink-500/20", desc: "Predictive DODD audit risk assessment", tier: null },
  { id: "vault", label: "Document Vault", icon: Lock, color: "text-green-400", gradient: "from-green-500/10 to-emerald-500/10", border: "border-green-500/20", desc: "Encrypted financial document storage", tier: null },
  { id: "coach", label: "AI Financial Coach", icon: Bot, color: "text-pink-400", gradient: "from-pink-500/10 to-rose-500/10", border: "border-pink-500/20", desc: "AI-powered credit & financial guidance", tier: null },
];

// Group modules by tier
const TIER_ORDER = ["Credit Intelligence", "Business Credit", "Agency Financial", "Agency Growth"];

interface Props {
  onNavigate: (tab: string) => void;
}

export function CapitalDashboardOverview({ onNavigate }: Props) {
  const { user } = useAuth();

  const { data: accountCount = 0 } = useQuery({
    queryKey: ["credit-accounts-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase.from("credit_accounts").select("*", { count: "exact", head: true }).eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const { data: disputeCount = 0 } = useQuery({
    queryKey: ["disputes-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase.from("credit_disputes").select("*", { count: "exact", head: true }).eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const { data: docCount = 0 } = useQuery({
    queryKey: ["docs-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase.from("financial_documents").select("*", { count: "exact", head: true }).eq("user_id", user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const statMap: Record<string, string> = {
    credit: accountCount > 0 ? `${accountCount} accounts` : "",
    disputes: disputeCount > 0 ? `${disputeCount} active` : "",
    vault: docCount > 0 ? `${docCount} docs` : "",
  };

  // Group and render
  const tieredModules = TIER_ORDER.map((tier) => ({
    tier,
    items: modules.filter((m) => m.tier === tier),
  }));
  const sharedModules = modules.filter((m) => m.tier === null);

  return (
    <div className="space-y-8">
      {tieredModules.map(({ tier, items }) => (
        <div key={tier}>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="text-xs">{tier}</Badge>
            <div className="flex-1 h-px bg-border/50" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((mod) => {
              const Icon = mod.icon;
              const stat = statMap[mod.id];
              return (
                <Card
                  key={mod.id}
                  className={`cursor-pointer ${mod.border} bg-gradient-to-br ${mod.gradient} transition-all hover:shadow-lg group hover:scale-[1.02]`}
                  onClick={() => onNavigate(mod.id)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${mod.gradient.replace('/10', '/20')}`}>
                          <Icon className={`h-4 w-4 ${mod.color} group-hover:scale-110 transition-transform`} />
                        </div>
                        {mod.label}
                      </span>
                      {stat && <Badge variant="secondary" className="text-[10px]">{stat}</Badge>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{mod.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}

      {/* Shared Tools */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="outline" className="text-xs">Shared Tools</Badge>
          <div className="flex-1 h-px bg-border/50" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sharedModules.map((mod) => {
            const Icon = mod.icon;
            const stat = statMap[mod.id];
            return (
              <Card
                key={mod.id}
                className={`cursor-pointer ${mod.border} bg-gradient-to-br ${mod.gradient} transition-all hover:shadow-lg group hover:scale-[1.02]`}
                onClick={() => onNavigate(mod.id)}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${mod.gradient.replace('/10', '/20')}`}>
                        <Icon className={`h-4 w-4 ${mod.color} group-hover:scale-110 transition-transform`} />
                      </div>
                      {mod.label}
                    </span>
                    {stat && <Badge variant="secondary" className="text-[10px]">{stat}</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">{mod.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
