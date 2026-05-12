import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Sparkles, Users, Star } from "lucide-react";
import { COACHING_TIERS, COACHING_COMMITMENT_MONTHS } from "@/config/coachingTiers";
import { FinancingCalculator } from "@/components/FinancingCalculator";

/**
 * Coaching is BUNDLED into Professional and Agency tiers — no separate monthly bill.
 * This section reassures buyers that coaching is included, and offers a single
 * low-friction link for the small subset who want deeper dedicated 1:1 coaching.
 */
export function CoachingTiersSection() {
  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Badge variant="secondary" className="mb-3">
            <Sparkles className="h-3 w-3 mr-1" />
            Coaching Included
          </Badge>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-3">
            Coaching is built into your plan — no extra monthly bill
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We bundled coaching into your subscription so you're never billed twice.
            One quarterly (or annual) charge covers the app <em>and</em> the human support
            you need to actually use it.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5 mb-8">
          <Card className="border-2 border-border/60">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" className="text-xs">Professional</Badge>
                <span className="text-xs text-muted-foreground">included</span>
              </div>
              <ul className="space-y-2">
                {[
                  "Weekly group coaching office hours",
                  "Private provider community",
                  "On-demand coaching library",
                ].map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{h}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-primary/40 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Badge className="text-xs">Agency</Badge>
                <span className="text-xs text-muted-foreground">included</span>
              </div>
              <ul className="space-y-2">
                {[
                  "Everything in Professional coaching",
                  "Monthly 1:1 strategy call with your coach",
                  "Priority Slack support",
                ].map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{h}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Low-friction link for the few who want deeper dedicated 1:1 */}
        <div className="max-w-3xl mx-auto bg-muted/40 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Need dedicated 1-on-1 coaching beyond what's included?
              </p>
              <p className="text-xs text-muted-foreground">
                Optional deeper coaching packages sized to agencies with 1–50+ clients. Financing available.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="gap-2 shrink-0">
            <Link to="/consultation">
              Talk to a coach
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* 1:1 Coaching Add-On Tiers with financing */}
        <div className="text-center mb-6">
          <Badge variant="outline" className="mb-3">
            Optional Add-On
          </Badge>
          <h3 className="text-xl md:text-2xl font-display font-bold text-foreground mb-2">
            Dedicated 1-on-1 Coaching Packages
          </h3>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            {COACHING_COMMITMENT_MONTHS}-month commitment, then month-to-month. Spread the cost
            over time with Affirm, Klarna, or PayPal Pay Later — you choose at checkout.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COACHING_TIERS.map((tier) => (
            <Card
              key={tier.key}
              className={`relative ${tier.popular ? "border-2 border-primary shadow-lg" : "border border-border/60"}`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="gap-1">
                    <Star className="h-3 w-3" /> Most Popular
                  </Badge>
                </div>
              )}
              <CardContent className="p-5 space-y-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{tier.name}</p>
                  <p className="text-xs text-muted-foreground">{tier.orgSize}</p>
                </div>
                <div>
                  <span className="text-2xl font-display font-bold text-foreground">
                    ${tier.monthlyPrice.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted-foreground">/mo</span>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    ${tier.sixMonthTotal.toLocaleString()} over {COACHING_COMMITMENT_MONTHS} months
                  </p>
                </div>

                <FinancingCalculator priceUsd={tier.sixMonthTotal} />

                <ul className="space-y-1.5 pt-1">
                  {tier.highlights.slice(0, 3).map((h) => (
                    <li key={h} className="flex items-start gap-1.5 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-traffic-green shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{h}</span>
                    </li>
                  ))}
                </ul>

                <Button asChild size="sm" variant={tier.popular ? "default" : "outline"} className="w-full">
                  <Link to="/consultation">Reserve a seat</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
