import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Calendar, CreditCard, Check, GraduationCap, Sparkles, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { CHECKOUT_PRICES, TIER_LABELS, type BundleType, type Cadence } from "@/config/checkoutPrices";
import type { TierKey } from "@/lib/pricing/recommenderLogic";

const VALID_TIERS: TierKey[] = ["starter", "professional", "agency", "enterprise"];

const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`;

export default function CheckoutPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createCheckout } = useSubscription();
  const [loading, setLoading] = useState(false);

  const tier = (params.get("tier") as TierKey) || "professional";
  const initialBundle = (params.get("bundle") as BundleType) === "coaching" ? "coaching" : "app";

  const [bundle, setBundle] = useState<BundleType>(initialBundle);
  const [cadence, setCadence] = useState<Cadence>("quarterly");

  const isValid = VALID_TIERS.includes(tier) && !!CHECKOUT_PRICES[tier];
  const tierBundle = isValid ? CHECKOUT_PRICES[tier]! : null;

  const quarterly = tierBundle?.[bundle].quarterly;
  const annual = tierBundle?.[bundle].annual;

  const annualSavings = useMemo(() => {
    if (!quarterly || !annual) return 0;
    return Math.max(0, quarterly.amount * 4 - annual.amount);
  }, [quarterly, annual]);

  async function handleContinue() {
    if (!user) {
      toast.error("Please sign in to continue to checkout.");
      navigate(`/auth?redirect=${encodeURIComponent(`/checkout?tier=${tier}&bundle=${bundle}`)}`);
      return;
    }
    const option = bundle && cadence ? tierBundle?.[bundle][cadence] : null;
    if (!option) {
      toast.error("Pricing unavailable. Please try a different option.");
      return;
    }
    setLoading(true);
    try {
      const url = await createCheckout(option.priceId, cadence === "annual", undefined, option.mode);
      if (url) window.location.href = url;
    } catch (e: any) {
      toast.error(e?.message || "Could not start checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!isValid) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
        <h1 className="text-2xl font-bold text-foreground mb-2">Plan not found</h1>
        <p className="text-muted-foreground mb-6">We couldn't find a checkout for that tier.</p>
        <Button onClick={() => navigate("/pricing")}>Back to pricing</Button>
      </div>
    );
  }

  const tierLabel = TIER_LABELS[tier];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 py-10">
      <div className="container mx-auto px-4 max-w-4xl">
        <button
          onClick={() => navigate("/pricing")}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4 gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to pricing
        </button>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            Checkout — {tierLabel}
          </h1>
          <p className="text-muted-foreground mt-1">
            Confirm what's included, then pick how you'd like to pay.
          </p>
        </motion.div>

        {/* Step 1: Bundle */}
        <section className="mt-8">
          <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">
            1. What's included
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <BundleCard
              selected={bundle === "app"}
              onClick={() => setBundle("app")}
              icon={<Sparkles className="h-4 w-4" />}
              title="App only"
              description="Full FocusOS™ platform — compliance, billing, scheduling, audits."
            />
            <BundleCard
              selected={bundle === "coaching"}
              onClick={() => setBundle("coaching")}
              icon={<GraduationCap className="h-4 w-4" />}
              title="App + Year of Coaching"
              description="Everything in App plus 12 months of 1:1 expert coaching."
              accent
            />
          </div>
        </section>

        {/* Step 2: Cadence */}
        <section className="mt-8">
          <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">
            2. How you want to pay
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <CadenceCard
              selected={cadence === "quarterly"}
              onClick={() => setCadence("quarterly")}
              icon={<Calendar className="h-4 w-4" />}
              title="Quarterly"
              priceLine={quarterly ? `${fmt(quarterly.amount)} / quarter` : ""}
              subLine="Billed every 3 months. Cancel anytime."
              footnote={quarterly ? `${fmt(quarterly.amount * 4)} per year if you stay all 4 quarters.` : ""}
            />
            <CadenceCard
              selected={cadence === "annual"}
              onClick={() => setCadence("annual")}
              icon={<CreditCard className="h-4 w-4" />}
              title="Annual — pay over time"
              priceLine={annual ? `${fmt(annual.amount)} / year` : ""}
              subLine="Pay with Affirm, Klarna or Afterpay — split into 4 interest-free payments or finance over months."
              footnote={
                annualSavings > 0
                  ? `Save ${fmt(annualSavings)} vs. paying quarterly.`
                  : "Lock in 12 months of access in one payment."
              }
              badge="Financing available"
            />
          </div>
        </section>

        {/* Summary + CTA */}
        <Card className="mt-8 p-5 border-2 border-primary/30 bg-primary/5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                Order summary
              </div>
              <div className="text-lg font-bold text-foreground">
                {tierLabel} · {bundle === "coaching" ? "App + Year of Coaching" : "App only"}
              </div>
              <div className="text-sm text-muted-foreground">
                {cadence === "quarterly"
                  ? `${fmt(quarterly?.amount ?? 0)} billed every 3 months`
                  : `${fmt(annual?.amount ?? 0)} today (or financed via Affirm / Klarna / Afterpay)`}
              </div>
            </div>
            <Button
              size="lg"
              onClick={handleContinue}
              disabled={loading}
              className="md:min-w-[220px]"
            >
              {loading ? "Starting checkout…" : "Continue to payment"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure checkout via Stripe. Your card and financing details never touch our servers.
          </div>
        </Card>
      </div>
    </div>
  );
}

function BundleCard({
  selected, onClick, icon, title, description, accent,
}: {
  selected: boolean; onClick: () => void; icon: React.ReactNode;
  title: string; description: string; accent?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-4 rounded-lg border-2 transition-all ${
        selected
          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
          : "border-border hover:border-primary/50 bg-card"
      }`}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className={accent ? "text-primary" : "text-foreground"}>{icon}</span>
        <span className="font-semibold text-foreground">{title}</span>
        {accent && <Badge className="ml-auto bg-primary/15 text-primary border-primary/30">Most value</Badge>}
        {selected && <Check className="h-4 w-4 text-primary ml-auto" />}
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </button>
  );
}

function CadenceCard({
  selected, onClick, icon, title, priceLine, subLine, footnote, badge,
}: {
  selected: boolean; onClick: () => void; icon: React.ReactNode;
  title: string; priceLine: string; subLine: string; footnote: string; badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left p-4 rounded-lg border-2 transition-all ${
        selected
          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
          : "border-border hover:border-primary/50 bg-card"
      }`}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-foreground">{icon}</span>
        <span className="font-semibold text-foreground">{title}</span>
        {badge && <Badge className="ml-auto bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">{badge}</Badge>}
        {selected && !badge && <Check className="h-4 w-4 text-primary ml-auto" />}
      </div>
      <div className="text-lg font-bold text-foreground">{priceLine}</div>
      <p className="text-xs text-muted-foreground mt-0.5">{subLine}</p>
      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-2 font-medium">{footnote}</p>
    </button>
  );
}
