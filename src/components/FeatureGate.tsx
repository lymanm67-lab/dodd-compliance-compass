import { ReactNode } from "react";
import { useSubscription, SubscriptionTier, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

interface FeatureGateProps {
  feature: string;
  children: ReactNode;
  fallback?: ReactNode;
  requiredTier?: SubscriptionTier;
  showUpgradePrompt?: boolean;
}

// Map features to minimum required tier
const FEATURE_TIER_MAP: Record<string, SubscriptionTier> = {
  // Free features (available to all)
  static_resources: "free",
  basic_training: "free",
  dodd_changes_basic: "free",
  mui_reporting_basic: "free",
  waiver_comparison: "free",
  lifecourse_framework: "free",
  county_boards_directory: "free",
  provider_search: "free",
  county_map: "free",
  sustaining_assessment: "free",
  sustaining_daily_weekly: "free",
  
  // Starter features ($29)
  snapshot_limited: "starter",
  sustaining_monthly: "starter",
  
  // Growth features ($69)
  idea_evaluator_limited: "growth",
  saved_ideas: "growth",
  compliance_calendar: "growth",
  training_videos_full: "growth",
  county_favorites: "growth",
  county_contact_forms: "growth",
  sustaining_quarterly_annual: "growth",
  sustaining_weekly_huddle: "growth",
  sustaining_reminder_setup: "growth",
  
  // Professional features ($99)
  snapshot_unlimited: "professional",
  idea_evaluator_unlimited: "professional",
  pdf_exports: "professional",
  certification_tracker: "professional",
  site_prep: "professional",
  live_dodd_sync: "professional",
  mui_reporting_full: "professional",
  county_comparison: "professional",
  sustaining_audit_scenarios: "professional",
  sustaining_hr_hub_basic: "professional",
  sustaining_pdf_export: "professional",
  
  // Agency features ($179)
  document_vault: "agency",
  poc_helper: "agency",
  iwill_tracker: "agency",
  mindset_tools: "agency",
  ai_assistant: "agency",
  dodd_changes_full: "agency",
  agency_startup_full: "agency",
  sustaining_hr_hub_full: "agency",
  sustaining_networking: "agency",
  sustaining_assessment_history: "agency",
  
  // NetLink (Card Swap) features - Growth+ tier
  netlink_card_creation: "growth",
  netlink_contacts: "growth",
  netlink_network: "growth",
  netlink_scanning: "free", // Basic scanning is free
  
  // Enterprise features ($349)
  teams: "enterprise",
  command_dashboard: "enterprise",
  progress_analytics: "enterprise",
  priority_support: "enterprise",
};

const TIER_ORDER: SubscriptionTier[] = ["free", "starter", "growth", "professional", "agency", "enterprise"];

function getTierIndex(tier: SubscriptionTier): number {
  return TIER_ORDER.indexOf(tier);
}

export function FeatureGate({
  feature,
  children,
  fallback,
  requiredTier,
  showUpgradePrompt = true,
}: FeatureGateProps) {
  const { tier, hasFeatureAccess, loading } = useSubscription();

  if (loading) {
    return (
      <div className="animate-pulse bg-muted rounded-lg h-32" />
    );
  }

  const hasAccess = hasFeatureAccess(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showUpgradePrompt) {
    return null;
  }

  const minimumTier = requiredTier || FEATURE_TIER_MAP[feature] || "professional";
  const tierConfig = SUBSCRIPTION_TIERS[minimumTier as keyof typeof SUBSCRIPTION_TIERS];

  return (
    <Card className="border-dashed border-2 border-muted-foreground/25">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 rounded-full bg-primary/10">
          <Lock className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-lg">Upgrade to Unlock</CardTitle>
        <CardDescription>
          This feature requires a {tierConfig?.name || minimumTier} plan or higher
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <Link to="/pricing">
          <Button className="gap-2">
            <Sparkles className="h-4 w-4" />
            View Plans
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// Hook to check tier access
export function useTierAccess(requiredTier: SubscriptionTier): boolean {
  const { tier } = useSubscription();
  return getTierIndex(tier) >= getTierIndex(requiredTier);
}

// Component to show content only for certain tiers
interface TierGateProps {
  requiredTier: SubscriptionTier;
  children: ReactNode;
  fallback?: ReactNode;
}

export function TierGate({ requiredTier, children, fallback }: TierGateProps) {
  const hasAccess = useTierAccess(requiredTier);
  
  if (hasAccess) {
    return <>{children}</>;
  }
  
  return fallback ? <>{fallback}</> : null;
}
