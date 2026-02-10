import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Star, Zap, Crown, ArrowRight, Loader2, Building2, Rocket, Shield, Clock, Timer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { isFoundingPromoActive, getFoundingPromoExpiry } from "@/hooks/useFoundingMember";
import { FoundingMemberBonuses } from "@/components/pricing/FoundingMemberBonuses";

const tierIcons: Record<string, any> = {
  starter: Zap,
  growth: Star,
  professional: Rocket,
  agency: Building2,
  enterprise: Crown,
};

const tierColors: Record<string, string> = {
  starter: "border-[hsl(var(--blue-400))]/50",
  growth: "border-[hsl(var(--gold-400))]/50",
  professional: "border-primary border-2",
  agency: "border-[hsl(var(--blue-600))]/50",
  enterprise: "border-[hsl(var(--gold-500))]/50",
};

// Default expiry: set this to your webinar date + 48 hours
const WEBINAR_OFFER_EXPIRY = new Date("2026-02-13T23:59:59-05:00");

function CountdownTimer({ expiresAt }: { expiresAt: Date }) {
  const [timeLeft, setTimeLeft] = useState("");
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const update = () => {
      const diff = expiresAt.getTime() - Date.now();
      if (diff <= 0) { setExpired(true); setTimeLeft("Expired"); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(d > 0 ? `${d}d ${h}h ${m}m ${s}s` : `${h}h ${m}m ${s}s`);
    };
    update();
    const i = setInterval(update, 1000);
    return () => clearInterval(i);
  }, [expiresAt]);

  if (expired) return null;

  return (
    <div className="flex items-center gap-2 text-sm font-medium text-destructive">
      <Timer className="h-4 w-4" />
      <span>Offer expires in {timeLeft}</span>
    </div>
  );
}

