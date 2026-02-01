import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Crown, Sparkles, ArrowRight, Lock } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";

interface InPageUpgradeCTAProps {
  requiredTier: "growth" | "professional" | "agency" | "enterprise";
  featureName: string;
  featureDescription?: string;
  variant?: "banner" | "card" | "inline";
  className?: string;
}

const tierConfig = {
  growth: {
    name: "Growth",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    borderColor: "border-blue-200 dark:border-blue-800",
    price: "$69/mo",
  },
  professional: {
    name: "Professional",
    color: "from-accent to-yellow-500",
    bgColor: "bg-accent/5",
    borderColor: "border-accent/30",
    price: "$129/mo",
  },
  agency: {
    name: "Agency",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50 dark:bg-purple-950/30",
    borderColor: "border-purple-200 dark:border-purple-800",
    price: "$179/mo",
  },
  enterprise: {
    name: "Enterprise",
    color: "from-emerald-500 to-teal-600",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
    borderColor: "border-emerald-200 dark:border-emerald-800",
    price: "$449/mo",
  },
};

export function InPageUpgradeCTA({
  requiredTier,
  featureName,
  featureDescription,
  variant = "banner",
  className = "",
}: InPageUpgradeCTAProps) {
  const { tier } = useSubscription();
  const config = tierConfig[requiredTier];

  // Check if user has access
  const tierOrder = ["free", "starter", "growth", "professional", "agency", "enterprise"];
  const userTierIndex = tierOrder.indexOf(tier || "free");
  const requiredTierIndex = tierOrder.indexOf(requiredTier);
  
  if (userTierIndex >= requiredTierIndex) {
    return null; // User has access, don't show upgrade CTA
  }

  if (variant === "inline") {
    return (
      <div className={`flex items-center gap-2 text-sm text-muted-foreground ${className}`}>
        <Lock className="h-4 w-4" />
        <span>{config.name} feature</span>
        <Link to="/pricing" className="text-primary hover:underline font-medium">
          Upgrade →
        </Link>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <Card className={`${config.bgColor} ${config.borderColor} border-2 border-dashed ${className}`}>
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
            <Crown className="h-6 w-6 text-white" />
          </div>
          <h3 className="font-semibold text-lg mb-2">{featureName}</h3>
          {featureDescription && (
            <p className="text-muted-foreground text-sm mb-4">{featureDescription}</p>
          )}
          <p className="text-sm text-muted-foreground mb-4">
            Available with {config.name} plan ({config.price})
          </p>
          <Link to="/pricing">
            <Button className="gap-2">
              <Sparkles className="h-4 w-4" />
              Upgrade to {config.name}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  // Default: banner variant
  return (
    <div className={`bg-gradient-to-r ${config.color} text-white rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">{featureName} is a {config.name} feature</p>
            {featureDescription && (
              <p className="text-sm text-white/80">{featureDescription}</p>
            )}
          </div>
        </div>
        <Link to="/pricing">
          <Button className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">
            Upgrade Now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

// Simpler version for within feature cards
export function UpgradeBadge({ tier }: { tier: "growth" | "professional" | "agency" | "enterprise" }) {
  const config = tierConfig[tier];
  return (
    <Link 
      to="/pricing"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${config.color} text-white hover:opacity-90 transition-opacity`}
    >
      <Crown className="h-3 w-3" />
      {config.name}
    </Link>
  );
}
