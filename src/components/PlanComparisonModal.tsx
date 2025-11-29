import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Link } from "react-router-dom";
import { Check, X, Zap, Star, Crown, ArrowRight, LayoutGrid } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const plans = [
  {
    name: "Snapshot",
    icon: Zap,
    pricing: { monthly: "Free", annual: "Free" },
    featured: false,
    cta: "Start Free",
    ctaLink: "/snapshot",
    color: "text-muted-foreground",
  },
  {
    name: "Pro Tools",
    icon: Star,
    pricing: { monthly: 49, annual: 39 },
    featured: true,
    cta: "Start Trial",
    ctaLink: "/auth",
    color: "text-primary",
  },
  {
    name: "Enterprise",
    icon: Crown,
    pricing: { monthly: "Custom", annual: "Custom" },
    featured: false,
    cta: "Contact Us",
    ctaLink: "#contact",
    color: "text-accent",
  },
];

const comparisonFeatures = [
  { name: "Compliance Snapshot Assessment", snapshot: true, pro: true, enterprise: true },
  { name: "Traffic Light Dashboard", snapshot: true, pro: true, enterprise: true },
  { name: "I-Will Commitment Tracker", snapshot: true, pro: true, enterprise: true },
  { name: "Staff Onboarding Checklist", snapshot: true, pro: true, enterprise: true },
  { name: "Basic PDF Export", snapshot: true, pro: true, enterprise: true },
  { name: "AI Idea Evaluator", snapshot: false, pro: true, enterprise: true },
  { name: "Certification Tracker", snapshot: false, pro: true, enterprise: true },
  { name: "Expiration Alerts", snapshot: false, pro: true, enterprise: true },
  { name: "Document Vault Storage", snapshot: false, pro: "5GB", enterprise: "Unlimited" },
  { name: "POC Helper Templates", snapshot: false, pro: true, enterprise: true },
  { name: "Compliance Calendar", snapshot: false, pro: true, enterprise: true },
  { name: "Team Members", snapshot: "1", pro: "Up to 10", enterprise: "Unlimited" },
  { name: "Priority Email Support", snapshot: false, pro: true, enterprise: true },
  { name: "Dedicated Advisor", snapshot: false, pro: false, enterprise: true },
  { name: "24/7 Phone Support", snapshot: false, pro: false, enterprise: true },
  { name: "Custom Training", snapshot: false, pro: false, enterprise: true },
  { name: "API Access", snapshot: false, pro: false, enterprise: true },
];

function FeatureValue({ value }: { value: boolean | string }) {
  if (value === true) {
    return <Check className="h-4 w-4 text-primary mx-auto" />;
  }
  if (value === false) {
    return <X className="h-4 w-4 text-muted-foreground/30 mx-auto" />;
  }
  return <span className="text-xs font-medium text-foreground">{value}</span>;
}

interface PlanComparisonModalProps {
  trigger?: React.ReactNode;
}

export function PlanComparisonModal({ trigger }: PlanComparisonModalProps) {
  const [isAnnual, setIsAnnual] = useState(false);
  const [open, setOpen] = useState(false);

  const getPrice = (pricing: { monthly: number | string; annual: number | string }) => {
    const price = isAnnual ? pricing.annual : pricing.monthly;
    if (typeof price === "string") return price;
    return `$${price}`;
  };

  const scrollToContact = () => {
    setOpen(false);
    setTimeout(() => {
      const contactSection = document.querySelector('[data-section="contact"]');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2">
            <LayoutGrid className="h-4 w-4" />
            Compare Plans
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-center">
            Choose the Right Plan for Your Agency
          </DialogTitle>
        </DialogHeader>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 py-4 border-b border-border">
          <span className={`text-sm ${!isAnnual ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
            Monthly
          </span>
          <Switch
            checked={isAnnual}
            onCheckedChange={setIsAnnual}
            className="data-[state=checked]:bg-primary"
          />
          <span className={`text-sm ${isAnnual ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
            Annual
          </span>
          <AnimatePresence>
            {isAnnual && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="px-2 py-1 bg-accent text-accent-foreground text-xs font-bold rounded-full"
              >
                Save 20%
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Plan Headers */}
        <div className="grid grid-cols-4 gap-2 py-4 sticky top-0 bg-background z-10 border-b border-border">
          <div className="font-medium text-muted-foreground text-sm">Features</div>
          {plans.map((plan) => (
            <div key={plan.name} className="text-center">
              <div className={`inline-flex items-center gap-1 mb-1 ${plan.color}`}>
                <plan.icon className="h-4 w-4" />
                <span className="font-semibold">{plan.name}</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${plan.name}-${isAnnual}`}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="text-xl font-bold"
                >
                  {getPrice(plan.pricing)}
                </motion.div>
              </AnimatePresence>
              <div className="text-xs text-muted-foreground">
                {typeof plan.pricing.monthly === "number" ? "/month" : ""}
              </div>
              {plan.featured && (
                <Badge variant="secondary" className="text-[10px] mt-1 bg-primary/10 text-primary">
                  Most Popular
                </Badge>
              )}
            </div>
          ))}
        </div>

        {/* Feature Comparison */}
        <div className="space-y-1 py-4">
          {comparisonFeatures.map((feature, index) => (
            <motion.div
              key={feature.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.02 }}
              className="grid grid-cols-4 gap-2 py-2 hover:bg-muted/50 rounded-lg transition-colors px-2"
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
        <div className="grid grid-cols-4 gap-2 pt-4 border-t border-border">
          <div />
          {plans.map((plan) => (
            <Button
              key={plan.name}
              variant={plan.featured ? "default" : "outline"}
              size="sm"
              asChild={plan.ctaLink !== "#contact"}
              onClick={plan.ctaLink === "#contact" ? scrollToContact : undefined}
              className="text-sm"
            >
              {plan.ctaLink === "#contact" ? (
                <span className="flex items-center gap-1">
                  {plan.cta}
                  <ArrowRight className="h-3 w-3" />
                </span>
              ) : (
                <Link to={plan.ctaLink} className="flex items-center gap-1">
                  {plan.cta}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </Button>
          ))}
        </div>

        {/* View Full Pricing */}
        <div className="text-center pt-4">
          <Button variant="link" asChild>
            <Link to="/pricing" onClick={() => setOpen(false)}>
              View Full Pricing Details
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
