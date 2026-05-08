import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { COACHING_TIERS, COACHING_COMMITMENT_MONTHS, type CoachingTier } from "@/config/coachingTiers";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function CoachingTiersSection() {
  const { user } = useAuth();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const handleReserve = async (tier: CoachingTier) => {
    // No price ID configured yet → fall back to lead form
    if (!tier.priceId) {
      window.location.href = `/consultation?coaching_tier=${tier.key}`;
      return;
    }

    if (!user) {
      // Send to login, then auto-resume
      window.location.href = `/auth?redirect=${encodeURIComponent(`/pricing?coaching=${tier.key}`)}`;
      return;
    }

    setLoadingTier(tier.key);
    try {
      const { data, error } = await supabase.functions.invoke("create-1on1-coaching-checkout", {
        body: { tier: tier.key, priceId: tier.priceId },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Checkout failed";
      toast.error(msg);
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Badge variant="secondary" className="mb-3">
            <Users className="h-3 w-3 mr-1" />
            Optional Coaching Add-On
          </Badge>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-3">
            Pair Your App with 1-on-1 Coaching
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            The app gives you the system. Coaching gives you a real human in your corner —
            sized to your agency. Pick the tier that matches your size; cancel anytime after
            the {COACHING_COMMITMENT_MONTHS}-month minimum.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {COACHING_TIERS.map((tier, idx) => (
            <motion.div
              key={tier.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="h-full"
            >
              <Card
                className={`h-full flex flex-col relative overflow-hidden transition-all hover:shadow-lg ${
                  tier.popular
                    ? "border-2 border-primary shadow-xl bg-gradient-to-br from-primary/5 via-background to-accent/5"
                    : "border border-border"
                }`}
              >
                {tier.popular && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Most Popular
                  </div>
                )}

                <CardContent className="p-6 flex flex-col h-full">
                  <div className="mb-4">
                    <h3 className="font-display text-lg font-bold text-foreground mb-1">
                      {tier.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {tier.orgSize} · pairs with {tier.pairsWith}
                    </p>
                  </div>

                  <div className="mb-5 pb-5 border-b border-border">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-foreground">
                        ${tier.monthlyPrice.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      ${tier.sixMonthTotal.toLocaleString()} over {COACHING_COMMITMENT_MONTHS} months · billed monthly
                    </p>
                  </div>

                  <ul className="space-y-2.5 mb-6 flex-grow">
                    {tier.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{h}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleReserve(tier)}
                    disabled={loadingTier === tier.key}
                    className="w-full gap-2"
                    variant={tier.popular ? "default" : "outline"}
                    size="lg"
                  >
                    {loadingTier === tier.key ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Starting…
                      </>
                    ) : (
                      <>
                        Reserve Spot
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 max-w-3xl mx-auto bg-muted/30 rounded-xl p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-foreground font-semibold mb-1">
              Add-on to any app plan · {COACHING_COMMITMENT_MONTHS}-month minimum, cancel anytime after
            </p>
            <p className="text-xs text-muted-foreground">
              Coaching stacks on top of your existing FocusOS subscription. After the {COACHING_COMMITMENT_MONTHS}-month
              minimum, you can cancel with 30 days notice. Focused Driven Compliance, LLC provides
              agency-paid training, consulting, and readiness support — we are not DODD, a county
              board, legal counsel, or a Medicaid billing authority. Provider agencies remain
              responsible for confirming whether any training meets applicable Ohio DODD, county
              board, Medicaid, payer, and internal policy requirements.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
