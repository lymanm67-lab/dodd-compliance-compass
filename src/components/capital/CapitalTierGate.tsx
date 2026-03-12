import { ReactNode } from "react";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Sparkles, CreditCard, Building2, TrendingUp, Award } from "lucide-react";
import { Link } from "react-router-dom";
import type { SubscriptionTier } from "@/hooks/useSubscription";

// Map Capital module tiers to the platform subscription tiers
const CAPITAL_TIER_MAP: Record<string, { requiredTier: SubscriptionTier; label: string; icon: typeof CreditCard; color: string; gradient: string }> = {
  "credit-intelligence": {
    requiredTier: "growth",
    label: "Credit Intelligence",
    icon: CreditCard,
    color: "text-emerald-400",
    gradient: "from-emerald-500/10 to-green-500/10",
  },
  "business-credit": {
    requiredTier: "professional",
    label: "Business Credit Builder",
    icon: Building2,
    color: "text-indigo-400",
    gradient: "from-indigo-500/10 to-violet-500/10",
  },
  "agency-financial": {
    requiredTier: "agency",
    label: "Agency Financial Intelligence",
    icon: TrendingUp,
    color: "text-cyan-400",
    gradient: "from-cyan-500/10 to-teal-500/10",
  },
  "agency-growth": {
    requiredTier: "enterprise",
    label: "Agency Growth Intelligence",
    icon: Award,
    color: "text-amber-400",
    gradient: "from-amber-500/10 to-yellow-500/10",
  },
};

const TIER_ORDER: SubscriptionTier[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];

function getTierIndex(tier: SubscriptionTier): number {
  return TIER_ORDER.indexOf(tier);
}

interface CapitalTierGateProps {
  tier: string;
  children: ReactNode;
}

export function CapitalTierGate({ tier, children }: CapitalTierGateProps) {
  const { tier: userTier, loading, isConsultingClient } = useSubscription();
  
  const config = CAPITAL_TIER_MAP[tier];
  if (!config) return <>{children}</>;

  if (loading) {
    return <div className="animate-pulse bg-muted rounded-lg h-32" />;
  }

  // Consulting clients and enterprise users get full access
  if (isConsultingClient || getTierIndex(userTier) >= getTierIndex(config.requiredTier)) {
    return <>{children}</>;
  }

  const Icon = config.icon;
  const requiredTierConfig = SUBSCRIPTION_TIERS[config.requiredTier];

  return (
    <Card className={`border-dashed border-2 border-muted-foreground/25 bg-gradient-to-br ${config.gradient}`}>
      <CardHeader className="text-center">
        <div className={`mx-auto mb-4 p-4 rounded-full ${config.gradient.replace("from-", "bg-").split(" ")[0]}`}>
          <Lock className={`h-6 w-6 ${config.color}`} />
        </div>
        <div className="flex items-center justify-center gap-2 mb-2">
          <Icon className={`h-5 w-5 ${config.color}`} />
          <Badge variant="outline" className={config.color}>{config.label}</Badge>
        </div>
        <CardTitle className="text-lg">Upgrade to Unlock {config.label}</CardTitle>
        <CardDescription>
          This module requires a {requiredTierConfig?.name || config.requiredTier} plan or higher
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <div className="text-sm text-muted-foreground max-w-md mx-auto">
          {tier === "credit-intelligence" && "Access personal credit analysis, Metro2 compliance scanning, and eOSCAR dispute preparation tools."}
          {tier === "business-credit" && "Monitor PAYDEX scores, explore vendor tradelines, research banking intelligence, and plan your capital stack."}
          {tier === "agency-financial" && "Track payroll runway, Medicaid receivables, DSCR ratios, and analyze bank statements for financial health."}
          {tier === "agency-growth" && "Evaluate business bankability, monitor survival index, assess financial risks, and simulate funding scenarios."}
        </div>
        <Link to="/pricing">
          <Button className="gap-2">
            <Sparkles className="h-4 w-4" />
            View Plans & Upgrade
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
