import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, GraduationCap, ArrowRight, CalendarDays } from "lucide-react";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { COACHING_MONTHLY, type TierKey } from "@/lib/pricing/recommenderLogic";
import { toast } from "sonner";

interface Props {
  recommendedTier?: TierKey | null;
}

const TIER_ORDER: TierKey[] = ["starter", "growth", "professional", "agency", "enterprise"];

const CLIENT_BAND: Record<TierKey, string> = {
  starter: "Under 5 clients",
  growth: "5–15 clients",
  professional: "15–30 clients",
  agency: "30–100 clients",
  enterprise: "100+ / multi-location",
};

const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`;

export function PlanComparisonGrid({ recommendedTier }: Props) {
  const { createCheckout } = useSubscription();
  const [loadingTier, setLoadingTier] = useState<TierKey | null>(null);

  async function handleAppCheckout(tier: TierKey) {
    if (tier === "enterprise") {
      window.location.href = "/consultation";
      return;
    }
    const tierConfig = SUBSCRIPTION_TIERS[tier];
    if (!tierConfig) return;
    setLoadingTier(tier);
    try {
      const url = await createCheckout(tierConfig.priceId, false);
      if (url) window.location.href = url;
    } catch {
      toast.error("Could not start checkout. Please try again.");
    } finally {
      setLoadingTier(null);
    }
  }

  function handleBundleCTA(tier: TierKey) {
    window.location.href = `/consultation?tier=${tier}&coaching=1`;
  }

  return (
    <section className="py-10 bg-background">
      <div className="container px-4 max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 mb-3">
            <CalendarDays className="h-3 w-3 mr-1" />
            Free 3-Day Intensive onboarding included with every plan
          </Badge>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Compare every plan — App alone vs. App + Year of Coaching
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-2xl mx-auto">
            Annual all-in pricing. Coaching bundles save ~10% vs. buying it monthly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TIER_ORDER.map((tier, idx) => {
            const cfg = SUBSCRIPTION_TIERS[tier];
            const isEnterprise = tier === "enterprise";
            const isRecommended = recommendedTier === tier;
            const annualApp = cfg.quarterlyPrice * 4;
            const annualCoaching = COACHING_MONTHLY[tier] * 12;
            const bundleTotal = annualApp + annualCoaching;
            const bundleSavings = Math.round(annualCoaching * 0.1);

            return (
              <motion.div
                key={tier}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <Card
                  className={`h-full flex flex-col overflow-hidden ${
                    isRecommended ? "border-2 border-primary shadow-2xl ring-2 ring-primary/20" : "border-border"
                  }`}
                >
                  {/* Header */}
                  <div
                    className={`p-4 border-b border-border ${
                      isRecommended ? "bg-gradient-to-br from-primary/10 to-primary/5" : "bg-muted/30"
                    }`}
                  >
                    {isRecommended && (
                      <Badge className="bg-primary text-primary-foreground mb-2 gap-1">
                        <Sparkles className="h-3 w-3" />
                        Recommended for you
                      </Badge>
                    )}
                    <h3 className="font-display text-lg font-bold text-foreground">{cfg.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{CLIENT_BAND[tier]}</p>
                  </div>

                  {/* App-only block */}
                  <div className="p-4 border-b border-dashed border-border">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                      App only
                    </div>
                    {isEnterprise ? (
                      <div className="text-2xl font-bold text-foreground mb-1">Custom</div>
                    ) : (
                      <>
                        <div className="text-2xl font-bold text-foreground">{fmt(cfg.quarterlyPrice)}</div>
                        <div className="text-[11px] text-muted-foreground">/ quarter (billed every 3 mo)</div>
                        <div className="text-[11px] text-muted-foreground mb-2">
                          or {fmt(annualApp)}/yr all-in
                        </div>
                      </>
                    )}
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mb-3 flex items-center gap-1">
                      <Check className="h-3 w-3" /> Free 3-Day Intensive onboarding
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => handleAppCheckout(tier)}
                      disabled={loadingTier === tier}
                    >
                      {isEnterprise ? "Talk to sales" : "Start app trial"}
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>

                  {/* Bundle block */}
                  <div className={`p-4 flex-1 flex flex-col ${isRecommended ? "bg-primary/5" : ""}`}>
                    <div className="text-[10px] uppercase tracking-wider text-primary font-semibold mb-1 flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" /> App + Year of Coaching
                    </div>
                    {isEnterprise ? (
                      <div className="text-2xl font-bold text-foreground mb-1">Custom</div>
                    ) : (
                      <>
                        <div className="text-2xl font-bold text-foreground">{fmt(bundleTotal)}</div>
                        <div className="text-[11px] text-muted-foreground mb-2">/ year all-in</div>
                      </>
                    )}
                    <ul className="text-[11px] text-foreground/80 space-y-1 mb-3 flex-1">
                      {!isEnterprise && (
                        <>
                          <li className="flex gap-1">
                            <Check className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                            <span>{fmt(annualApp)} app</span>
                          </li>
                          <li className="flex gap-1">
                            <Check className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                            <span>
                              {fmt(annualCoaching)} coaching (12 × {fmt(COACHING_MONTHLY[tier])})
                            </span>
                          </li>
                        </>
                      )}
                      <li className="flex gap-1">
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          Free 3-Day Intensive onboarding
                        </span>
                      </li>
                      {!isEnterprise && (
                        <li className="flex gap-1">
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                            Save ~{fmt(bundleSavings)} vs. monthly
                          </span>
                        </li>
                      )}
                    </ul>
                    <Button
                      variant={isRecommended ? "default" : "secondary"}
                      size="sm"
                      className="w-full"
                      onClick={() => handleBundleCTA(tier)}
                    >
                      {isEnterprise ? "Talk to sales" : "Reserve coaching"}
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
