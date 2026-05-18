import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Check, Clock, CalendarDays, Sparkles, AlertTriangle, GraduationCap, ArrowRight, RotateCcw } from "lucide-react";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import {
  COACHING_MONTHLY,
  ONBOARDING_PRICE,
  ONBOARDING_LABEL,
  isIntensiveFree,
  labelClients,
  labelTier,
  type Recommendation,
  type SurveyAnswers,
  type OnboardingKey,
} from "@/lib/pricing/recommenderLogic";
import { toast } from "sonner";

interface Props {
  recommendation: Recommendation;
  answers: SurveyAnswers;
  onReset: () => void;
  onSeeAllPlans: () => void;
}

const fmt = (n: number) => `$${n.toLocaleString()}`;

export function RecommendedTierCard({ recommendation, answers, onReset, onSeeAllPlans }: Props) {
  // Default to 3-Day Intensive so the comparison reflects the standard onboarding the user expects
  const [onboarding, setOnboarding] = useState<OnboardingKey>("intensive");
  const { createCheckout } = useSubscription();
  const [loading, setLoading] = useState(false);

  const tier = recommendation.tier;
  const tierConfig = SUBSCRIPTION_TIERS[tier];
  const isEnterprise = tier === "enterprise";

  const quarterly = tierConfig.quarterlyPrice;
  const annualApp = quarterly * 4;
  const coachingMonthly = COACHING_MONTHLY[tier];
  const annualCoaching = coachingMonthly * 12;

  const intensiveFree = onboarding === "intensive" && isIntensiveFree(tier);
  const onboardingCost = intensiveFree ? 0 : ONBOARDING_PRICE[onboarding];
  const onboardingListPrice = ONBOARDING_PRICE[onboarding];

  const baseTotal = annualApp + onboardingCost;
  const bundleTotal = annualApp + annualCoaching + onboardingCost;
  const bundleSavings = Math.round(annualCoaching * 0.1) + (intensiveFree ? onboardingListPrice : 0);

  async function handleAppCheckout() {
    if (isEnterprise) {
      window.location.href = "/consultation";
      return;
    }
    setLoading(true);
    try {
      const url = await createCheckout(tierConfig.priceId, false);
      if (url) window.location.href = url;
    } catch {
      toast.error("Could not start checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleBundleCTA() {
    // Bundle requires coaching reservation — route to consultation
    window.location.href = `/consultation?tier=${tier}&coaching=1`;
  }

  return (
    <section className="py-12 bg-background">
      <div className="container px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center mb-6"
        >
          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 mb-3">
            <Sparkles className="h-3 w-3 mr-1" />
            Your recommended plan
          </Badge>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Based on your answers: <span className="text-primary">{labelTier(tier)}</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl mx-auto">{recommendation.whyText}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="overflow-hidden border-2 border-primary/30 shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 border-b border-border">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-primary font-semibold mb-1">
                    Recommended for you
                  </div>
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    {labelTier(tier)} · {labelClients(answers.clients)}
                  </h3>
                </div>
                {recommendation.urgencyBadge && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {recommendation.urgencyBadge}
                  </Badge>
                )}
              </div>
            </div>

            {/* Onboarding selector */}
            <div className="px-6 pt-6">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Choose your onboarding
              </div>
              <ToggleGroup
                type="single"
                value={onboarding}
                onValueChange={(v) => v && setOnboarding(v as OnboardingKey)}
                className="bg-muted/50 border border-border rounded-lg p-1 inline-flex"
              >
                <ToggleGroupItem value="express" className="px-3 py-1.5 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground text-sm">
                  <Clock className="h-3.5 w-3.5 mr-1.5" />
                  3-Hour Express
                  <span className="ml-1.5 text-xs opacity-80">$500</span>
                </ToggleGroupItem>
                <ToggleGroupItem value="intensive" className="px-3 py-1.5 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground text-sm">
                  <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
                  3-Day Intensive
                  <span className="ml-1.5 text-xs opacity-80">
                    {isIntensiveFree(tier) ? "FREE" : "$2,500"}
                  </span>
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            {/* Two price blocks side-by-side comparison */}
            <div className="p-6 grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2 -mb-2 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Compare: App alone vs. App + Year-long Coaching
              </div>
              {/* Base option */}
              <div className={`rounded-xl border p-5 ${recommendation.showBundleFirst ? "border-border bg-muted/30" : "border-primary bg-primary/5"}`}>
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                      Base option
                    </div>
                    <div className="font-semibold text-foreground text-lg">
                      App + {ONBOARDING_LABEL[onboarding]} Onboarding
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Self-serve compliance — no 1:1 coaching included
                    </div>
                  </div>
                  <div className="text-right">
                    {isEnterprise ? (
                      <div className="text-2xl font-bold text-foreground">Custom</div>
                    ) : (
                      <>
                        <div className="text-3xl font-bold text-foreground">{fmt(baseTotal)}</div>
                        <div className="text-xs text-muted-foreground">/ year all-in</div>
                      </>
                    )}
                  </div>
                </div>
                {!isEnterprise && (
                  <div className="text-xs text-muted-foreground mt-3 flex flex-wrap gap-x-3 gap-y-1">
                    <span>{fmt(quarterly)}/qtr app × 4</span>
                    <span>·</span>
                    <span>
                      {intensiveFree ? (
                        <><span className="line-through">{fmt(onboardingListPrice)}</span> <span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE</span> onboarding</>
                      ) : (
                        <>{fmt(onboardingListPrice)} onboarding</>
                      )}
                    </span>
                  </div>
                )}
                <Button
                  variant={recommendation.showBundleFirst ? "outline" : "default"}
                  size="sm"
                  className="mt-4"
                  onClick={handleAppCheckout}
                  disabled={loading}
                >
                  {isEnterprise ? "Talk to sales" : "Start 15-day free trial"}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Bundle option */}
              <div className={`relative rounded-xl border-2 p-5 ${recommendation.showBundleFirst ? "border-primary bg-primary/5 shadow-lg" : "border-border bg-muted/30"}`}>
                {recommendation.showBundleFirst && (
                  <div className="absolute -top-3 left-5">
                    <Badge className="bg-primary text-primary-foreground gap-1">
                      <Sparkles className="h-3 w-3" />
                      Best Value
                    </Badge>
                  </div>
                )}
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-primary mb-1 flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      Bundled with coaching
                    </div>
                    <div className="font-semibold text-foreground text-lg">
                      App + Year of 1:1 Coaching + {ONBOARDING_LABEL[onboarding]}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Dedicated consultant, monthly calls, audit prep
                    </div>
                  </div>
                  <div className="text-right">
                    {isEnterprise ? (
                      <div className="text-2xl font-bold text-foreground">Custom</div>
                    ) : (
                      <>
                        <div className="text-3xl font-bold text-foreground">{fmt(bundleTotal)}</div>
                        <div className="text-xs text-muted-foreground">/ year all-in</div>
                      </>
                    )}
                  </div>
                </div>

                {!isEnterprise && (
                  <ul className="text-xs text-foreground/80 mt-3 space-y-1.5">
                    <li className="flex gap-1.5"><Check className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" /> {fmt(annualApp)} app subscription</li>
                    <li className="flex gap-1.5"><Check className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" /> {fmt(annualCoaching)} coaching (12 × {fmt(coachingMonthly)})</li>
                    <li className="flex gap-1.5">
                      <Check className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                      {intensiveFree ? (
                        <span><span className="line-through text-muted-foreground mr-1">{fmt(onboardingListPrice)}</span><span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE</span> {ONBOARDING_LABEL[onboarding]} onboarding</span>
                      ) : (
                        <span>{fmt(onboardingListPrice)} {ONBOARDING_LABEL[onboarding]} onboarding</span>
                      )}
                    </li>
                  </ul>
                )}

                {!isEnterprise && (
                  <div className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Bundle credit: ~{fmt(bundleSavings)} vs buying separately
                  </div>
                )}

                <Button
                  variant={recommendation.showBundleFirst ? "default" : "outline"}
                  size="sm"
                  className="mt-4"
                  onClick={handleBundleCTA}
                >
                  {isEnterprise ? "Talk to sales" : "Reserve coaching"}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-5 pt-2 flex items-center justify-between flex-wrap gap-2 border-t border-border bg-muted/20">
              <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                Retake survey
              </Button>
              <Button variant="link" size="sm" onClick={onSeeAllPlans}>
                Not the right fit? See all plans
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
