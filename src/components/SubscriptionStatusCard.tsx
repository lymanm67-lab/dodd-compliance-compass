import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useSubscription, SUBSCRIPTION_TIERS, SubscriptionTier } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { 
  Crown, 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  Zap,
  CheckCircle2,
  Settings,
  Loader2
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

const tierConfig: Record<SubscriptionTier, {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: typeof Crown;
}> = {
  free: {
    label: "Free",
    color: "text-muted-foreground",
    bgColor: "bg-muted/50",
    borderColor: "border-muted",
    icon: Zap,
  },
  starter: {
    label: "Starter",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    icon: Zap,
  },
  growth: {
    label: "Growth",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: Sparkles,
  },
  professional: {
    label: "Professional",
    color: "text-primary",
    bgColor: "bg-primary/10",
    borderColor: "border-primary/30",
    icon: Crown,
  },
  agency: {
    label: "Agency",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    icon: Crown,
  },
  enterprise: {
    label: "Enterprise",
    color: "text-accent",
    bgColor: "bg-accent/10",
    borderColor: "border-accent/30",
    icon: Crown,
  },
};

const tierOrder: SubscriptionTier[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];

function getNextTier(currentTier: SubscriptionTier): SubscriptionTier | null {
  const currentIndex = tierOrder.indexOf(currentTier);
  if (currentIndex === -1 || currentIndex >= tierOrder.length - 1) return null;
  return tierOrder[currentIndex + 1];
}

export function SubscriptionStatusCard() {
  const { user } = useAuth();
  const { 
    tier, 
    subscribed, 
    subscriptionEnd, 
    isTrial, 
    trialEnd, 
    isConsultingClient,
    loading,
    openCustomerPortal
  } = useSubscription();

  if (!user) {
    return (
      <Card className="border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardContent className="py-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">
              Unlock Premium Features
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Sign in to access your subscription and manage your plan.
            </p>
            <Button asChild>
              <Link to="/auth">
                Sign In to Continue
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading subscription...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const config = tierConfig[tier];
  const TierIcon = config.icon;
  const nextTier = getNextTier(tier);
  const nextTierConfig = nextTier ? tierConfig[nextTier] : null;
  const nextTierDetails = nextTier ? SUBSCRIPTION_TIERS[nextTier] : null;

  // Calculate days remaining
  const daysRemaining = subscriptionEnd 
    ? differenceInDays(parseISO(subscriptionEnd), new Date())
    : null;

  const trialDaysRemaining = trialEnd
    ? differenceInDays(parseISO(trialEnd), new Date())
    : null;

  return (
    <Card className={cn("border-2", config.borderColor, config.bgColor)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg flex items-center gap-2 whitespace-nowrap">
            <TierIcon className={cn("h-5 w-5 flex-shrink-0", config.color)} />
            Your Plan
          </CardTitle>
          {subscribed && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => openCustomerPortal()}
              className="text-muted-foreground hover:text-foreground"
            >
              <Settings className="h-4 w-4 mr-1" />
              Manage
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Plan Badge */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <Badge className={cn("text-sm sm:text-base px-2 sm:px-3 py-1 whitespace-nowrap", config.bgColor, config.color, "border", config.borderColor)}>
            {config.label}
            {isTrial && <span className="hidden sm:inline"> (Trial)</span>}
            {isTrial && <span className="sm:hidden"> Trial</span>}
            {isConsultingClient && <span className="hidden sm:inline"> (Consulting)</span>}
            {isConsultingClient && <span className="sm:hidden"> Consult</span>}
          </Badge>
          {subscribed && (
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-traffic-green" />
              Active
            </span>
          )}
        </div>

        {/* Trial or Subscription End Info */}
        {isTrial && trialDaysRemaining !== null && trialDaysRemaining > 0 && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <div className="flex items-center gap-2 text-amber-600 mb-2">
              <Calendar className="h-4 w-4" />
              <span className="font-medium text-sm">Trial Period</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {trialDaysRemaining} days remaining • Ends {format(parseISO(trialEnd!), "MMM d, yyyy")}
            </p>
            <Progress 
              value={Math.max(0, 100 - (trialDaysRemaining / 30) * 100)} 
              className="mt-2 h-2"
            />
          </div>
        )}

        {subscribed && subscriptionEnd && !isTrial && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              Renews {format(parseISO(subscriptionEnd), "MMMM d, yyyy")}
              {daysRemaining !== null && daysRemaining <= 7 && (
                <span className="text-amber-600 ml-1">({daysRemaining} days)</span>
              )}
            </span>
          </div>
        )}

        {/* Quick Upgrade Section */}
        {nextTier && nextTierDetails && (
          <div className="pt-3 border-t border-border">
            <p className="text-sm text-muted-foreground mb-3">
              Upgrade to <span className={cn("font-medium", nextTierConfig?.color)}>{nextTierDetails.name}</span> for:
            </p>
            <ul className="space-y-1.5 mb-4">
              {nextTierDetails.features.slice(0, 3).map((feature, idx) => (
                <li key={idx} className="text-sm flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-traffic-green flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="w-full gap-2 bg-gradient-to-r from-accent to-primary text-accent-foreground">
              <Link to="/pricing">
                <Sparkles className="h-4 w-4" />
                Upgrade to {nextTierDetails.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}

        {/* Enterprise users - no upgrade needed */}
        {tier === "enterprise" && (
          <div className="pt-3 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-traffic-green">
              <CheckCircle2 className="h-4 w-4" />
              <span>You have access to all features</span>
            </div>
          </div>
        )}

        {/* Free tier CTA */}
        {tier === "free" && !subscribed && (
          <Button asChild className="w-full gap-2 bg-gradient-to-r from-accent to-primary text-accent-foreground">
            <Link to="/pricing">
              <Sparkles className="h-4 w-4" />
              View Plans & Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