export default function WebinarOfferPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { tier: currentTier, createCheckout, subscribed } = useSubscription();
  const navigate = useNavigate();

  const isFoundingPromo = isFoundingPromoActive(searchParams) || searchParams.has("promo");
  const foundingExpiry = getFoundingPromoExpiry();
  const FOUNDING_COUPON_ID = "ERx1cC4i";

  // Check if offer has expired
  const isExpired = Date.now() > WEBINAR_OFFER_EXPIRY.getTime();

  const displayTierKeys = ["starter", "professional", "growth"] as const;
  const allTiers = displayTierKeys
    .filter((key) => key in SUBSCRIPTION_TIERS)
    .map((key) => [key, SUBSCRIPTION_TIERS[key as keyof typeof SUBSCRIPTION_TIERS]] as [string, typeof SUBSCRIPTION_TIERS[string]]);

  const handleSubscribe = async (tierKey: string, tier: typeof SUBSCRIPTION_TIERS[string]) => {
    if (!user) {
      toast.info("Please sign in to subscribe");
      navigate(`/?redirect=/founding25&tier=${tierKey}&annual=${isAnnual}${isFoundingPromo ? "&promo=FOUNDING2026" : ""}`);
      return;
    }

    setLoadingTier(tierKey);
    try {
      const priceId = isAnnual ? tier.annualPriceId : tier.priceId;
      const url = await createCheckout(priceId, isAnnual, isFoundingPromo ? FOUNDING_COUPON_ID : undefined);
      if (url) window.open(url, "_blank");
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("Failed to start checkout. Please try again.");
    } finally {
      setLoadingTier(null);
    }
  };

  const getPrice = (tier: typeof SUBSCRIPTION_TIERS[string]) => isAnnual ? tier.annualPrice : tier.quarterlyPrice;
  const getMonthlyEquivalent = (tier: typeof SUBSCRIPTION_TIERS[string]) => isAnnual ? tier.annualMonthlyEquivalent : tier.monthlyEquivalent;

  if (isExpired) {
    return (
      <>
        <Helmet>
          <title>Offer Ended | FocusOS</title>
        </Helmet>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center max-w-md mx-auto px-4">
            <Clock className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-3xl font-bold mb-4">This Offer Has Ended</h1>
            <p className="text-muted-foreground mb-8">
              The webinar exclusive pricing is no longer available. You can still explore our plans at regular pricing.
            </p>
            <Link to="/pricing">
              <Button size="lg" className="gap-2">
                View Current Plans <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>FocusOS Founding 25 | FocusOS</title>
        <meta name="robots" content="noindex, nofollow" />
        <script src="https://event.webinarjam.com/t/sale/cookie.js"></script>
        <script src="https://event.webinarjam.com/t/sale/v9gkxtvzio/v2?price=0.00&currency=USD"></script>
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background">
        {/* Minimal header */}
        <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-bold text-sm">FocusOS</span>
            </Link>
            <CountdownTimer expiresAt={WEBINAR_OFFER_EXPIRY} />
          </div>
        </header>

        {/* Hero — compact */}
        <section className="container mx-auto px-4 py-10 text-center">
          <Badge className="bg-accent text-accent-foreground mb-4">FocusOS Founding 25</Badge>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">
            Become a FocusOS Founding Member Today!
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto mb-6">
            All plans include a <strong>15-day free trial</strong>. Cancel anytime before you're charged.
          </p>

          {isFoundingPromo && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] text-sm font-semibold border border-[hsl(var(--traffic-green))]/20"
            >
              🎉 Founding Member Discount Active — 25% Off, Locked for Life
            </motion.div>
          )}

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm font-medium ${!isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
              Quarterly
            </span>
            <Switch checked={isAnnual} onCheckedChange={setIsAnnual} className="data-[state=checked]:bg-primary" />
            <span className={`text-sm font-medium ${isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
              Annual
            </span>
            <AnimatePresence>
              {isAnnual && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="px-3 py-1 bg-accent text-accent-foreground text-xs font-bold rounded-full"
                >
                  Save 20%
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Interest — brief bridge (webinar covers the rest) */}
        <section className="container mx-auto px-4 pb-6 text-center">
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            One platform to replace the spreadsheets, binders, and guesswork — built by a former HCBS provider who's been in your shoes.
          </p>
        </section>

        {/* Desire — Pricing Cards */}
        <section className="container mx-auto px-4 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {allTiers.map(([key, tier]) => {
              const Icon = tierIcons[key] || Star;
              const isCurrent = currentTier === key && subscribed;
              const isPopular = tier.popular;

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: allTiers.findIndex(([k]) => k === key) * 0.08 }}
                >
                  <Card className={`relative h-full flex flex-col ${tierColors[key] || "border-border/50"} ${isPopular ? "shadow-lg ring-1 ring-primary/20" : ""}`}>
                    {isPopular && (
                      <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-[10px]">
                        Most Popular
                      </Badge>
                    )}
                    {isCurrent && (
                      <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[hsl(var(--traffic-green))] text-white text-[10px]">
                        Current Plan
                      </Badge>
                    )}

                    <CardHeader className="pb-3 pt-5">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="h-4 w-4 text-primary" />
                        <CardTitle className="text-base">{tier.name}</CardTitle>
                      </div>
                      <p className="text-[11px] text-muted-foreground">{tier.clientRange}</p>

                      <div className="mt-2">
                        {isFoundingPromo ? (
                          <>
                            <span className="text-sm text-muted-foreground line-through">${getPrice(tier)}</span>
                            <span className="text-2xl font-bold text-[hsl(var(--traffic-green))] ml-1">
                              ${Math.round(getPrice(tier) * 0.75)}
                            </span>
                            <span className="text-xs text-muted-foreground">/{isAnnual ? "yr" : "qtr"}</span>
                          </>
                        ) : (
                          <>
                            <span className="text-2xl font-bold text-foreground">${getPrice(tier)}</span>
                            <span className="text-xs text-muted-foreground">/{isAnnual ? "yr" : "qtr"}</span>
                          </>
                        )}
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {isFoundingPromo ? (
                            <>${Math.round(getMonthlyEquivalent(tier) * 0.75)}/mo locked</>
                          ) : (
                            <>${getMonthlyEquivalent(tier)}/mo equiv</>
                          )}
                        </p>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col pt-0">
                      <ul className="space-y-1.5 text-xs flex-1 mb-4">
                        {tier.features.slice(0, 6).map((f, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <Check className="h-3 w-3 text-[hsl(var(--traffic-green))] shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{f}</span>
                          </li>
                        ))}
                        {tier.features.length > 6 && (
                          <li className="text-[11px] text-primary font-medium pl-5">
                            +{tier.features.length - 6} more
                          </li>
                        )}
                      </ul>

                      <Button
                        variant={isPopular ? "default" : "outline"}
                        size="sm"
                        className="w-full gap-1.5 text-xs"
                        onClick={() => handleSubscribe(key, tier)}
                        disabled={loadingTier === key || isCurrent}
                      >
                        {loadingTier === key ? (
                          <><Loader2 className="h-3 w-3 animate-spin" /> Loading...</>
                        ) : isCurrent ? (
                          "Current Plan"
                        ) : (
                          <>Start Free Trial <ArrowRight className="h-3 w-3" /></>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom notes */}
          <div className="mt-8 text-center space-y-1.5">
            <p className="text-xs text-muted-foreground">
              15-day free trial with card required. Cancel anytime. Billed {isAnnual ? "annually" : "quarterly"}.
            </p>
            <p className="text-xs text-muted-foreground">
              Running a larger operation? <Link to="/pricing#pricing-cards" className="underline hover:text-primary">View all plans →</Link>
            </p>
            {!isFoundingPromo && (
              <p className="text-xs text-primary font-medium">
                Webinar attendee? <Link to="/founding25?promo=FOUNDING2026" className="underline">Unlock 25% off for life →</Link>
              </p>
            )}
          </div>
        </section>

        {/* Founding Member Bonuses */}
        <FoundingMemberBonuses />

        {/* Action — Final CTA */}
        <section className="py-10 text-center">
          <div className="container mx-auto px-4 max-w-xl">
            <h2 className="text-xl md:text-2xl font-display font-bold mb-2">Ready to Lock In Your Rate?</h2>
            <p className="text-sm text-muted-foreground mb-5">
              This exclusive webinar pricing expires when the countdown hits zero. Start your 15-day free trial now.
            </p>
            <Button
              size="lg"
              className="gap-2"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Choose Your Plan <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="mt-4 flex justify-center">
              <CountdownTimer expiresAt={WEBINAR_OFFER_EXPIRY} />
            </div>
          </div>
        </section>

        <footer className="border-t py-6">
          <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Focused Driven Compliance, LLC. All rights reserved.
            <span className="mx-2">·</span>
            <Link to="/pricing" className="hover:underline">Full pricing details →</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
