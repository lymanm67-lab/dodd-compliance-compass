import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CreditCard, Shield, FileWarning, TrendingUp, Hospital, Clock, Calculator,
  Activity, Building2, Lock, Bot, ShieldAlert
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const modules = [
  { id: "credit", label: "Credit Overview", icon: CreditCard, color: "text-emerald-400", gradient: "from-emerald-500/10 to-green-500/10", border: "border-emerald-500/20", desc: "Import & analyze credit reports from all three bureaus" },
  { id: "metro2", label: "Metro2 Risk Scanner", icon: Shield, color: "text-red-400", gradient: "from-red-500/10 to-rose-500/10", border: "border-red-500/20", desc: "Detect Metro2 reporting inconsistencies" },
  { id: "disputes", label: "Dispute Manager", icon: FileWarning, color: "text-amber-400", gradient: "from-amber-500/10 to-yellow-500/10", border: "border-amber-500/20", desc: "Prepare eOSCAR-compatible dispute packages" },
  { id: "funding", label: "Funding Readiness", icon: TrendingUp, color: "text-cyan-400", gradient: "from-cyan-500/10 to-teal-500/10", border: "border-cyan-500/20", desc: "Proprietary 0-100 funding readiness score" },
  { id: "medicaid", label: "Medicaid Pipeline", icon: Hospital, color: "text-blue-400", gradient: "from-blue-500/10 to-indigo-500/10", border: "border-blue-500/20", desc: "Track claims submitted, pending, approved, denied" },
  { id: "payroll", label: "Payroll Runway", icon: Clock, color: "text-orange-400", gradient: "from-orange-500/10 to-amber-500/10", border: "border-orange-500/20", desc: "Days of payroll coverage remaining" },
  { id: "simulator", label: "Funding Simulator", icon: Calculator, color: "text-violet-400", gradient: "from-violet-500/10 to-purple-500/10", border: "border-violet-500/20", desc: "Simulate factoring, bridge loans, and more" },
  { id: "survival", label: "Survival Index", icon: Activity, color: "text-rose-400", gradient: "from-rose-500/10 to-pink-500/10", border: "border-rose-500/20", desc: "Predictive health score for your agency" },
  { id: "compliance", label: "AI Compliance Officer", icon: ShieldAlert, color: "text-pink-500", gradient: "from-pink-500/10 to-fuchsia-500/10", border: "border-pink-500/20", desc: "Predictive DODD audit risk assessment" },
  { id: "biz-credit", label: "Business Credit", icon: Building2, color: "text-indigo-400", gradient: "from-indigo-500/10 to-violet-500/10", border: "border-indigo-500/20", desc: "Step-by-step business credit roadmap" },
  { id: "vault", label: "Document Vault", icon: Lock, color: "text-green-400", gradient: "from-green-500/10 to-emerald-500/10", border: "border-green-500/20", desc: "Encrypted financial document storage" },
  { id: "coach", label: "AI Financial Coach", icon: Bot, color: "text-pink-400", gradient: "from-pink-500/10 to-rose-500/10", border: "border-pink-500/20", desc: "AI-powered credit & financial guidance" },
];

interface Props {
  onNavigate: (tab: string) => void;
}

export function CapitalDashboardOverview({ onNavigate }: Props) {
  const { user } = useAuth();

  // Live summary stats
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {modules.map((mod) => {
        const Icon = mod.icon;
        const stat = statMap[mod.id];
        return (
          <Card
            key={mod.id}
            className={`cursor-pointer ${mod.border} bg-gradient-to-br ${mod.gradient} transition-all hover:shadow-lg hover:shadow-${mod.color.replace('text-', '')}/5 group hover:scale-[1.02]`}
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
  );
}
