import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Check, Star, Zap, Crown, ArrowRight, X, Minus } from "lucide-react";
import { motion } from "framer-motion";

const plans = [
  {
    name: "Snapshot",
    description: "Self-service compliance check-in",
    price: "Free",
    priceDetail: "Always free",
    icon: Zap,
    featured: false,
    features: [
      "Compliance Snapshot assessment",
      "Traffic light dashboard",
      "Basic PDF export",
      "I-Will commitment tracker",
      "Staff onboarding checklist",
    ],
    cta: "Start Snapshot",
    ctaLink: "/snapshot",
    ctaVariant: "outline" as const,
  },
  {
    name: "Pro Tools",
    description: "For agencies serious about compliance",
    price: "$49",
    priceDetail: "per month",
    icon: Star,
    featured: true,
    features: [
      "Everything in Snapshot, plus:",
      "AI Idea Evaluator",
      "Certification Tracker with alerts",
      "Document Vault storage",
      "POC Helper templates",
      "Compliance Calendar",
      "Team collaboration",
      "Priority email support",
    ],
    cta: "Start Free Trial",
    ctaLink: "/auth",
    ctaVariant: "default" as const,
  },
  {
    name: "Enterprise",
    description: "Full compliance partnership",
    price: "Custom",
    priceDetail: "Contact us",
    icon: Crown,
    featured: false,
    features: [
      "Everything in Pro Tools, plus:",
      "Dedicated compliance advisor",
      "Custom training programs",
      "On-site consultation",
      "Multi-location support",
      "White-label reporting",
      "API access",
      "24/7 phone support",
    ],
    cta: "Contact Sales",
    ctaLink: "#contact",
    ctaVariant: "outline" as const,
  },
];

const comparisonFeatures = [
  { 
    category: "Core Features",
    features: [
      { name: "Compliance Snapshot Assessment", snapshot: true, pro: true, enterprise: true },
      { name: "Traffic Light Dashboard", snapshot: true, pro: true, enterprise: true },
      { name: "PDF Report Export", snapshot: "Basic", pro: "Advanced", enterprise: "Custom branded" },
      { name: "I-Will Commitment Tracker", snapshot: true, pro: true, enterprise: true },
      { name: "Staff Onboarding Checklist", snapshot: true, pro: true, enterprise: true },
    ]
  },
  {
    category: "Advanced Tools",
    features: [
      { name: "AI Idea Evaluator", snapshot: false, pro: true, enterprise: true },
      { name: "Certification Tracker", snapshot: false, pro: true, enterprise: true },
      { name: "Expiration Alerts", snapshot: false, pro: true, enterprise: true },
      { name: "Document Vault Storage", snapshot: false, pro: "5GB", enterprise: "Unlimited" },
      { name: "POC Helper Templates", snapshot: false, pro: true, enterprise: true },
      { name: "Compliance Calendar", snapshot: false, pro: true, enterprise: true },
    ]
  },
  {
    category: "Collaboration & Support",
    features: [
      { name: "Team Members", snapshot: "1", pro: "Up to 10", enterprise: "Unlimited" },
      { name: "Accountability Partners", snapshot: true, pro: true, enterprise: true },
      { name: "Multi-location Support", snapshot: false, pro: false, enterprise: true },
      { name: "Email Support", snapshot: false, pro: "Priority", enterprise: "Dedicated" },
      { name: "Phone Support", snapshot: false, pro: false, enterprise: "24/7" },
      { name: "Dedicated Compliance Advisor", snapshot: false, pro: false, enterprise: true },
    ]
  },
  {
    category: "Enterprise Features",
    features: [
      { name: "Custom Training Programs", snapshot: false, pro: false, enterprise: true },
      { name: "On-site Consultation", snapshot: false, pro: false, enterprise: true },
      { name: "White-label Reporting", snapshot: false, pro: false, enterprise: true },
      { name: "API Access", snapshot: false, pro: false, enterprise: true },
      { name: "SSO Integration", snapshot: false, pro: false, enterprise: true },
    ]
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { 
    opacity: 0, 
    y: 50,
    scale: 0.9,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

const tableRowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.3 }
  },
};

function FeatureValue({ value }: { value: boolean | string }) {
  if (value === true) {
    return <Check className="h-5 w-5 text-primary mx-auto" />;
  }
  if (value === false) {
    return <X className="h-5 w-5 text-muted-foreground/40 mx-auto" />;
  }
  return <span className="text-sm font-medium text-foreground">{value}</span>;
}

