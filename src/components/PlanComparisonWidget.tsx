import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Link } from "react-router-dom";
import { Check, X, Zap, Star, Crown, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const plans = [
  {
    name: "Snapshot",
    icon: Zap,
    pricing: { monthly: "Free", annual: "Free" },
    featured: false,
    cta: "Start Free",
    ctaLink: "/snapshot",
  },
  {
    name: "Pro Tools",
    icon: Star,
    pricing: { monthly: 49, annual: 39 },
    featured: true,
    cta: "Start Trial",
    ctaLink: "/auth",
  },
  {
    name: "Enterprise",
    icon: Crown,
    pricing: { monthly: "Custom", annual: "Custom" },
    featured: false,
    cta: "Contact Us",
    ctaLink: "#contact",
  },
];

const comparisonFeatures = [
  { name: "Compliance Snapshot", snapshot: true, pro: true, enterprise: true },
  { name: "Traffic Light Dashboard", snapshot: true, pro: true, enterprise: true },
  { name: "I-Will Tracker", snapshot: true, pro: true, enterprise: true },
  { name: "AI Idea Evaluator", snapshot: false, pro: true, enterprise: true },
  { name: "Certification Tracker", snapshot: false, pro: true, enterprise: true },
  { name: "Document Vault", snapshot: false, pro: "5GB", enterprise: "Unlimited" },
  { name: "Team Members", snapshot: "1", pro: "Up to 10", enterprise: "Unlimited" },
  { name: "Priority Support", snapshot: false, pro: true, enterprise: "24/7" },
];

function FeatureValue({ value }: { value: boolean | string }) {
  if (value === true) {
    return <Check className="h-4 w-4 text-primary mx-auto" />;
  }
  if (value === false) {
    return <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />;
  }
  return <span className="text-xs font-medium text-foreground">{value}</span>;
}

export function PlanComparisonWidget() {
  const [isAnnual, setIsAnnual] = useState(false);

  const getPrice = (pricing: { monthly: number | string; annual: number | string }) => {
    const price = isAnnual ? pricing.annual : pricing.monthly;
    if (typeof price === "string") return price;
    return `$${price}`;
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <CardTitle className="text-xl font-display">Compare Plans</CardTitle>
          <div className="flex items-center gap-3">
            <span className={`text-sm ${!isAnnual ? "font-medium text-foreground" : "text-muted-foreground"}`}>
              Monthly
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <span className={`text-sm ${isAnnual ? "font-medium text-foreground" : "text-muted-foreground"}`}>
              Annual
            </span>
            <AnimatePresence>
              {isAnnual && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="px-2 py-0.5 bg-accent text-accent-foreground text-xs font-bold rounded-full"
                >
                  Save 20%
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Plan Headers */}
        <div className="grid grid-cols-4 gap-2 mb-4 pb-4 border-b border-border">
          <div className="text-sm font-medium text-muted-foreground">Feature</div>
          {plans.map((plan) => (
            <div key={plan.name} className="text-center">
              <div className={`inline-flex items-center gap-1 mb-1 ${plan.featured ? "text-primary" : "text-foreground"}`}>
                <plan.icon className="h-4 w-4" />
                <span className="text-sm font-semibold">{plan.name}</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${plan.name}-${isAnnual}`}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="text-lg font-bold"
                >
                  {getPrice(plan.pricing)}
                </motion.div>
              </AnimatePresence>
              {plan.featured && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-accent/10 text-accent">
                  Popular
                </Badge>
              )}
            </div>
          ))}
        </div>

        {/* Feature Comparison */}
        <div className="space-y-2 mb-6">
          {comparisonFeatures.map((feature, index) => (
            <motion.div
              key={feature.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="grid grid-cols-4 gap-2 py-2 hover:bg-muted/50 rounded-lg transition-colors"
            >
              <div className="text-sm text-foreground">{feature.name}</div>
              <div className="text-center">
                <FeatureValue value={feature.snapshot} />
              </div>
              <div className="text-center">
                <FeatureValue value={feature.pro} />
              </div>
              <div className="text-center">
                <FeatureValue value={feature.enterprise} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="grid grid-cols-4 gap-2">
          <div />
          {plans.map((plan) => (
            <Button
              key={plan.name}
              variant={plan.featured ? "default" : "outline"}
              size="sm"
              asChild
              className="text-xs"
            >
              <Link to={plan.ctaLink}>
                {plan.cta}
              </Link>
            </Button>
          ))}
        </div>

        {/* View Full Pricing Link */}
        <div className="mt-4 pt-4 border-t border-border text-center">
          <Button variant="link" asChild className="text-sm">
            <Link to="/pricing">
              View Full Pricing Details
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
