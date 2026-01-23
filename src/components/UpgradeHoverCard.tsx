import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  HoverCard, 
  HoverCardContent, 
  HoverCardTrigger 
} from "@/components/ui/hover-card";
import { useSubscription, SUBSCRIPTION_TIERS, SubscriptionTier } from "@/hooks/useSubscription";
import { 
  Sparkles, 
  Crown, 
  CheckCircle2, 
  ArrowRight,
  Zap,
  Star
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

const tierOrder: SubscriptionTier[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];

const tierConfig: Record<SubscriptionTier, {
  label: string;
  color: string;
  bgColor: string;
  gradient: string;
}> = {
  free: { label: "Free", color: "text-muted-foreground", bgColor: "bg-muted/50", gradient: "from-muted to-muted" },
  starter: { label: "Starter", color: "text-blue-600", bgColor: "bg-blue-500/10", gradient: "from-blue-500 to-blue-600" },
  growth: { label: "Growth", color: "text-green-600", bgColor: "bg-green-500/10", gradient: "from-green-500 to-green-600" },
  professional: { label: "Professional", color: "text-primary", bgColor: "bg-primary/10", gradient: "from-primary to-accent" },
  agency: { label: "Agency", color: "text-purple-600", bgColor: "bg-purple-500/10", gradient: "from-purple-500 to-purple-600" },
  enterprise: { label: "Enterprise", color: "text-accent", bgColor: "bg-accent/10", gradient: "from-accent to-primary" },
};

function getNextTier(currentTier: SubscriptionTier): SubscriptionTier | null {
  const currentIndex = tierOrder.indexOf(currentTier);
  if (currentIndex === -1 || currentIndex >= tierOrder.length - 1) return null;
  return tierOrder[currentIndex + 1];
}

interface UpgradeHoverCardProps {
  children: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}

export function UpgradeHoverCard({ children, side = "bottom", align = "center" }: UpgradeHoverCardProps) {
  const { tier } = useSubscription();
  const nextTier = getNextTier(tier);
  const nextTierDetails = nextTier ? SUBSCRIPTION_TIERS[nextTier] : null;
  const nextTierConfig = nextTier ? tierConfig[nextTier] : null;
  const isMaxTier = tier === "enterprise";

  if (isMaxTier) {
    return (
      <HoverCard openDelay={100} closeDelay={100}>
        <HoverCardTrigger asChild>
          {children}
        </HoverCardTrigger>
        <HoverCardContent side={side} align={align} className="w-72 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center">
              <Crown className="h-5 w-5 text-white" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-foreground">Enterprise Plan</h4>
              <p className="text-xs text-muted-foreground">Full access to all features</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-traffic-green bg-traffic-green/10 rounded-lg px-3 py-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>You have maximum access</span>
          </div>
        </HoverCardContent>
      </HoverCard>
    );
  }

  if (!nextTier || !nextTierDetails || !nextTierConfig) {
    return <>{children}</>;
  }

  return (
    <HoverCard openDelay={100} closeDelay={100}>
      <HoverCardTrigger asChild>
        {children}
      </HoverCardTrigger>
      <HoverCardContent side={side} align={align} className="w-80 p-0 overflow-hidden">
        {/* Header with gradient */}
        <div className={cn("p-4 bg-gradient-to-r text-white", nextTierConfig.gradient)}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              <span className="font-display font-bold">{nextTierDetails.name}</span>
            </div>
            <Badge variant="secondary" className="bg-white/20 text-white border-0">
              ${nextTierDetails.monthlyPrice}/mo
            </Badge>
          </div>
          {nextTierDetails.annualDiscount && (
            <p className="text-xs text-white/80 mt-1">
              Save {nextTierDetails.annualDiscount}% with annual billing
            </p>
          )}
        </div>

        {/* Features list */}
        <div className="p-4 space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            What you'll unlock
          </p>
          <ul className="space-y-2">
            {nextTierDetails.features.slice(0, 4).map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-traffic-green flex-shrink-0 mt-0.5" />
                <span className="text-foreground">{feature}</span>
              </li>
            ))}
            {nextTierDetails.features.length > 4 && (
              <li className="text-xs text-muted-foreground pl-6">
                +{nextTierDetails.features.length - 4} more features
              </li>
            )}
          </ul>

          {/* CTA */}
          <Button asChild className="w-full mt-2 gap-2">
            <Link to="/pricing">
              <Sparkles className="h-4 w-4" />
              View All Plans
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

// Compact version for header
export function UpgradeButton() {
  const { tier } = useSubscription();
  const nextTier = getNextTier(tier);
  const nextTierDetails = nextTier ? SUBSCRIPTION_TIERS[nextTier] : null;
  const isMaxTier = tier === "enterprise";
  
  const upgradeText = nextTierDetails 
    ? `Upgrade to ${nextTierDetails.name}` 
    : "Manage Plan";

  return (
    <UpgradeHoverCard side="bottom" align="end">
      {isMaxTier ? (
        <Link to="/pricing">
          <Button 
            size="sm"
            variant="outline"
            className="gap-1.5 border-accent text-accent hover:bg-accent/10"
          >
            <Crown className="h-4 w-4" />
            <span className="hidden sm:inline">Enterprise</span>
          </Button>
        </Link>
      ) : (
        <Link to="/pricing">
          <Button 
            size="sm"
            className="bg-gradient-to-r from-accent to-primary text-accent-foreground hover:opacity-90 gap-1.5"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">{upgradeText}</span>
            <span className="sm:hidden">Upgrade</span>
          </Button>
        </Link>
      )}
    </UpgradeHoverCard>
  );
}