export function PricingSection() {
  const scrollToContact = (e: React.MouseEvent, link: string) => {
    if (link === "#contact") {
      e.preventDefault();
      const contactSection = document.querySelector('[data-section="contact"]');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
            <Star className="h-4 w-4" />
            PRICING
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your agency. Start free and upgrade when you're ready.
          </p>
        </motion.div>

        <motion.div 
          className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              whileHover={{ 
                y: plan.featured ? 0 : -8,
                transition: { duration: 0.2 }
              }}
            >
              <Card 
                className={`relative overflow-hidden h-full transition-shadow duration-300 hover:shadow-xl ${
                  plan.featured 
                    ? "border-primary shadow-lg md:scale-105 z-10" 
                    : "border-border/50"
                }`}
              >
                {plan.featured && (
                  <motion.div 
                    className="absolute top-0 right-0 left-0"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                  >
                    <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">
                      Most Popular
                    </Badge>
                  </motion.div>
                )}
                
                <CardHeader className={plan.featured ? "pt-12" : ""}>
                  <div className="flex items-center gap-3 mb-2">
                    <motion.div 
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        plan.featured ? "bg-primary/10" : "bg-muted"
                      }`}
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <plan.icon className={`h-5 w-5 ${plan.featured ? "text-primary" : "text-muted-foreground"}`} />
                    </motion.div>
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                  
                  <div className="mt-4">
                    <span className="text-4xl font-display font-bold text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground ml-2">{plan.priceDetail}</span>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, featureIndex) => (
                      <motion.li 
                        key={featureIndex} 
                        className="flex items-start gap-3"
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: featureIndex * 0.05 }}
                      >
                        <Check className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                          plan.featured ? "text-primary" : "text-muted-foreground"
                        }`} />
                        <span className="text-sm text-foreground">{feature}</span>
                      </motion.li>
                    ))}
                  </ul>
                  
                  <Button 
                    asChild 
                    variant={plan.ctaVariant}
                    className={`w-full gap-2 ${plan.featured ? "shadow-md" : ""}`}
                    onClick={(e) => scrollToContact(e, plan.ctaLink)}
                  >
                    <Link to={plan.ctaLink}>
                      {plan.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Note */}
        <motion.div 
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-muted-foreground">
            All plans include a <strong>14-day free trial</strong>. No credit card required to start.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Need a custom solution for your multi-location agency?{" "}
            <a href="#contact" className="text-primary hover:underline" onClick={(e) => {
              e.preventDefault();
              document.querySelector('[data-section="contact"]')?.scrollIntoView({ behavior: "smooth" });
            }}>
              Let's talk
            </a>
          </p>
        </motion.div>

        {/* Feature Comparison Table */}
        <motion.div
          className="mt-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-10">
            <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
              Compare All Features
            </h3>
            <p className="text-muted-foreground">
              See exactly what you get with each plan
            </p>
          </div>

          <div className="max-w-5xl mx-auto overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4 font-semibold text-foreground min-w-[200px]">Features</th>
                  <th className="text-center py-4 px-4 min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <Zap className="h-5 w-5 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Snapshot</span>
                      <span className="text-sm text-muted-foreground">Free</span>
                    </div>
                  </th>
                  <th className="text-center py-4 px-4 min-w-[120px] bg-primary/5 rounded-t-lg">
                    <div className="flex flex-col items-center gap-1">
                      <Star className="h-5 w-5 text-primary" />
                      <span className="font-semibold text-foreground">Pro Tools</span>
                      <span className="text-sm text-primary font-medium">$49/mo</span>
                    </div>
                  </th>
                  <th className="text-center py-4 px-4 min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <Crown className="h-5 w-5 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Enterprise</span>
                      <span className="text-sm text-muted-foreground">Custom</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((category, categoryIndex) => (
                  <motion.tbody
                    key={categoryIndex}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{
                      visible: {
                        transition: { staggerChildren: 0.05 }
                      }
                    }}
                  >
                    <tr>
                      <td colSpan={4} className="pt-6 pb-2 px-4">
                        <span className="text-sm font-semibold text-primary uppercase tracking-wider">
                          {category.category}
                        </span>
                      </td>
                    </tr>
                    {category.features.map((feature, featureIndex) => (
                      <motion.tr 
                        key={featureIndex}
                        variants={tableRowVariants}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-3 px-4 text-sm text-foreground">{feature.name}</td>
                        <td className="py-3 px-4 text-center">
                          <FeatureValue value={feature.snapshot} />
                        </td>
                        <td className="py-3 px-4 text-center bg-primary/5">
                          <FeatureValue value={feature.pro} />
                        </td>
                        <td className="py-3 px-4 text-center">
                          <FeatureValue value={feature.enterprise} />
                        </td>
                      </motion.tr>
                    ))}
                  </motion.tbody>
                ))}
              </tbody>
            </table>
          </div>

          {/* CTA Below Table */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center mt-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Button asChild size="lg" className="gap-2">
              <Link to="/auth">
                Start Free Trial
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="gap-2"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('[data-section="contact"]')?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Talk to Sales
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
