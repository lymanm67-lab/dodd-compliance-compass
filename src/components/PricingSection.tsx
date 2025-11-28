import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Check, Star, Zap, Crown, ArrowRight } from "lucide-react";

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
        <div className="text-center mb-12">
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
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index}
              className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg ${
                plan.featured 
                  ? "border-primary shadow-lg scale-105 md:scale-110 z-10" 
                  : "border-border/50 hover:-translate-y-1"
              }`}
            >
              {plan.featured && (
                <div className="absolute top-0 right-0 left-0">
                  <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className={plan.featured ? "pt-12" : ""}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    plan.featured ? "bg-primary/10" : "bg-muted"
                  }`}>
                    <plan.icon className={`h-5 w-5 ${plan.featured ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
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
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                        plan.featured ? "text-primary" : "text-muted-foreground"
                      }`} />
                      <span className="text-sm text-foreground">{feature}</span>
                    </li>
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
          ))}
        </div>

        {/* Bottom Note */}
        <div className="mt-12 text-center">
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
        </div>
      </div>
    </section>
  );
}
