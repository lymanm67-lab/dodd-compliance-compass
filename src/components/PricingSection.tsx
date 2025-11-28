import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Link } from "react-router-dom";
import { Check, Star, Zap, Crown, ArrowRight, X, Calculator, TrendingUp, Clock, DollarSign, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import bestOfBestAward from "@/assets/best-of-best-award.png";

interface PlanPricing {
  monthly: number | string;
  annual: number | string;
}

const plans = [
  {
    name: "Snapshot",
    description: "Self-service compliance check-in",
    pricing: { monthly: "Free", annual: "Free" } as PlanPricing,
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
    pricing: { monthly: 49, annual: 39 } as PlanPricing,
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
    pricing: { monthly: "Custom", annual: "Custom" } as PlanPricing,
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

function ROICalculator() {
  const [staffCount, setStaffCount] = useState([10]);
  const [hoursPerWeek, setHoursPerWeek] = useState([5]);
  
  const hourlyRate = 25; // Average admin hourly rate
  const weeksPerYear = 52;
  const toolCostPerMonth = 49;
  const timeSavingsPercent = 0.6; // 60% time savings
  
  const currentAnnualCost = staffCount[0] * hoursPerWeek[0] * hourlyRate * weeksPerYear;
  const savedHours = staffCount[0] * hoursPerWeek[0] * weeksPerYear * timeSavingsPercent;
  const savedMoney = savedHours * hourlyRate;
  const toolCostAnnual = toolCostPerMonth * 12;
  const netSavings = savedMoney - toolCostAnnual;
  const roi = ((netSavings / toolCostAnnual) * 100).toFixed(0);

  return (
    <motion.div
      className="mt-16 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 md:p-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Calculator className="h-4 w-4" />
            ROI CALCULATOR
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
            See Your Potential Savings
          </h3>
          <p className="text-muted-foreground mb-8">
            Adjust the sliders to estimate how much time and money you could save with our compliance tools.
          </p>
          
          <div className="space-y-8">
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-foreground">Staff members doing compliance work</label>
                <span className="text-sm font-bold text-primary">{staffCount[0]} staff</span>
              </div>
              <Slider
                value={staffCount}
                onValueChange={setStaffCount}
                min={1}
                max={50}
                step={1}
                className="w-full"
              />
            </div>
            
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-foreground">Hours per week on compliance admin</label>
                <span className="text-sm font-bold text-primary">{hoursPerWeek[0]} hours</span>
              </div>
              <Slider
                value={hoursPerWeek}
                onValueChange={setHoursPerWeek}
                min={1}
                max={20}
                step={1}
                className="w-full"
              />
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            className="bg-card rounded-xl p-6 border border-border/50"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Clock className="h-8 w-8 text-primary mb-3" />
            <p className="text-3xl font-display font-bold text-foreground">
              {savedHours.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Hours saved per year</p>
          </motion.div>
          
          <motion.div 
            className="bg-card rounded-xl p-6 border border-border/50"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <DollarSign className="h-8 w-8 text-accent mb-3" />
            <p className="text-3xl font-display font-bold text-foreground">
              ${savedMoney.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Labor cost savings</p>
          </motion.div>
          
          <motion.div 
            className="bg-card rounded-xl p-6 border border-border/50"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <TrendingUp className="h-8 w-8 text-[hsl(var(--traffic-green))] mb-3" />
            <p className="text-3xl font-display font-bold text-[hsl(var(--traffic-green))]">
              ${netSavings.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Net annual savings</p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-hero rounded-xl p-6"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Award className="h-8 w-8 text-accent mb-3" />
            <p className="text-3xl font-display font-bold text-primary-foreground">
              {roi}%
            </p>
            <p className="text-sm text-primary-foreground/80">Return on investment</p>
          </motion.div>
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-border/30 text-center">
        <p className="text-sm text-muted-foreground">
          *Calculations based on ${hourlyRate}/hour average admin rate and 60% time savings from automated compliance tracking.
          Actual results may vary based on agency size and current processes.
        </p>
      </div>
    </motion.div>
  );
}

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false);
  
  const scrollToContact = (e: React.MouseEvent, link: string) => {
    if (link === "#contact") {
      e.preventDefault();
      const contactSection = document.querySelector('[data-section="contact"]');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const getPrice = (pricing: PlanPricing) => {
    const price = isAnnual ? pricing.annual : pricing.monthly;
    if (typeof price === "string") return price;
    return `$${price}`;
  };

  const getPriceDetail = (pricing: PlanPricing) => {
    if (typeof pricing.monthly === "string") {
      return pricing.monthly === "Free" ? "Always free" : "Contact us";
    }
    return isAnnual ? "per month, billed annually" : "per month";
  };

  const getAnnualSavings = (pricing: PlanPricing) => {
    if (typeof pricing.monthly === "number" && typeof pricing.annual === "number") {
      return (pricing.monthly - pricing.annual) * 12;
    }
    return 0;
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
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Choose the plan that fits your agency. Start free and upgrade when you're ready.
          </p>
          
          {/* Pricing Toggle */}
          <motion.div 
            className="inline-flex items-center gap-4 bg-muted/50 rounded-full p-2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !isAnnual ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}>
              Monthly
            </span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <span className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isAnnual ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}>
              Annual
            </span>
            <AnimatePresence>
              {isAnnual && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="ml-2 px-3 py-1 bg-accent text-accent-foreground text-xs font-bold rounded-full"
                >
                  Save 20%
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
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
                    transition={{ delay: 0.5, type: "spring" as const }}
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
                    <AnimatePresence mode="wait">
                      <motion.span 
                        key={`${plan.name}-${isAnnual}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="text-4xl font-display font-bold text-foreground"
                      >
                        {getPrice(plan.pricing)}
                      </motion.span>
                    </AnimatePresence>
                    <span className="text-muted-foreground ml-2 text-sm">
                      {getPriceDetail(plan.pricing)}
                    </span>
                    
                    {isAnnual && getAnnualSavings(plan.pricing) > 0 && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-sm text-[hsl(var(--traffic-green))] font-medium mt-1"
                      >
                        Save ${getAnnualSavings(plan.pricing)}/year
                      </motion.p>
                    )}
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

        {/* Award Badge */}
        <motion.div 
          className="flex justify-center mt-10"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-4 bg-card border border-border/50 rounded-xl px-6 py-4">
            <img 
              src={bestOfBestAward} 
              alt="Best of Best Review Winner 2024" 
              className="h-16 w-16 object-contain"
            />
            <div>
              <p className="font-semibold text-foreground">Award-Winning Platform</p>
              <p className="text-sm text-muted-foreground">Best of Best Review Winner 2024</p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Note */}
        <motion.div 
          className="mt-8 text-center"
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

        {/* ROI Calculator */}
        <ROICalculator />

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
                      <span className="text-sm text-primary font-medium">
                        {isAnnual ? "$39/mo" : "$49/mo"}
                      </span>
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
